import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Calendar, Clock, DollarSign, User, LogOut, Home, Menu, X, Bell } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';
import { useNotificationStore } from '../../store/useNotificationStore';

interface WorkerLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

const navItems = [
    { path: '/worker', icon: Home, label: '홈' },
    { path: '/worker/timesheet', icon: Clock, label: '출퇴근' },
    { path: '/worker/salary', icon: DollarSign, label: '급여' },
    { path: '/worker/announcements', icon: Bell, label: '공지' },
    { path: '/worker/leave', icon: Calendar, label: '휴가' },
];

export default function WorkerLayout({ children, title, subtitle }: WorkerLayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();
    const { primaryColor, companyName, logoUrl } = useBrandStore();
    const { unreadCount } = useNotificationStore();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {logoUrl ? (
                            <img src={logoUrl} alt="Logo" className="w-8 h-8 rounded-lg object-contain" />
                        ) : (
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: primaryColor }}>
                                {companyName[0]}
                            </div>
                        )}
                        <div>
                            <h1 className="font-bold text-slate-800">{title}</h1>
                            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Notifications */}
                        <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
                            <Bell className="w-5 h-5" />
                            {unreadCount() > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                    {unreadCount()}
                                </span>
                            )}
                        </button>

                        {/* Menu Toggle */}
                        <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors md:hidden">
                            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>

                        {/* User (Desktop) */}
                        <div className="hidden md:flex items-center gap-3">
                            <div className="text-right">
                                <p className="text-sm font-medium text-slate-700">{user?.name || '직원'}</p>
                                <p className="text-xs text-slate-400">{user?.email}</p>
                            </div>
                            <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {menuOpen && (
                    <div className="border-t border-slate-100 p-4 md:hidden">
                        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: primaryColor }}>
                                {user?.name?.[0] || 'U'}
                            </div>
                            <div>
                                <p className="font-medium text-slate-800">{user?.name || '직원'}</p>
                                <p className="text-sm text-slate-500">{user?.email}</p>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <LogOut className="w-5 h-5" />
                            로그아웃
                        </button>
                    </div>
                )}
            </header>

            {/* Content */}
            <main className="flex-1 p-4 pb-24">
                {children}
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-40">
                <div className="flex items-center justify-around py-2">
                    {navItems.map(item => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${isActive ? 'text-white' : 'text-slate-400 hover:text-slate-600'}`}
                                style={isActive ? { color: primaryColor } : {}}
                            >
                                <item.icon className="w-5 h-5" />
                                <span className="text-xs font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}
