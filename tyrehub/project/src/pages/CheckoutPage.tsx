import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Truck,
  ShieldCheck,
  User,
  Mail,
  Phone,
  MapPin,
  Send,
  Car,
  Calendar,
  Info,
  FileText,
  MessageCircle,
  Clipboard,
  ClipboardCheck,
} from 'lucide-react';
import { formatAud, vehicleMakes, type Tyre } from '@/data/tyres';
import { Link, useRouter } from '@/router';
import { useCart } from '@/cart';
import { TyreIcon } from '@/components/TyreIcon';
import { useProducts } from '@/hooks/useProducts';
import {
  generateOrderReference,
  persistOrder,
  buildOrderLines,
  type OrderEnquiry,
} from '@/orders';
import { buildContactUrl, copyOrderMessage, type ContactMethod } from '@/whatsapp';

const FREE_SHIPPING_THRESHOLD = 300;
const SHIPPING_FLAT = 25;
const states = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
const deliveryPreferences = [
  'Delivery to my address',
  'Pick up from a fitting partner',
  'Mobile fitting at my location',
  'Not sure yet — please advise',
];

const contactMethods = ['WhatsApp', 'Email', 'Messenger'];

interface CheckoutForm {
  name: string;
  email: string;
  phone: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: string;
  postcode: string;
  suburb: string;
  state: string;
  address: string;
  preference: string;
  notes: string;
  contactMethod: string;
  acknowledged: boolean;
}

const emptyForm: CheckoutForm = {
  name: '',
  email: '',
  phone: '',
  vehicleMake: '',
  vehicleModel: '',
  vehicleYear: '',
  postcode: '',
  suburb: '',
  state: '',
  address: '',
  preference: deliveryPreferences[0],
  notes: '',
  contactMethod: contactMethods[0],
  acknowledged: false,
};

const inputClass =
  'w-full rounded-lg border border-charcoal-200 bg-white px-4 py-3 text-sm text-charcoal-800 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500';
const labelClass = 'block text-xs font-bold uppercase tracking-wider text-charcoal-500';

export function CheckoutPage() {
  const { items, subtotal, clearCart, itemCount } = useCart();
  const { navigate } = useRouter();
  const { products } = useProducts();
  const liveProducts = new Map<string, Tyre>(products.map((p) => [p.id, p]));
  const getImageUrls = (id: string): string[] | undefined => liveProducts.get(id)?.imageUrls;
  const [form, setForm] = useState<CheckoutForm>(emptyForm);
  const [submitted, setSubmitted] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderEnquiry | null>(null);
  const [sendMethod, setSendMethod] = useState<ContactMethod | null>(null);
  const [pendingOrder, setPendingOrder] = useState<OrderEnquiry | null>(null);
  const [messengerHint, setMessengerHint] = useState<OrderEnquiry | null>(null);

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const total = subtotal + shipping;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : false;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const buildOrderFromForm = (): OrderEnquiry => ({
    reference: generateOrderReference(),
    createdAt: new Date().toISOString(),
    customer: {
      name: form.name,
      email: form.email,
      phone: form.phone,
    },
    vehicle: {
      make: form.vehicleMake,
      model: form.vehicleModel,
      year: form.vehicleYear,
    },
    delivery: {
      address: form.address,
      suburb: form.suburb,
      state: form.state,
      postcode: form.postcode,
      preference: form.preference,
    },
    notes: form.notes,
    contactMethod: form.contactMethod,
    items: buildOrderLines(items),
    subtotal,
    shipping,
    total,
    acknowledged: form.acknowledged,
  });

  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (items.length === 0 && !submitted && !pendingOrder && !messengerHint) {
      navigate('/');
    }
  }, [items.length, submitted, pendingOrder, messengerHint, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.acknowledged || submitting) return;
    setSubmitting(true);

    const order = buildOrderFromForm();
    await persistOrder(order);
    setConfirmedOrder(order);
    clearCart();
    setPendingOrder(order);
    setSubmitting(false);
    window.scrollTo({ top: 0 });
  };

  const launchChannel = (method: ContactMethod) => {
    if (!pendingOrder) return;

    if (method === 'Messenger') {
      setMessengerHint(pendingOrder);
      setPendingOrder(null);
      window.scrollTo({ top: 0 });
      return;
    }

    const url = buildContactUrl(pendingOrder, method);
    if (method === 'Email') {
      window.location.href = url;
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    setSendMethod(method);
    setPendingOrder(null);
    setSubmitted(true);
    window.scrollTo({ top: 0 });
  };

  const openMessengerFromHint = (order: OrderEnquiry) => {
    const url = buildContactUrl(order, 'Messenger');
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    copyOrderMessage(order).then((ok) => {
      setCopied(ok);
      if (!win) {
        window.location.href = url;
      }
    });
    setSendMethod('Messenger');
    setMessengerHint(null);
    setSubmitted(true);
    window.scrollTo({ top: 0 });
  };

  const skipSending = () => {
    setSendMethod(null);
    setPendingOrder(null);
    setSubmitted(true);
    window.scrollTo({ top: 0 });
  };

  // Messenger hint screen (before opening chat)
  if (messengerHint) {
    return (
      <MessengerHintScreen
        order={messengerHint}
        onOpen={() => openMessengerFromHint(messengerHint)}
        onBack={() => {
          setPendingOrder(messengerHint);
          setMessengerHint(null);
        }}
      />
    );
  }

  // Send-method selection modal (after submit, before confirmation)
  if (pendingOrder) {
    return (
      <SendMethodModal
        order={pendingOrder}
        preferredMethod={pendingOrder.contactMethod as ContactMethod}
        onSelect={launchChannel}
        onSkip={skipSending}
      />
    );
  }

  // Confirmation screen
  if (submitted && confirmedOrder) {
    return <OrderConfirmation order={confirmedOrder} sendMethod={sendMethod} copied={copied} />;
  }

  // Empty checkout links are redirected to the storefront home.
  if (items.length === 0 && !submitted) return null;

  return (
    <div className="bg-charcoal-50 min-h-screen">
      {/* Header */}
      <div className="border-b border-charcoal-100 bg-white">
        <div className="container py-8">
          <nav className="text-xs text-charcoal-400">
            <Link to="/" className="hover:text-charcoal-700">Home</Link>
            <span className="mx-1">/</span>
            <Link to="/cart" className="hover:text-charcoal-700">Cart</Link>
            <span className="mx-1">/</span>
            <span className="text-charcoal-700">Order Request</span>
          </nav>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-charcoal-900 sm:text-4xl">
            Order Request
          </h1>
          <p className="mt-2 text-charcoal-500">
            Submit your details and we&apos;ll confirm availability, pricing and delivery before any payment.
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Form */}
          <div>
            <form onSubmit={handleSubmit} className="rounded-xl border border-charcoal-100 bg-white p-6 sm:p-8">
              {/* Contact */}
              <h2 className="font-display text-lg font-bold text-charcoal-900">Contact details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Full name <span className="text-brand-600">*</span>
                  </label>
                  <div className="mt-2 relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                    <input
                      required
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      placeholder="Jane Smith"
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>
                    Email <span className="text-brand-600">*</span>
                  </label>
                  <div className="mt-2 relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                    <input
                      required
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      placeholder="jane@example.com.au"
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>
                    Phone <span className="text-brand-600">*</span>
                  </label>
                  <div className="mt-2 relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                    <input
                      required
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      placeholder="04xx xxx xxx"
                    />
                  </div>
                </div>
              </div>

              {/* Preferred contact method */}
              <div className="mt-4">
                <label className={labelClass}>
                  Preferred contact method <span className="text-brand-600">*</span>
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {contactMethods.map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, contactMethod: method }))}
                      className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        form.contactMethod === method
                          ? 'bg-charcoal-950 text-white'
                          : 'border border-charcoal-200 bg-white text-charcoal-700 hover:border-charcoal-400'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* Vehicle details */}
              <h2 className="mt-8 font-display text-lg font-bold text-charcoal-900">Vehicle details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>
                    Vehicle make <span className="text-brand-600">*</span>
                  </label>
                  <div className="mt-2 relative">
                    <Car className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                    <select
                      required
                      name="vehicleMake"
                      value={form.vehicleMake}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                    >
                      <option value="">Select make</option>
                      {vehicleMakes.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelClass}>
                    Vehicle model <span className="text-brand-600">*</span>
                  </label>
                  <input
                    required
                    name="vehicleModel"
                    value={form.vehicleModel}
                    onChange={handleChange}
                    className={`mt-2 ${inputClass}`}
                    placeholder="e.g. Corolla"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Vehicle year <span className="text-brand-600">*</span>
                  </label>
                  <div className="mt-2 relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                    <input
                      required
                      name="vehicleYear"
                      value={form.vehicleYear}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      placeholder="e.g. 2019"
                      maxLength={4}
                      inputMode="numeric"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery address */}
              <h2 className="mt-8 font-display text-lg font-bold text-charcoal-900">Delivery address</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Street address <span className="text-brand-600">*</span>
                  </label>
                  <div className="mt-2 relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                    <input
                      required
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      className={`${inputClass} pl-9`}
                      placeholder="14 Workshop Lane"
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>
                    Suburb <span className="text-brand-600">*</span>
                  </label>
                  <input
                    required
                    name="suburb"
                    value={form.suburb}
                    onChange={handleChange}
                    className={`mt-2 ${inputClass}`}
                    placeholder="Preston"
                  />
                </div>
                <div>
                  <label className={labelClass}>State <span className="text-brand-600">*</span></label>
                  <select
                    required
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    className={`mt-2 ${inputClass}`}
                  >
                    <option value="">Select state</option>
                    {states.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>
                    Postcode <span className="text-brand-600">*</span>
                  </label>
                  <input
                    required
                    name="postcode"
                    value={form.postcode}
                    onChange={handleChange}
                    className={`mt-2 ${inputClass}`}
                    placeholder="3072"
                    maxLength={4}
                    inputMode="numeric"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Delivery / fitting preference <span className="text-brand-600">*</span>
                  </label>
                  <select
                    required
                    name="preference"
                    value={form.preference}
                    onChange={handleChange}
                    className={`mt-2 ${inputClass}`}
                  >
                    {deliveryPreferences.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Notes */}
              <h2 className="mt-8 font-display text-lg font-bold text-charcoal-900">Additional notes</h2>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={3}
                className={`mt-4 ${inputClass} resize-none`}
                placeholder="Any fitting preferences, delivery instructions, or questions..."
              />

              {/* Acknowledgement checkbox */}
              <div className="mt-6 rounded-lg border border-charcoal-200 bg-charcoal-50 p-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="acknowledged"
                    checked={form.acknowledged}
                    onChange={handleChange}
                    className="mt-0.5 h-5 w-5 shrink-0 rounded border-charcoal-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-sm leading-relaxed text-charcoal-700">
                    I understand this is an <strong>order request, not a completed purchase</strong>.
                    Availability, final price, delivery and payment will be confirmed by TyreHub Australia
                    before any payment is taken. <span className="text-brand-600">*</span>
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={!form.acknowledged || submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-4 text-sm font-bold text-white hover:bg-brand-700 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-5 w-5" />
                {submitting ? 'Submitting…' : 'Submit Order Request'}
              </button>
              {!form.acknowledged && (
                <p className="mt-3 text-center text-xs text-charcoal-400">
                  Please tick the acknowledgement above to submit your order request.
                </p>
              )}
            </form>

            <Link
              to="/cart"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-charcoal-700 hover:text-brand-700"
            >
              <ArrowLeft className="h-4 w-4" /> Back to cart
            </Link>
          </div>

          {/* Summary */}
          <aside>
            <div className="sticky top-28 rounded-xl border border-charcoal-100 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-charcoal-900">Order Summary</h2>
              <p className="mt-1 text-xs text-charcoal-500">
                {itemCount} {itemCount === 1 ? 'tyre' : 'tyres'}
              </p>

              {/* Item list */}
              <div className="mt-4 max-h-64 overflow-y-auto scrollbar-hide divide-y divide-charcoal-100">
                {items.map((item) => (
                  <div key={item.tyre.id} className="flex items-center gap-3 py-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-charcoal-50 overflow-hidden">
                      {(() => {
                        const urls = getImageUrls(item.tyre.id) ?? item.tyre.imageUrls;
                        return urls && urls.length > 0 ? (
                          <img
                            src={urls[0]}
                            alt={`${item.tyre.brand} ${item.tyre.name}`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <TyreIcon size={40} />
                        );
                      })()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-charcoal-900">
                        {item.tyre.brand} {item.tyre.name}
                      </p>
                      <p className="text-xs text-charcoal-500">
                        {item.tyre.size} &middot; Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-charcoal-900">
                      {formatAud(item.tyre.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <dl className="mt-4 space-y-3 border-t border-charcoal-100 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-charcoal-500">Subtotal</dt>
                  <dd className="font-semibold text-charcoal-900">{formatAud(subtotal)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-charcoal-500">Shipping</dt>
                  <dd className="font-semibold text-charcoal-900">
                    {shipping === 0 ? 'Free' : formatAud(shipping)}
                  </dd>
                </div>
                <div className="border-t border-charcoal-100 pt-3 flex items-center justify-between">
                  <dt className="font-display text-base font-bold text-charcoal-900">Total estimate</dt>
                  <dd className="font-display text-xl font-extrabold text-charcoal-900">
                    {formatAud(total)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-center gap-4 text-xs text-charcoal-400">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-600" /> No payment now
                </span>
                <span className="flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-brand-600" /> Fast delivery
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function OrderConfirmation({
  order,
  sendMethod,
  copied,
}: {
  order: OrderEnquiry;
  sendMethod: ContactMethod | null;
  copied: boolean;
}) {
  const [clipboardState, setClipboardState] = useState<'idle' | 'copied' | 'failed'>(
    copied ? 'copied' : 'idle'
  );
  const activeMethod = sendMethod ?? (order.contactMethod as ContactMethod);
  const isMessenger = activeMethod === 'Messenger';

  const handleCopy = async () => {
    const ok = await copyOrderMessage(order);
    setClipboardState(ok ? 'copied' : 'failed');
  };

  const handleMessengerClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const url = buildContactUrl(order, 'Messenger');
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    handleCopy().then(() => {
      if (!win) {
        window.location.href = url;
      }
    });
  };

  const submittedAt = new Date(order.createdAt).toLocaleString('en-AU', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const channelLabel = sendMethod ?? order.contactMethod;
  const channelUrl = sendMethod
    ? buildContactUrl(order, sendMethod)
    : buildContactUrl(order, order.contactMethod as ContactMethod);

  const renderChannelButton = (method: ContactMethod, label: string, isPrimary: boolean) => {
    if (method === 'Messenger') {
      return (
        <a
          key={method}
          href={buildContactUrl(order, method)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleMessengerClick}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-bold transition-colors ${
            isPrimary
              ? 'bg-brand-600 text-white hover:bg-brand-700'
              : 'border border-charcoal-200 text-charcoal-700 hover:border-charcoal-400'
          }`}
        >
          <Send className="h-5 w-5" />
          {label}
        </a>
      );
    }
    return (
      <a
        key={method}
        href={buildContactUrl(order, method)}
        target="_blank"
        rel="noopener noreferrer"
        className={`flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-bold transition-colors ${
          isPrimary
            ? 'bg-brand-600 text-white hover:bg-brand-700'
            : 'border border-charcoal-200 text-charcoal-700 hover:border-charcoal-400'
        }`}
      >
        <Send className="h-5 w-5" />
        {label}
      </a>
    );
  };

  return (
    <div className="bg-charcoal-50 min-h-screen">
      <div className="container py-10 sm:py-16">
        <div className="mx-auto max-w-2xl">
          {/* Success banner */}
          <div className="rounded-2xl border border-charcoal-100 bg-white p-8 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-charcoal-900 sm:text-3xl">
              Order request received
            </h1>
            <p className="mt-3 text-sm text-charcoal-600 leading-relaxed">
              Thank you, {order.customer.name.split(' ')[0]}. Your order request has been submitted
              {sendMethod ? ` via ${sendMethod}` : ''}. Please check {sendMethod ? sendMethod.toLowerCase() : 'your selected contact method'} for
              a response from our team within one business day to confirm availability, final pricing,
              delivery and payment arrangements.
            </p>

            {/* Reference */}
            <div className="mt-5 inline-flex flex-col items-center rounded-lg bg-charcoal-50 px-6 py-3">
              <span className="text-xs font-medium uppercase tracking-wider text-charcoal-500">
                Order reference
              </span>
              <span className="mt-1 font-display text-lg font-extrabold text-charcoal-900">
                {order.reference}
              </span>
            </div>

            {/* No payment notice */}
            <div className="mt-5 flex items-start justify-center gap-2 rounded-lg bg-brand-50 px-4 py-3 text-left">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
              <p className="text-sm text-brand-800">
                No payment has been made. This is a request only — nothing will be charged until
                you confirm the order with our team.
              </p>
            </div>

            {/* Check your channel notice */}
            <div className="mt-5 rounded-xl border border-charcoal-100 bg-white p-5 text-left">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-brand-600" />
                <h2 className="font-display text-base font-bold text-charcoal-900">
                  {sendMethod ? `Check your ${sendMethod}` : 'Send your enquiry'}
                </h2>
              </div>

              {isMessenger ? (
                <>
                  <div className="mt-2 rounded-lg bg-blue-50 border border-blue-200 px-4 py-3">
                    <p className="text-sm text-blue-900 leading-relaxed">
                      <strong>Messenger can&apos;t pre-fill messages.</strong> Your order details
                      have been copied to your clipboard. When the Messenger chat opens,{' '}
                      <strong>tap and hold the message box, then select Paste</strong> to send us
                      your order enquiry.
                    </p>
                  </div>

                  {/* Clipboard status */}
                  <div className="mt-3 flex items-center gap-2 text-sm">
                    {clipboardState === 'copied' ? (
                      <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
                        <ClipboardCheck className="h-4 w-4" /> Order details copied — ready to paste
                      </span>
                    ) : clipboardState === 'failed' ? (
                      <span className="text-charcoal-600">
                        Clipboard copy failed. Use the button below to try again.
                      </span>
                    ) : (
                      <span className="text-charcoal-500">Copy order details to clipboard:</span>
                    )}
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-charcoal-200 px-3 py-1.5 text-xs font-semibold text-charcoal-700 hover:border-charcoal-400"
                    >
                      {clipboardState === 'copied' ? (
                        <ClipboardCheck className="h-3.5 w-3.5" />
                      ) : (
                        <Clipboard className="h-3.5 w-3.5" />
                      )}
                      {clipboardState === 'copied' ? 'Copied' : 'Copy details'}
                    </button>
                  </div>
                </>
              ) : (
                <p className="mt-2 text-sm text-charcoal-600 leading-relaxed">
                  {sendMethod
                    ? `Your order details have been sent via ${sendMethod}. Keep an eye on your ${sendMethod.toLowerCase()} inbox — our team will reply there to confirm stock, pricing, delivery and payment.`
                    : `Your order request has been saved. Send your details to our team so they can confirm your order. Your preferred method is ${order.contactMethod}.`}
                </p>
              )}

              {/* Resend / send now */}
              <div className="mt-4 space-y-2.5">
                {renderChannelButton(
                  activeMethod,
                  sendMethod ? `Resend via ${sendMethod}` : `Send via ${channelLabel}`,
                  true
                )}

                {/* Alternative channels */}
                <p className="pt-1 text-center text-xs text-charcoal-400">Or use another method:</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['WhatsApp', 'Email', 'Messenger'] as ContactMethod[])
                    .filter((m) => m !== activeMethod)
                    .map((method) => {
                      if (method === 'Messenger') {
                        return (
                          <a
                            key={method}
                            href={buildContactUrl(order, method)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={handleMessengerClick}
                            className="flex items-center justify-center gap-2 rounded-lg border border-charcoal-200 px-4 py-3 text-xs font-bold text-charcoal-700 hover:border-charcoal-400 transition-colors"
                          >
                            <MessageCircle className="h-4 w-4" />
                            Messenger
                          </a>
                        );
                      }
                      return (
                        <a
                          key={method}
                          href={buildContactUrl(order, method)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 rounded-lg border border-charcoal-200 px-4 py-3 text-xs font-bold text-charcoal-700 hover:border-charcoal-400 transition-colors"
                        >
                          {method === 'WhatsApp' && <MessageCircle className="h-4 w-4" />}
                          {method === 'Email' && <Mail className="h-4 w-4" />}
                          {method}
                        </a>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>

          {/* Order details */}
          <div className="mt-6 rounded-2xl border border-charcoal-100 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-charcoal-400" />
              <h2 className="font-display text-lg font-bold text-charcoal-900">Order details</h2>
            </div>
            <p className="mt-1 text-xs text-charcoal-400">Submitted {submittedAt}</p>

            {/* Items */}
            <div className="mt-5 overflow-hidden rounded-xl border border-charcoal-100">
              <table className="w-full text-sm">
                <thead className="bg-charcoal-50 text-left text-xs font-bold uppercase tracking-wider text-charcoal-500">
                  <tr>
                    <th className="px-4 py-3">Tyre</th>
                    <th className="hidden sm:table-cell px-4 py-3">Size</th>
                    <th className="px-4 py-3 text-center">Qty</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {order.items.map((line) => (
                    <tr key={line.tyreId} className="text-charcoal-800">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-charcoal-900">{line.brand} {line.name}</p>
                        <p className="text-xs text-charcoal-500 sm:hidden">{line.size}</p>
                        <span
                          className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${
                            line.condition === 'Used' ? 'bg-charcoal-700' : 'bg-emerald-600'
                          }`}
                        >
                          {line.condition}
                        </span>
                      </td>
                      <td className="hidden sm:table-cell px-4 py-3 text-charcoal-600">{line.size}</td>
                      <td className="px-4 py-3 text-center font-semibold">{line.quantity}</td>
                      <td className="px-4 py-3 text-right font-bold text-charcoal-900">
                        {formatAud(line.unitPrice * line.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <dl className="mt-4 space-y-2 text-sm sm:ml-auto sm:max-w-xs">
              <div className="flex items-center justify-between">
                <dt className="text-charcoal-500">Subtotal</dt>
                <dd className="font-semibold text-charcoal-900">{formatAud(order.subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-charcoal-500">Shipping (estimated)</dt>
                <dd className="font-semibold text-charcoal-900">
                  {order.shipping === 0 ? 'Free' : formatAud(order.shipping)}
                </dd>
              </div>
              <div className="border-t border-charcoal-100 pt-2 flex items-center justify-between">
                <dt className="font-display text-base font-bold text-charcoal-900">Estimated total</dt>
                <dd className="font-display text-xl font-extrabold text-charcoal-900">
                  {formatAud(order.total)}
                </dd>
              </div>
            </dl>

            {/* Customer + vehicle + delivery summary */}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <DetailBlock title="Customer" lines={[
                order.customer.name,
                order.customer.email,
                order.customer.phone,
                `Preferred contact: ${order.contactMethod}`,
              ]} />
              <DetailBlock title="Vehicle" lines={[
                `${order.vehicle.make} ${order.vehicle.model}`.trim() || '—',
                order.vehicle.year || '—',
              ]} />
              <DetailBlock title="Delivery" lines={[
                order.delivery.address,
                `${order.delivery.suburb} ${order.delivery.state} ${order.delivery.postcode}`.trim(),
                order.delivery.preference,
              ]} />
            </div>

            {order.notes && (
              <div className="mt-4 rounded-lg bg-charcoal-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-charcoal-500">Notes</p>
                <p className="mt-1 text-sm text-charcoal-700">{order.notes}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-700 transition-colors"
            >
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-charcoal-200 px-6 py-3.5 text-sm font-bold text-charcoal-800 hover:border-charcoal-400 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessengerHintScreen({
  order,
  onOpen,
  onBack,
}: {
  order: OrderEnquiry;
  onOpen: () => void;
  onBack: () => void;
}) {
  const [clipboardState, setClipboardState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const handleCopy = async () => {
    const ok = await copyOrderMessage(order);
    setClipboardState(ok ? 'copied' : 'failed');
  };

  // auto-copy on mount
  useEffect(() => {
    handleCopy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-charcoal-50 min-h-screen">
      <div className="container py-12 sm:py-20">
        <div className="mx-auto max-w-lg rounded-2xl border border-charcoal-100 bg-white p-8 sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
            <MessageCircle className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="mt-5 text-center font-display text-2xl font-extrabold text-charcoal-900">
            Before opening Messenger
          </h1>
          <p className="mt-3 text-center text-sm text-charcoal-600 leading-relaxed">
            Messenger can&apos;t pre-fill messages like WhatsApp or Email can. We&apos;ve copied your
            full order details below so you can paste them into the chat.
          </p>

          {/* Paste instructions */}
          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5">
            <h2 className="font-display text-sm font-bold text-blue-900">How to send your order</h2>
            <ol className="mt-3 space-y-2.5 text-sm text-blue-900 leading-relaxed">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">1</span>
                <span>Tap <strong>&ldquo;Open Messenger&rdquo;</strong> below to start the chat with our team.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">2</span>
                <span>In the message box, <strong>tap and hold</strong>, then select <strong>Paste</strong>.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">3</span>
                <span>Hit send — your order enquiry is on its way.</span>
              </li>
            </ol>
          </div>

          {/* Clipboard status */}
          <div className="mt-5 flex items-center gap-2 text-sm">
            {clipboardState === 'copied' ? (
              <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
                <ClipboardCheck className="h-4 w-4" /> Order details copied — ready to paste
              </span>
            ) : clipboardState === 'failed' ? (
              <span className="text-charcoal-600">Clipboard copy failed. Try again below.</span>
            ) : (
              <span className="text-charcoal-500">Copying order details to clipboard…</span>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-charcoal-200 px-3 py-1.5 text-xs font-semibold text-charcoal-700 hover:border-charcoal-400"
            >
              {clipboardState === 'copied' ? (
                <ClipboardCheck className="h-3.5 w-3.5" />
              ) : (
                <Clipboard className="h-3.5 w-3.5" />
              )}
              {clipboardState === 'copied' ? 'Copied' : 'Copy again'}
            </button>
          </div>

          {/* Order reference */}
          <div className="mt-5 text-center">
            <span className="text-xs font-medium uppercase tracking-wider text-charcoal-500">Order reference</span>
            <p className="font-display text-lg font-extrabold text-charcoal-900">{order.reference}</p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={onOpen}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
            >
              <Send className="h-5 w-5" />
              Open Messenger
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-charcoal-500 hover:text-charcoal-700 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Choose a different method
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SendMethodModal({
  order,
  preferredMethod,
  onSelect,
  onSkip,
}: {
  order: OrderEnquiry;
  preferredMethod: ContactMethod;
  onSelect: (method: ContactMethod) => void;
  onSkip: () => void;
}) {
  const channelConfig: Record<ContactMethod, { color: string; icon: typeof MessageCircle }> = {
    WhatsApp: { color: 'emerald', icon: MessageCircle },
    Email: { color: 'brand', icon: Mail },
    Messenger: { color: 'blue', icon: MessageCircle },
  };

  return (
    <div className="bg-charcoal-50 min-h-screen">
      <div className="container py-12 sm:py-20">
        <div className="mx-auto max-w-lg rounded-2xl border border-charcoal-100 bg-white p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50">
            <Send className="h-8 w-8 text-brand-600" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-charcoal-900">
            Send your order request
          </h1>
          <p className="mt-3 text-sm text-charcoal-600 leading-relaxed">
            Your order <span className="font-bold text-charcoal-900">{order.reference}</span> has been
            saved. Choose how you&apos;d like to send the details to our team — your message will be
            pre-filled with all your order information.
          </p>

          {/* Channel buttons */}
          <div className="mt-6 space-y-3 text-left">
            {(['WhatsApp', 'Email', 'Messenger'] as ContactMethod[]).map((method) => {
              const cfg = channelConfig[method];
              const Icon = cfg.icon;
              const isPreferred = method === preferredMethod;
              return (
                <div key={method}>
                  <button
                    type="button"
                    onClick={() => onSelect(method)}
                    className={`flex w-full items-center gap-3 rounded-xl px-5 py-4 text-sm font-bold transition-colors ${
                      isPreferred
                        ? 'bg-charcoal-950 text-white hover:bg-charcoal-800'
                        : 'border border-charcoal-200 bg-white text-charcoal-800 hover:border-charcoal-400'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className="flex-1">
                      Send via {method}
                      {isPreferred && (
                        <span className="ml-2 rounded bg-white/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider">
                          Your preferred
                        </span>
                      )}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  {method === 'Messenger' && (
                    <p className="mt-1.5 ml-1 text-xs text-charcoal-400">
                      Your order details will be copied to your clipboard so you can paste them into
                      the Messenger chat.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onSkip}
            className="mt-5 text-sm font-semibold text-charcoal-500 hover:text-charcoal-700 transition-colors"
          >
            Skip for now — I&apos;ll send it later
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailBlock({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="rounded-lg border border-charcoal-100 p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-charcoal-500">{title}</p>
      <div className="mt-2 space-y-1 text-sm text-charcoal-700">
        {lines.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </div>
  );
}
