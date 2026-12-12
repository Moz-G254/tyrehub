import { RouterProvider, useRouter, matchRoute } from '@/router';
import { CartProvider } from '@/cart';
import { AdminAuthProvider } from '@/admin/auth';
import { AdminGuard } from '@/admin/AdminGuard';
import { AdminLayout } from '@/admin/AdminLayout';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HomePage } from '@/pages/HomePage';
import { ShopPage } from '@/pages/ShopPage';
import { ProductPage } from '@/pages/ProductPage';
import { AboutPage } from '@/pages/AboutPage';
import { ContactPage } from '@/pages/ContactPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { AdminOrdersPage } from '@/admin/AdminOrdersPage';
import { AdminOrderDetailPage } from '@/admin/AdminOrderDetailPage';
import { AdminProductsPage } from '@/admin/AdminProductsPage';
import { AdminProductEditPage } from '@/admin/AdminProductEditPage';

function StorefrontRoutes() {
  const { route } = useRouter();
  const path = route.path.split('?')[0];

  const productMatch = matchRoute('/product/:id', path);
  if (productMatch) return <ProductPage id={productMatch.id} />;

  switch (path) {
    case '/':
      return <HomePage />;
    case '/shop':
      return <ShopPage />;
    case '/about':
      return <AboutPage />;
    case '/contact':
      return <ContactPage />;
    case '/cart':
      return <CartPage />;
    case '/checkout':
      return <CheckoutPage />;
    default:
      return (
        <div className="container py-24 text-center">
          <h1 className="font-display text-3xl font-extrabold text-charcoal-900">
            Page not found
          </h1>
          <p className="mt-2 text-charcoal-500">
            The page you&apos;re looking for doesn&apos;t exist.
          </p>
          <a
            href="#/"
            className="mt-6 inline-flex rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Back to Home
          </a>
        </div>
      );
  }
}

function AdminRoutes() {
  const { route } = useRouter();
  const path = route.path.split('?')[0];

  const orderDetailMatch = matchRoute('/admin/orders/:id', path);
  if (orderDetailMatch) {
    return (
      <AdminLayout>
        <AdminOrderDetailPage orderId={orderDetailMatch.id} />
      </AdminLayout>
    );
  }

  const productEditMatch = matchRoute('/admin/products/:id', path);
  if (productEditMatch) {
    return (
      <AdminLayout>
        <AdminProductEditPage productId={productEditMatch.id} />
      </AdminLayout>
    );
  }

  switch (path) {
    case '/admin':
    case '/admin/orders':
      return (
        <AdminLayout>
          <AdminOrdersPage />
        </AdminLayout>
      );
    case '/admin/products':
      return (
        <AdminLayout>
          <AdminProductsPage />
        </AdminLayout>
      );
    case '/admin/products/new':
      return (
        <AdminLayout>
          <AdminProductEditPage productId={null} />
        </AdminLayout>
      );
    default:
      return (
        <AdminLayout>
          <div className="text-center py-20">
            <h1 className="font-display text-2xl font-bold text-charcoal-700">Page not found</h1>
            <a href="#/admin/orders" className="mt-4 inline-block text-sm font-semibold text-brand-600">
              Back to dashboard
            </a>
          </div>
        </AdminLayout>
      );
  }
}

function Routes() {
  const { route } = useRouter();
  const path = route.path.split('?')[0];

  if (path.startsWith('/admin')) {
    return (
      <AdminAuthProvider>
        <AdminGuard>
          <AdminRoutes />
        </AdminGuard>
      </AdminAuthProvider>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 page-enter" key={path}>
        <StorefrontRoutes />
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <RouterProvider>
      <CartProvider>
        <Routes />
      </CartProvider>
    </RouterProvider>
  );
}

export default App;
