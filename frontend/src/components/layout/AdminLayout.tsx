// AdminLayout - Now a wrapper around UnifiedLayout for backward compatibility
import UnifiedLayout from './UnifiedLayout';

interface AdminLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
    return (
        <UnifiedLayout title={title} subtitle={subtitle}>
            {children}
        </UnifiedLayout>
    );
}
