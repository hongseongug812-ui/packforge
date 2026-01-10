import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Calendar,
    Users,
    DollarSign,
    Building2,
    Bell,
    LogOut,
    ChevronRight,
    Shield,
    Settings,
    User,
    X,
    ShoppingBag,
    Palette,
    ChevronDown,
    ChevronUp,
    Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { getInstalledPacks } from '../../data/packDefinitions';
import { MessageSquare, Check } from 'lucide-react';

interface AdminLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: '대시보드' },
    { path: '/admin/schedule', icon: Calendar, label: '스케줄 관리' },
    { path: '/admin/hr/employees', icon: Users, label: '직원 관리' },
    { path: '/admin/finance/settlement', icon: DollarSign, label: '정산/급여' },
    { path: '/admin/crm', icon: Building2, label: '고객 관리' },
    { path: '/admin/marketplace', icon: ShoppingBag, label: '마켓플레이스' },
];

const bottomNavItems = [
    { path: '/admin/settings/brand', icon: Palette, label: '브랜드 설정' },
];

// Notification Bell Component
const NotificationBell = ({ showNotifications, setShowNotifications, setShowProfile, primaryColor }: {
    showNotifications: boolean;
    setShowNotifications: (show: boolean) => void;
    setShowProfile: (show: boolean) => void;
    primaryColor: string;
}) => {
    const { notifications, markAsRead, markAllAsRead, removeNotification, unreadCount } = useNotificationStore();
    const count = unreadCount();

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'inquiry': return <MessageSquare className="w-4 h-4 text-purple-500" />;
            case 'success': return <Check className="w-4 h-4 text-green-500" />;
            default: return <Bell className="w-4 h-4 text-blue-500" />;
        }
    };

    const formatTime = (timestamp: string) => {
        const diff = Date.now() - new Date(timestamp).getTime();
        const minutes = Math.floor(diff / 60000);
        if (minutes < 1) return '방금 전';
        if (minutes < 60) return `${minutes}분 전`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}시간 전`;
        return `${Math.floor(hours / 24)}일 전`;
    };

    return (
        <>
            <button
                onClick={() => { setShowNotifications(!showNotifications); setShowProfile(false); }}
                className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            >
                <Bell className="w-5 h-5" />
                {count > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {count > 9 ? '9+' : count}
                    </span>
                )}
            </button>

            {showNotifications && (
                <div className="absolute right-0 top-12 w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between" style={{ background: `linear-gradient(135deg, ${primaryColor}10, ${primaryColor}05)` }}>
                        <div className="flex items-center gap-2">
                            <Bell className="w-5 h-5" style={{ color: primaryColor }} />
                            <h3 className="font-bold text-slate-800">알림</h3>
                            {count > 0 && <span className="text-xs px-2 py-0.5 bg-red-100 text-red-600 rounded-full">{count}개 새 알림</span>}
                        </div>
                        <div className="flex items-center gap-2">
                            {count > 0 && (
                                <button onClick={markAllAsRead} className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                                    모두 읽음
                                </button>
                            )}
                            <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center">
                                <Bell className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                                <p className="text-sm text-slate-500">알림이 없습니다</p>
                            </div>
                        ) : (
                            notifications.map(notif => (
                                <div
                                    key={notif.id}
                                    onClick={() => markAsRead(notif.id)}
                                    className={`p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors ${!notif.read ? 'bg-blue-50/50' : ''}`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                                            {getTypeIcon(notif.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="font-semibold text-sm text-slate-800">{notif.title}</p>
                                                {!notif.read && <span className="w-2 h-2 bg-blue-500 rounded-full" />}
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{notif.message}</p>
                                            <p className="text-xs text-slate-400 mt-1">{formatTime(notif.timestamp)}</p>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); removeNotification(notif.id); }}
                                            className="p-1 text-slate-300 hover:text-slate-500 hover:bg-slate-100 rounded transition-colors"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    {notifications.length > 0 && (
                        <div className="p-3 text-center border-t border-slate-100 bg-slate-50">
                            <span className="text-xs text-slate-400">{notifications.length}개의 알림</span>
                        </div>
                    )}
                </div>
            )}
        </>
    );
};


export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();
    const { logoUrl, companyName, primaryColor, activePacks } = useBrandStore();
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [expandedPackId, setExpandedPackId] = useState<string | null>(null);

    // Get active pack definitions
    const activePackDefinitions = getInstalledPacks(activePacks);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Get breadcrumb from path
    const getBreadcrumb = () => {
        const pathParts = location.pathname.split('/').filter(Boolean);
        const labels: Record<string, string> = {
            admin: '관리자',
            schedule: '스케줄',
            hr: 'HR',
            employees: '직원',
            finance: '재무',
            settlement: '정산',
            crm: '고객',
        };
        return pathParts.map(p => labels[p] || p);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white fixed h-full flex flex-col overflow-y-auto">
                {/* Logo */}
                <div className="p-6 border-b border-slate-800">
                    <Link to="/" className="flex items-center gap-3">
                        {logoUrl ? (
                            <img src={logoUrl} alt="Logo" className="w-10 h-10 rounded-lg object-contain" />
                        ) : (
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
                                <Shield className="w-6 h-6 text-white" />
                            </div>
                        )}
                        <div>
                            <span className="text-lg font-bold">{companyName}</span>
                            <p className="text-xs text-slate-400">All Care PRO</p>
                        </div>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-6 flex flex-col">
                    <ul className="space-y-1 px-3">
                        {navItems.map(item => {
                            const isActive = location.pathname === item.path ||
                                (item.path !== '/admin' && location.pathname.startsWith(item.path));
                            const Icon = item.icon;

                            return (
                                <li key={item.path}>
                                    <Link
                                        to={item.path}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                            ? 'text-white'
                                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                            }`}
                                        style={isActive ? { backgroundColor: primaryColor } : {}}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span className="font-medium">{item.label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    {/* Active Pack Features Section */}
                    {activePackDefinitions.length > 0 && (
                        <div className="px-3 mt-6">
                            <div className="flex items-center gap-2 px-4 mb-2">
                                <Sparkles className="w-4 h-4 text-yellow-400" />
                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    팩 추가 기능
                                </span>
                            </div>

                            {activePackDefinitions.map(pack => (
                                <div key={pack.id} className="mb-2">
                                    <button
                                        onClick={() => setExpandedPackId(expandedPackId === pack.id ? null : pack.id)}
                                        className="w-full flex items-center justify-between px-4 py-2 text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg">{pack.icon}</span>
                                            <span className="text-sm font-medium">{pack.title.replace(' Pack', '')}</span>
                                        </div>
                                        {expandedPackId === pack.id ? (
                                            <ChevronUp className="w-4 h-4 text-slate-500" />
                                        ) : (
                                            <ChevronDown className="w-4 h-4 text-slate-500" />
                                        )}
                                    </button>

                                    {expandedPackId === pack.id && (
                                        <div className="ml-4 mt-1 space-y-1">
                                            {pack.additionalFeatures.map(feature => (
                                                <Link
                                                    key={feature.id}
                                                    to={`/admin/pack/${pack.id}/feature/${feature.id}`}
                                                    className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-lg cursor-pointer transition-colors"
                                                >
                                                    <span className="text-sm">{feature.icon}</span>
                                                    <span className="text-xs">{feature.name}</span>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Bottom Nav Items */}
                    <ul className="space-y-1 px-3 pt-4 border-t border-slate-800">
                        {bottomNavItems.map(item => {
                            const isActive = location.pathname === item.path;
                            const Icon = item.icon;
                            return (
                                <li key={item.path}>
                                    <Link
                                        to={item.path}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                            ? 'text-white'
                                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                            }`}
                                        style={isActive ? { backgroundColor: primaryColor } : {}}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span className="font-medium">{item.label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* User Section */}
                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: primaryColor }}>
                            {user?.name?.[0] || 'A'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                                {user?.name || 'Admin'}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                                {user?.company || 'PackForge'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="text-sm">로그아웃</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 ml-64 flex flex-col">
                {/* Top Header */}
                <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                    <div className="px-8 py-4 flex items-center justify-between">
                        {/* Breadcrumb */}
                        <div className="flex items-center gap-2 text-sm">
                            {getBreadcrumb().map((crumb, i) => (
                                <span key={i} className="flex items-center gap-2">
                                    {i > 0 && <ChevronRight className="w-4 h-4 text-slate-400" />}
                                    <span className={i === getBreadcrumb().length - 1 ? 'text-slate-800 font-medium' : 'text-slate-500'}>
                                        {crumb}
                                    </span>
                                </span>
                            ))}
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-2">
                            {/* Notifications */}
                            <div className="relative">
                                <NotificationBell
                                    showNotifications={showNotifications}
                                    setShowNotifications={setShowNotifications}
                                    setShowProfile={setShowProfile}
                                    primaryColor={primaryColor}
                                />
                            </div>

                            {/* Profile */}
                            <div className="relative">
                                <button
                                    onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); }}
                                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium hover:opacity-80 transition-colors"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    {user?.name?.[0] || 'A'}
                                </button>

                                {showProfile && (
                                    <div className="absolute right-0 top-12 w-56 bg-white rounded-xl shadow-lg border border-slate-200 z-50">
                                        <div className="p-4 border-b border-slate-100">
                                            <p className="font-semibold text-slate-800">{user?.name || 'Admin'}</p>
                                            <p className="text-sm text-slate-500">{user?.email || 'admin@company.com'}</p>
                                        </div>
                                        <div className="p-2">
                                            <button
                                                onClick={() => { setShowProfile(false); navigate('/admin/settings/profile'); }}
                                                className="w-full flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors text-sm"
                                            >
                                                <User className="w-4 h-4" />
                                                내 프로필
                                            </button>
                                            <button
                                                onClick={() => { setShowProfile(false); navigate('/admin/settings'); }}
                                                className="w-full flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors text-sm"
                                            >
                                                <Settings className="w-4 h-4" />
                                                설정
                                            </button>
                                        </div>
                                        <div className="p-2 border-t border-slate-100">
                                            <button
                                                onClick={() => { setShowProfile(false); handleLogout(); }}
                                                className="w-full flex items-center gap-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                로그아웃
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-8">
                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
                        {subtitle && <p className="text-slate-500 mt-1">{subtitle}</p>}
                    </div>

                    {/* Content */}
                    {children}
                </main>
            </div>
        </div>
    );
}
