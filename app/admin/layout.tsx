
import { requireAdmin } from '@/lib/admin-check';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    await requireAdmin();
    return <>{children}</>;
}
