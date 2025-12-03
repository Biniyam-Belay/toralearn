import { createClient } from '@/lib/supabase/server';
import { syncUser } from '@/app/actions/user';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Sync user to DB
    await syncUser(user);

    return (
        <>
            {children}
        </>
    );
}
