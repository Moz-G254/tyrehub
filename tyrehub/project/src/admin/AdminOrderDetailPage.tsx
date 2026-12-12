import { useEffect, useState, useCallback } from 'react';
import {
  ArrowLeft, Save, Check, Phone, Mail, MapPin, Car, User, CreditCard,
  PlusCircle, Loader2, MessageSquare,
} from 'lucide-react';
import { Link, useRouter } from '@/router';
import {
  fetchAdminOrderById, updateOrder, updateOrderItem, addStatusHistoryEntry,
  recordPayment, updatePayment,
} from '@/admin/db';
import type { OrderDetail, PaymentRow } from '@/admin/types';
import { ORDER_STATUSES } from '@/admin/types';
import { StatusBadge, formatDate, formatAud } from '@/admin/ui';

interface Props {
  orderId: string;
}

export function AdminOrderDetailPage({ orderId }: Props) {
  const { navigate } = useRouter();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // Editable form fields
  const [status, setStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [fittingCharge, setFittingCharge] = useState(0);
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState(0);

  // Payment form
  const [showPayForm, setShowPayForm] = useState(false);
  const [payMethod, setPayMethod] = useState('Bank Transfer');
  const [payAmount, setPayAmount] = useState(0);
  const [payReference, setPayReference] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
  const [payDeposit, setPayDeposit] = useState(0);
  const [payOutstanding, setPayOutstanding] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminOrderById(orderId);
      if (!data) {
        setError('Order not found.');
        return;
      }
      setOrder(data);
      setStatus(data.status);
      setAdminNotes(data.admin_notes ?? '');
      setDeliveryCharge(Number(data.delivery_charge) || 0);
      setFittingCharge(Number(data.fitting_charge) || 0);
      setSubtotal(Number(data.subtotal) || 0);
      setShipping(Number(data.shipping) || 0);
      const total = Number(data.total) || 0;
      setPayAmount(total);
      setPayOutstanding(0);
      setPayDeposit(total);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load order';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const itemSubtotal = order
    ? order.items.reduce((sum, item) => {
        const price = item.confirmed_unit_price != null ? Number(item.confirmed_unit_price) : Number(item.unit_price);
        return sum + price * item.quantity;
      }, 0)
    : 0;

  const grandTotal = itemSubtotal + Number(deliveryCharge) + Number(fittingCharge) + Number(shipping);

  const handleSaveOrder = async () => {
    if (!order) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      await updateOrder(order.id, {
        status,
        admin_notes: adminNotes,
        delivery_charge: Number(deliveryCharge),
        fitting_charge: Number(fittingCharge),
        subtotal: Number(subtotal),
        shipping: Number(shipping),
        total: grandTotal,
        acknowledged: true,
      });

      if (status !== order.status) {
        await addStatusHistoryEntry(order.id, status, `Status updated to ${status}`);
      }

      setSaveMsg('Order saved successfully.');
      await load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save order';
      setSaveMsg(`Error: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (itemId: string, current: boolean) => {
    try {
      await updateOrderItem(itemId, { availability_confirmed: !current });
      await load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update item';
      setError(msg);
    }
  };

  const handleConfirmPrice = async (itemId: string, currentPrice: number | null, unitPrice: number) => {
    const input = prompt('Enter confirmed unit price (AUD):', currentPrice != null ? String(currentPrice) : String(unitPrice));
    if (input === null) return;
    const val = parseFloat(input);
    if (Number.isNaN(val) || val < 0) {
      alert('Please enter a valid price.');
      return;
    }
    try {
      await updateOrderItem(itemId, { confirmed_unit_price: val });
      await load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update price';
      setError(msg);
    }
  };

  const handleSavePayment = async () => {
    if (!order) return;
    setSaving(true);
    setSaveMsg(null);
    try {
      await recordPayment(order.id, {
        method: payMethod,
        amount: Number(payAmount),
        status: 'received',
        payment_method: payMethod,
        payment_reference: payReference,
        payment_date: payDate,
        deposit_amount: Number(payDeposit),
        outstanding_balance: Number(payOutstanding),
      });
      setShowPayForm(false);
      setSaveMsg('Payment recorded.');
      await load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to record payment';
      setSaveMsg(`Error: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyPayment = async (payment: PaymentRow) => {
    try {
      await updatePayment(payment.id, { status: 'received' });
      await load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update payment';
      setError(msg);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-charcoal-400">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2 text-sm">Loading order...</span>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="rounded-lg bg-brand-50 border border-brand-200 px-4 py-3 text-sm text-brand-700 mb-4">
          {error}
        </div>
        <Link to="/admin/orders" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
          &larr; Back to orders
        </Link>
      </div>
    );
  }

  if (!order) return null;

  const c = order.customer;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/admin/orders')}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-charcoal-200 bg-white text-charcoal-600 hover:bg-charcoal-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-charcoal-900 truncate">
            {order.reference}
          </h1>
          <div className="mt-0.5 flex items-center gap-2">
            <StatusBadge status={order.status} />
            <span className="text-xs text-charcoal-400">{formatDate(order.created_at)}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-brand-50 border border-brand-200 px-4 py-3 text-sm text-brand-700 mb-4">
          {error}
        </div>
      )}
      {saveMsg && (
        <div className={`rounded-lg border px-4 py-3 text-sm mb-4 ${
          saveMsg.startsWith('Error')
            ? 'bg-brand-50 border-brand-200 text-brand-700'
            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
        }`}>
          {saveMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Left: customer + vehicle + items + payments */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Customer */}
          <section className="rounded-xl border border-charcoal-200 bg-white p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-charcoal-500 mb-3">
              <User className="h-4 w-4" /> Customer
            </h2>
            {c ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div><p className="text-charcoal-900 font-semibold">{c.name}</p></div>
                <div className="flex items-center gap-1.5 text-charcoal-700">
                  <Mail className="h-3.5 w-3.5 text-charcoal-400" />
                  <a href={`mailto:${c.email}`} className="hover:text-brand-600">{c.email}</a>
                </div>
                <div className="flex items-center gap-1.5 text-charcoal-700">
                  <Phone className="h-3.5 w-3.5 text-charcoal-400" />
                  <a href={`tel:${c.phone}`} className="hover:text-brand-600">{c.phone}</a>
                </div>
                <div className="flex items-start gap-1.5 text-charcoal-700">
                  <MapPin className="h-3.5 w-3.5 text-charcoal-400 mt-0.5" />
                  <span>{c.address}, {c.suburb} {c.state} {c.postcode}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-xs text-charcoal-400">Preferred contact: </span>
                  <span className="text-sm font-medium text-charcoal-700">{c.preferred_contact_method}</span>
                </div>
                {c.delivery_preference && (
                  <div className="sm:col-span-2">
                    <span className="text-xs text-charcoal-400">Delivery preference: </span>
                    <span className="text-sm font-medium text-charcoal-700">{c.delivery_preference}</span>
                  </div>
                )}
                {c.notes && (
                  <div className="sm:col-span-2 rounded-lg bg-charcoal-50 p-3 text-sm text-charcoal-600">
                    <span className="text-xs font-semibold text-charcoal-400">Customer notes: </span>
                    {c.notes}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-charcoal-400">No customer record attached.</p>
            )}
          </section>

          {/* Vehicle */}
          {c && (c.vehicle_make || c.vehicle_model || c.vehicle_year) && (
            <section className="rounded-xl border border-charcoal-200 bg-white p-4 sm:p-5">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-charcoal-500 mb-3">
                <Car className="h-4 w-4" /> Vehicle
              </h2>
              <div className="text-sm text-charcoal-700">
                {[c.vehicle_year, c.vehicle_make, c.vehicle_model].filter(Boolean).join(' ') || '—'}
              </div>
            </section>
          )}

          {/* Items */}
          <section className="rounded-xl border border-charcoal-200 bg-white p-4 sm:p-5">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-charcoal-500 mb-3">
              Tyres & Availability
            </h2>
            <div className="flex flex-col gap-3">
              {order.items.map((item) => {
                const confirmed = item.confirmed_unit_price != null ? Number(item.confirmed_unit_price) : null;
                const linePrice = (confirmed ?? Number(item.unit_price)) * item.quantity;
                return (
                  <div key={item.id} className="rounded-lg border border-charcoal-100 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-charcoal-900">{item.brand} {item.name}</p>
                        <p className="text-xs text-charcoal-500">{item.size} &middot; {item.condition}</p>
                        <p className="text-xs text-charcoal-400 mt-0.5">
                          Qty: {item.quantity} &times; {formatAud(confirmed ?? Number(item.unit_price))}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-charcoal-900">{formatAud(linePrice)}</p>
                        {confirmed !== null && confirmed !== Number(item.unit_price) && (
                          <p className="text-xs text-charcoal-400 line-through">
                            {formatAud(Number(item.unit_price) * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => handleToggleAvailability(item.id, item.availability_confirmed)}
                        className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          item.availability_confirmed
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-charcoal-100 text-charcoal-600 hover:bg-charcoal-200'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {item.availability_confirmed ? 'Availability confirmed' : 'Confirm availability'}
                      </button>
                      <button
                        onClick={() => handleConfirmPrice(item.id, item.confirmed_unit_price != null ? Number(item.confirmed_unit_price) : null, Number(item.unit_price))}
                        className="rounded-md border border-charcoal-200 px-2.5 py-1.5 text-xs font-semibold text-charcoal-700 hover:bg-charcoal-50"
                      >
                        Adjust price
                      </button>
                    </div>
                  </div>
                );
              })}
              {order.items.length === 0 && (
                <p className="text-sm text-charcoal-400">No items in this order.</p>
              )}
            </div>
          </section>

          {/* Payments */}
          <section className="rounded-xl border border-charcoal-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-charcoal-500">
                <CreditCard className="h-4 w-4" /> Payments
              </h2>
              <button
                onClick={() => setShowPayForm((v) => !v)}
                className="flex items-center gap-1.5 rounded-md bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Record payment
              </button>
            </div>

            {showPayForm && (
              <div className="rounded-lg border border-charcoal-200 bg-charcoal-50 p-3 mb-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-600 mb-1">Method</label>
                    <select
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value)}
                      className="w-full rounded-md border border-charcoal-200 bg-white px-2.5 py-2 text-sm focus:border-brand-500 outline-none"
                    >
                      {['Bank Transfer', 'Credit Card', 'EFTPOS', 'Cash', 'Cheque', 'Other'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-600 mb-1">Amount (AUD)</label>
                    <input
                      type="number" step="0.01" min="0"
                      value={payAmount}
                      onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-md border border-charcoal-200 bg-white px-2.5 py-2 text-sm focus:border-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-600 mb-1">Reference</label>
                    <input
                      type="text"
                      value={payReference}
                      onChange={(e) => setPayReference(e.target.value)}
                      placeholder="Transaction ID"
                      className="w-full rounded-md border border-charcoal-200 bg-white px-2.5 py-2 text-sm focus:border-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-600 mb-1">Payment date</label>
                    <input
                      type="date"
                      value={payDate}
                      onChange={(e) => setPayDate(e.target.value)}
                      className="w-full rounded-md border border-charcoal-200 bg-white px-2.5 py-2 text-sm focus:border-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-600 mb-1">Deposit (AUD)</label>
                    <input
                      type="number" step="0.01" min="0"
                      value={payDeposit}
                      onChange={(e) => setPayDeposit(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-md border border-charcoal-200 bg-white px-2.5 py-2 text-sm focus:border-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-600 mb-1">Outstanding balance</label>
                    <input
                      type="number" step="0.01" min="0"
                      value={payOutstanding}
                      onChange={(e) => setPayOutstanding(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-md border border-charcoal-200 bg-white px-2.5 py-2 text-sm focus:border-brand-500 outline-none"
                    />
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={handleSavePayment}
                    disabled={saving}
                    className="rounded-md bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save payment'}
                  </button>
                  <button
                    onClick={() => setShowPayForm(false)}
                    className="rounded-md border border-charcoal-200 px-4 py-2 text-xs font-semibold text-charcoal-600 hover:bg-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {order.payments.map((p) => (
                <div key={p.id} className="rounded-lg border border-charcoal-100 p-3 flex items-start justify-between gap-2">
                  <div className="text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-charcoal-900">{formatAud(p.amount)}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        p.status === 'received' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>{p.status}</span>
                    </div>
                    <p className="text-xs text-charcoal-500 mt-0.5">
                      {p.payment_method || p.method}
                      {p.payment_reference && ` &middot; Ref: ${p.payment_reference}`}
                    </p>
                    {p.payment_date && <p className="text-xs text-charcoal-400">Paid: {p.payment_date}</p>}
                    {(Number(p.deposit_amount) > 0 || Number(p.outstanding_balance) > 0) && (
                      <p className="text-xs text-charcoal-400 mt-0.5">
                        Deposit: {formatAud(p.deposit_amount)} &middot; Outstanding: {formatAud(p.outstanding_balance)}
                      </p>
                    )}
                  </div>
                  {p.status !== 'received' && (
                    <button
                      onClick={() => handleVerifyPayment(p)}
                      className="rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Mark verified
                    </button>
                  )}
                </div>
              ))}
              {order.payments.length === 0 && (
                <p className="text-sm text-charcoal-400">No payments recorded yet.</p>
              )}
            </div>
          </section>

          {/* Status history */}
          <section className="rounded-xl border border-charcoal-200 bg-white p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-charcoal-500 mb-3">
              <MessageSquare className="h-4 w-4" /> Status History
            </h2>
            <div className="flex flex-col gap-2">
              {order.status_history.map((h) => (
                <div key={h.id} className="flex items-start gap-3 text-sm">
                  <div className="mt-1.5 h-2 w-2 rounded-full bg-brand-500 shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={h.status} />
                      <span className="text-xs text-charcoal-400">{formatDate(h.created_at)}</span>
                    </div>
                    {h.note && <p className="mt-0.5 text-xs text-charcoal-500">{h.note}</p>}
                  </div>
                </div>
              ))}
              {order.status_history.length === 0 && (
                <p className="text-sm text-charcoal-400">No status changes recorded.</p>
              )}
            </div>
          </section>
        </div>

        {/* Right: order controls */}
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-charcoal-200 bg-white p-4 sm:p-5 sticky top-20">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-charcoal-500 mb-3">
              Order Controls
            </h2>

            <div className="flex flex-col gap-4">
              {/* Status */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-600 mb-1.5">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-charcoal-200 px-3 py-2.5 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Charges */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-600 mb-1.5">Delivery charge (AUD)</label>
                <input
                  type="number" step="0.01" min="0"
                  value={deliveryCharge}
                  onChange={(e) => setDeliveryCharge(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-lg border border-charcoal-200 px-3 py-2.5 text-sm focus:border-brand-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal-600 mb-1.5">Fitting charge (AUD)</label>
                <input
                  type="number" step="0.01" min="0"
                  value={fittingCharge}
                  onChange={(e) => setFittingCharge(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-lg border border-charcoal-200 px-3 py-2.5 text-sm focus:border-brand-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal-600 mb-1.5">Shipping (AUD)</label>
                <input
                  type="number" step="0.01" min="0"
                  value={shipping}
                  onChange={(e) => setShipping(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-lg border border-charcoal-200 px-3 py-2.5 text-sm focus:border-brand-500 outline-none"
                />
              </div>

              {/* Summary */}
              <div className="rounded-lg bg-charcoal-50 p-3 text-sm space-y-1">
                <div className="flex justify-between text-charcoal-600">
                  <span>Items subtotal</span><span>{formatAud(itemSubtotal)}</span>
                </div>
                <div className="flex justify-between text-charcoal-600">
                  <span>Delivery</span><span>{formatAud(deliveryCharge)}</span>
                </div>
                <div className="flex justify-between text-charcoal-600">
                  <span>Fitting</span><span>{formatAud(fittingCharge)}</span>
                </div>
                <div className="flex justify-between text-charcoal-600">
                  <span>Shipping</span><span>{formatAud(shipping)}</span>
                </div>
                <div className="border-t border-charcoal-200 mt-1 pt-1 flex justify-between font-bold text-charcoal-900">
                  <span>Total</span><span>{formatAud(grandTotal)}</span>
                </div>
              </div>

              {/* Admin notes */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-600 mb-1.5">Internal notes</label>
                <textarea
                  rows={4}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Staff-only notes about this order..."
                  className="w-full rounded-lg border border-charcoal-200 px-3 py-2.5 text-sm focus:border-brand-500 outline-none resize-y"
                />
              </div>

              <button
                onClick={handleSaveOrder}
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
