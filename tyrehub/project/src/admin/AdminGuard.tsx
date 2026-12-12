import { type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { useAdminAuth } from '@/admin/auth';
import { AdminLoginPage } from '@/admin/AdminLoginPage';

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-charcoal-950">
        <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!user) {
    return <AdminLoginPage />;
  }

  return <>{children}</>;
}
