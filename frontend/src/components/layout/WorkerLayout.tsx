// WorkerLayout - Now a wrapper around UnifiedLayout for backward compatibility
import UnifiedLayout from './UnifiedLayout';

interface WorkerLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export default function WorkerLayout({ children, title, subtitle }: WorkerLayoutProps) {
    return (
        <UnifiedLayout title={title} subtitle={subtitle}>
            {children}
        </UnifiedLayout>
    );
}
