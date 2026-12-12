import { useState, type ReactNode } from 'react';
import { Package, ShoppingCart, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { Link, useRouter } from '@/router';
import { useAdminAuth } from '@/admin/auth';

export function AdminLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { route, navigate } = useRouter();
  const { user, signOut } = useAdminAuth();

  const navItems = [
    { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
    { label: 'Products', to: '/admin/products', icon: Package },
  ];

  const isActive = (to: string) => route.path.startsWith(to);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-charcoal-50">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-charcoal-200 bg-charcoal-900 text-white">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-md hover:bg-charcoal-800"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/admin/orders" className="flex items-center gap-2">
              <img src="/favicon.svg" alt="TyreHub" className="h-7 w-7 rounded-md" />
              <span className="font-display text-sm font-bold tracking-tight">
                TyreHub <span className="text-brand-400">Admin</span>
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-charcoal-300 hover:bg-charcoal-800 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View Store
            </Link>
            <div className="hidden sm:block text-xs text-charcoal-400">
              {user?.email}
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 rounded-md bg-charcoal-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar — desktop */}
        <aside className="hidden lg:block w-56 shrink-0 border-r border-charcoal-200 bg-white min-h-[calc(100vh-3.5rem)]">
          <nav className="p-3 flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive(item.to)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-charcoal-700 hover:bg-charcoal-50'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Sidebar — mobile drawer */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-30">
            <div className="absolute inset-0 bg-charcoal-950/40" onClick={() => setSidebarOpen(false)} />
            <aside className="absolute left-0 top-14 bottom-0 w-60 bg-white border-r border-charcoal-200 animate-fade-up">
              <nav className="p-3 flex flex-col gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive(item.to)
                          ? 'bg-brand-50 text-brand-700'
                          : 'text-charcoal-700 hover:bg-charcoal-50'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
