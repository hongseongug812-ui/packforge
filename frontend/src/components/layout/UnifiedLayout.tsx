import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Calendar, Users, DollarSign, Building2, Bell, LogOut,
    ChevronRight, Settings, User, X, ShoppingBag, Palette, ChevronDown, ChevronUp,
    Sparkles, Menu, Home, Clock, MessageCircle, CalendarDays, Megaphone
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { getInstalledPacks } from '../../data/packDefinitions';

interface UnifiedLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

// Admin-only menu items
const adminMenuItems = [
    { path: '/app/dashboard', icon: LayoutDashboard, label: '대시보드', adminOnly: true },
    { path: '/app/schedule', icon: Calendar, label: '스케줄 관리', adminOnly: true },
    { path: '/app/employees', icon: Users, label: '직원 관리', adminOnly: true },
    { path: '/app/settlement', icon: DollarSign, label: '정산/급여', adminOnly: true },
    { path: '/app/crm', icon: Building2, label: '고객 관리', adminOnly: true },
    { path: '/app/marketplace', icon: ShoppingBag, label: '마켓플레이스', adminOnly: true },
];

// Worker menu items (accessible by both)
const workerMenuItems = [
    { path: '/app/today', icon: Home, label: '오늘의 일정', adminOnly: false },
    { path: '/app/timesheet', icon: Clock, label: '출퇴근', adminOnly: false },
    { path: '/app/salary', icon: DollarSign, label: '내 급여', adminOnly: false },
    { path: '/app/leave', icon: CalendarDays, label: '휴가 신청', adminOnly: false },
];

// Common menu items
const commonMenuItems = [
    { path: '/app/messenger', icon: MessageCircle, label: '메신저', adminOnly: false },
    { path: '/app/announcements', icon: Megaphone, label: '공지사항', adminOnly: false },
];

// Settings items
const settingsItems = [
    { path: '/app/settings/brand', icon: Palette, label: '브랜드 설정', adminOnly: true },
    { path: '/app/settings/profile', icon: User, label: '내 프로필', adminOnly: false },
];

export default function UnifiedLayout({ children, title, subtitle }: UnifiedLayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();
    const { primaryColor, companyName, logoUrl, activePacks } = useBrandStore();
    const { unreadCount } = useNotificationStore();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [workerMenuExpanded, setWorkerMenuExpanded] = useState(false);

    const isAdmin = user?.role === 'owner' || user?.role === 'admin';
    const installedPacks = getInstalledPacks(activePacks);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const isActivePath = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

    // Render nav item
    const NavItem = ({ item, compact = false }: { item: typeof adminMenuItems[0]; compact?: boolean }) => {
        const active = isActivePath(item.path);
        return (
            <Link
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${active ? 'text-white shadow-lg' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                style={active ? { backgroundColor: primaryColor } : {}}
            >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!compact && <span className="font-medium text-sm">{item.label}</span>}
            </Link>
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar - Desktop */}
            <aside className={`hidden lg:flex flex-col bg-white border-r border-slate-200 transition-all ${sidebarOpen ? 'w-64' : 'w-20'}`}>
                {/* Logo */}
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {logoUrl ? (
                            <img src={logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-contain" />
                        ) : (
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg font-bold" style={{ backgroundColor: primaryColor }}>
                                {companyName[0]}
                            </div>
                        )}
                        {sidebarOpen && (
                            <div>
                                <h1 className="font-bold text-slate-800">{companyName}</h1>
                                <p className="text-xs text-slate-400">{isAdmin ? '관리자' : '직원'}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto p-4 space-y-6">
                    {/* Admin Menu - Only for admin */}
                    {isAdmin && (
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3">관리</p>
                            <div className="space-y-1">
                                {adminMenuItems.map(item => <NavItem key={item.path} item={item} compact={!sidebarOpen} />)}
                            </div>
                        </div>
                    )}

                    {/* Worker Menu */}
                    <div>
                        <button
                            onClick={() => setWorkerMenuExpanded(!workerMenuExpanded)}
                            className="w-full flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3"
                        >
                            <span>{isAdmin ? '내 업무' : '업무'}</span>
                            {workerMenuExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                        {(workerMenuExpanded || !isAdmin) && (
                            <div className="space-y-1">
                                {workerMenuItems.map(item => <NavItem key={item.path} item={item} compact={!sidebarOpen} />)}
                            </div>
                        )}
                    </div>

                    {/* Common Menu */}
                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3">커뮤니케이션</p>
                        <div className="space-y-1">
                            {commonMenuItems.map(item => <NavItem key={item.path} item={item} compact={!sidebarOpen} />)}
                        </div>
                    </div>

                    {/* Active Packs */}
                    {isAdmin && installedPacks.length > 0 && sidebarOpen && (
                        <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3 flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> 설치된 팩
                            </p>
                            <div className="space-y-1">
                                {installedPacks.slice(0, 3).map(pack => (
                                    <Link
                                        key={pack.id}
                                        to={`/app/pack/${pack.id}`}
                                        className="flex items-center gap-3 px-3 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                                    >
                                        <span className="text-lg">{pack.icon}</span>
                                        <span className="font-medium text-sm truncate">{pack.title}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </nav>

                {/* Settings */}
                <div className="p-4 border-t border-slate-100">
                    {settingsItems.filter(item => !item.adminOnly || isAdmin).map(item => (
                        <NavItem key={item.path} item={item} compact={!sidebarOpen} />
                    ))}
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
                    <div className="px-4 lg:px-6 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {/* Mobile menu button */}
                            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 hover:bg-slate-100 rounded-lg">
                                <Menu className="w-5 h-5 text-slate-600" />
                            </button>
                            <div>
                                <h1 className="font-bold text-lg text-slate-800">{title}</h1>
                                {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Notifications */}
                            <Link to="/app/announcements" className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                                <Bell className="w-5 h-5" />
                                {unreadCount() > 0 && (
                                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                        {unreadCount()}
                                    </span>
                                )}
                            </Link>

                            {/* Messenger */}
                            <Link to="/app/messenger" className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                                <MessageCircle className="w-5 h-5" />
                            </Link>

                            {/* Profile */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowProfile(!showProfile)}
                                    className="flex items-center gap-2 p-2 hover:bg-slate-100 rounded-lg"
                                >
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: primaryColor }}>
                                        {user?.name?.[0] || 'U'}
                                    </div>
                                    <span className="hidden sm:block text-sm font-medium text-slate-700">{user?.name}</span>
                                </button>

                                {showProfile && (
                                    <div className="absolute right-0 top-12 w-56 bg-white rounded-xl shadow-lg border border-slate-200 z-50 overflow-hidden">
                                        <div className="p-4 border-b border-slate-100">
                                            <p className="font-medium text-slate-800">{user?.name}</p>
                                            <p className="text-sm text-slate-500">{user?.email}</p>
                                            <span className="inline-block mt-2 px-2 py-0.5 text-xs rounded-full" style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}>
                                                {isAdmin ? '관리자' : '직원'}
                                            </span>
                                        </div>
                                        <div className="p-2">
                                            <Link to="/app/settings/profile" className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">
                                                <User className="w-4 h-4" /> 내 프로필
                                            </Link>
                                            {isAdmin && (
                                                <Link to="/app/settings/brand" className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">
                                                    <Settings className="w-4 h-4" /> 설정
                                                </Link>
                                            )}
                                            <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">
                                                <LogOut className="w-4 h-4" /> 로그아웃
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
                    {children}
                </main>
            </div>

            {/* Mobile Sidebar */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
                    <div className="fixed left-0 top-0 bottom-0 w-72 bg-white shadow-xl overflow-y-auto">
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold" style={{ backgroundColor: primaryColor }}>
                                    {companyName[0]}
                                </div>
                                <div>
                                    <h1 className="font-bold text-slate-800">{companyName}</h1>
                                    <p className="text-xs text-slate-400">{isAdmin ? '관리자' : '직원'}</p>
                                </div>
                            </div>
                            <button onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <nav className="p-4 space-y-4">
                            {isAdmin && adminMenuItems.map(item => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${isActivePath(item.path) ? 'text-white' : 'text-slate-600'
                                        }`}
                                    style={isActivePath(item.path) ? { backgroundColor: primaryColor } : {}}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            ))}
                            <hr className="border-slate-200" />
                            {workerMenuItems.map(item => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${isActivePath(item.path) ? 'text-white' : 'text-slate-600'
                                        }`}
                                    style={isActivePath(item.path) ? { backgroundColor: primaryColor } : {}}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            ))}
                            <hr className="border-slate-200" />
                            {commonMenuItems.map(item => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${isActivePath(item.path) ? 'text-white' : 'text-slate-600'
                                        }`}
                                    style={isActivePath(item.path) ? { backgroundColor: primaryColor } : {}}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            ))}
                        </nav>

                        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-100 bg-white">
                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 text-red-600 hover:bg-red-50 rounded-xl">
                                <LogOut className="w-5 h-5" />
                                <span className="font-medium">로그아웃</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
