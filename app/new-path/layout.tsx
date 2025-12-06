
import { requireAdmin } from '@/lib/admin-check';

export default async function NewPathLayout({ children }: { children: React.ReactNode }) {
    await requireAdmin();
    return <>{children}</>;
}
