import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    TrendingUp, Ticket, Users, CreditCard, CheckCircle, Package, ArrowRight,
    Plus, Calendar, Zap, Clock, Target, Sun, Cloud, ChevronRight, Activity
} from 'lucide-react';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import AdminLayout from '../../components/layout/AdminLayout';
import { useBrandStore } from '../../store/useBrandStore';

const API_BASE = 'http://localhost:4000';

// Pack info for display
const packInfo: Record<string, { title: string; icon: string; description: string }> = {
    'home-care': { title: 'Home Care', icon: '🏠', description: '가정 방문 케어' },
    'ac-repair': { title: 'AC Repair', icon: '❄️', description: '에어컨 설치/수리' },
    'pet-sitter': { title: 'Pet Sitter', icon: '🐕', description: '반려동물 돌봄' },
    'cleaning': { title: 'Cleaning Pro', icon: '🧹', description: '청소 서비스' },
    'plumbing': { title: 'Plumbing', icon: '🔧', description: '배관 수리/설치' },
    'medical': { title: 'Medical Visit', icon: '⚕️', description: '의료 가정 방문' },
};

interface Ticket {
    id: string;
    title: string;
    status: string;
    type: string;
    customer: { name: string; address: string };
    assignedWorkerId?: string;
    schedule?: { start: string; end: string };
}

interface Worker {
    id: string;
    name: string;
    status: string;
    hourlyRate: number;
}

// Mock data
const weeklyRevenueData = [
    { day: '월', revenue: 450000, orders: 12 },
    { day: '화', revenue: 320000, orders: 8 },
    { day: '수', revenue: 580000, orders: 15 },
    { day: '목', revenue: 420000, orders: 11 },
    { day: '금', revenue: 650000, orders: 18 },
    { day: '토', revenue: 380000, orders: 10 },
    { day: '일', revenue: 150000, orders: 4 },
];

const todaySchedule = [
    { id: '1', time: '09:00', title: '홍길동 고객 - 에어컨 점검', worker: '김철수', status: 'pending' },
    { id: '2', time: '10:30', title: '박영희 고객 - 청소 서비스', worker: '이영희', status: 'in-progress' },
    { id: '3', time: '14:00', title: '김민수 고객 - 배관 수리', worker: '박기사', status: 'pending' },
    { id: '4', time: '16:00', title: '최서연 고객 - 펫시팅', worker: '최돌봄', status: 'pending' },
];

const realtimeActivities = [
    { id: '1', type: 'complete', message: '김철수님이 작업을 완료했습니다', time: '방금 전', icon: CheckCircle },
    { id: '2', type: 'new', message: '새로운 예약이 접수되었습니다', time: '5분 전', icon: Plus },
    { id: '3', type: 'assigned', message: '이영희님에게 작업이 배정되었습니다', time: '12분 전', icon: Users },
];

// Animated counter hook
const useCounter = (target: number, duration: number = 1000) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const end = target;
        if (start === end) return;
        const incrementTime = duration / end;
        const timer = setInterval(() => {
            start += Math.ceil(end / 50);
            if (start >= end) {
                setCount(end);
                clearInterval(timer);
            } else {
                setCount(start);
            }
        }, incrementTime);
        return () => clearInterval(timer);
    }, [target, duration]);
    return count;
};

// KPI Card Component
const KPICard = ({
    icon: Icon,
    title,
    value,
    subValue,
    trend,
    gradientFrom,
    gradientTo,
    onClick
}: {
    icon: React.ElementType;
    title: string;
    value: string;
    subValue?: string;
    trend?: string;
    gradientFrom: string;
    gradientTo: string;
    onClick?: () => void;
}) => (
    <div
        onClick={onClick}
        className={`relative overflow-hidden rounded-2xl p-6 text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${onClick ? 'cursor-pointer' : ''}`}
        style={{ background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})` }}
    >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                </div>
                {trend && (
                    <span className="text-xs font-medium bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                        {trend}
                    </span>
                )}
            </div>
            <p className="text-sm text-white/80 mb-1">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {subValue && <p className="text-xs text-white/70 mt-1">{subValue}</p>}
        </div>
    </div>
);

export default function DashboardPage() {
    const navigate = useNavigate();
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const { activePacks, primaryColor } = useBrandStore();

    // Update clock every minute
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        Promise.all([
            fetch(`${API_BASE}/api/tickets`).then(r => r.json()),
            fetch(`${API_BASE}/api/workers`).then(r => r.json()),
        ])
            .then(([t, w]) => {
                setTickets(t);
                setWorkers(w);
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to fetch:', err);
                setLoading(false);
            });
    }, []);

    // Calculate KPIs
    const activeTickets = tickets.filter(t => t.status === 'Assigned').length;
    const completedTickets = tickets.filter(t => t.status === 'Done').length;
    const unassignedTickets = tickets.filter(t => t.status === 'Unassigned').length;
    const activeWorkers = workers.filter(w => w.status === 'Active').length;
    const totalWorkers = workers.length;
    const monthlyRevenue = 2850000;
    const expectedRevenue = 3500000;
    const goalProgress = Math.round((monthlyRevenue / expectedRevenue) * 100);

    const animatedRevenue = useCounter(monthlyRevenue, 1500);

    // Service type distribution
    const serviceTypeData = [
        { name: 'Care', value: tickets.filter(t => t.type === 'Care').length, color: primaryColor },
        { name: 'Repair', value: tickets.filter(t => t.type === 'Repair').length, color: '#f59e0b' },
    ].filter(d => d.value > 0);

    // Recent completions
    const recentCompletions = tickets.filter(t => t.status === 'Done').slice(0, 4);

    if (loading) {
        return (
            <AdminLayout title="대시보드" subtitle="Loading...">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="대시보드" subtitle="비즈니스 현황을 한눈에 파악하세요">
            {/* Welcome Banner */}
            <div
                className="relative overflow-hidden rounded-2xl p-8 mb-8 text-white"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd)` }}
            >
                <div className="absolute inset-0 bg-grid-white/10" />
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold mb-2">안녕하세요! 👋</h2>
                        <p className="text-white/80">오늘도 좋은 하루 되세요. 현재 {activeTickets}건의 작업이 진행중입니다.</p>
                    </div>
                    <div className="text-right hidden md:block">
                        <p className="text-3xl font-bold">{currentTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}</p>
                        <p className="text-white/80">{currentTime.toLocaleDateString('ko-KR', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <KPICard
                    icon={TrendingUp}
                    title="월간 매출"
                    value={`₩${animatedRevenue.toLocaleString()}`}
                    trend={`+12.5%`}
                    subValue={`목표: ₩${expectedRevenue.toLocaleString()}`}
                    gradientFrom="#3b82f6"
                    gradientTo="#1d4ed8"
                />
                <KPICard
                    icon={Ticket}
                    title="진행중 티켓"
                    value={`${activeTickets}건`}
                    trend="오늘"
                    subValue={`미배정: ${unassignedTickets} | 완료: ${completedTickets}`}
                    gradientFrom="#f59e0b"
                    gradientTo="#d97706"
                    onClick={() => navigate('/admin/schedule')}
                />
                <KPICard
                    icon={Users}
                    title="현장 직원"
                    value={`${activeWorkers}/${totalWorkers}명`}
                    trend="활성"
                    subValue={`${activeWorkers}명 근무 중`}
                    gradientFrom="#10b981"
                    gradientTo="#059669"
                    onClick={() => navigate('/admin/hr/employees')}
                />
                <KPICard
                    icon={Target}
                    title="목표 달성률"
                    value={`${goalProgress}%`}
                    trend={goalProgress >= 80 ? '순조로움' : '노력 필요'}
                    subValue="이번 달 매출 목표"
                    gradientFrom="#8b5cf6"
                    gradientTo="#6d28d9"
                />
            </div>

            {/* Quick Actions + Today's Schedule Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Quick Actions */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <Zap className="w-5 h-5" style={{ color: primaryColor }} />
                        빠른 작업
                    </h3>
                    <div className="space-y-3">
                        <button
                            onClick={() => navigate('/admin/schedule')}
                            className="w-full flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition-all group"
                        >
                            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center text-white">
                                <Plus className="w-5 h-5" />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-medium text-slate-800">새 티켓 생성</p>
                                <p className="text-xs text-slate-500">서비스 요청 등록</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                        </button>
                        <button
                            onClick={() => navigate('/admin/hr/employees')}
                            className="w-full flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 transition-all group"
                        >
                            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center text-white">
                                <Users className="w-5 h-5" />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-medium text-slate-800">직원 추가</p>
                                <p className="text-xs text-slate-500">새 직원 등록</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                        </button>
                        <button
                            onClick={() => navigate('/admin/finance/settlement')}
                            className="w-full flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 transition-all group"
                        >
                            <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center text-white">
                                <CreditCard className="w-5 h-5" />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-medium text-slate-800">정산 처리</p>
                                <p className="text-xs text-slate-500">급여 정산 관리</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>

                {/* Today's Schedule */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                            <Calendar className="w-5 h-5" style={{ color: primaryColor }} />
                            오늘의 일정
                        </h3>
                        <Link
                            to="/admin/schedule"
                            className="text-sm font-medium flex items-center gap-1 hover:underline"
                            style={{ color: primaryColor }}
                        >
                            전체 보기 <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {todaySchedule.map(schedule => (
                            <div key={schedule.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                                <div className="text-center min-w-[60px]">
                                    <p className="text-lg font-bold text-slate-800">{schedule.time.split(':')[0]}</p>
                                    <p className="text-xs text-slate-500">:{schedule.time.split(':')[1]}</p>
                                </div>
                                <div className="w-px h-12 bg-slate-200" />
                                <div className="flex-1">
                                    <p className="font-medium text-slate-800">{schedule.title}</p>
                                    <p className="text-sm text-slate-500">담당: {schedule.worker}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${schedule.status === 'in-progress'
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'bg-slate-200 text-slate-600'
                                    }`}>
                                    {schedule.status === 'in-progress' ? '진행중' : '대기중'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Revenue Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-slate-800">주간 매출 추이</h3>
                        <div className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: primaryColor }} />
                                매출
                            </span>
                            <span className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-green-500" />
                                주문 수
                            </span>
                        </div>
                    </div>
                    <div style={{ width: '100%', height: 280 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={weeklyRevenueData}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3} />
                                        <stop offset="95%" stopColor={primaryColor} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `₩${(v / 10000).toFixed(0)}만`} />
                                <Tooltip
                                    formatter={(value, name) => [
                                        name === 'revenue' ? `₩${(value as number).toLocaleString()}` : value,
                                        name === 'revenue' ? '매출' : '주문'
                                    ]}
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: 'none',
                                        borderRadius: '12px',
                                        color: '#fff',
                                    }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke={primaryColor} strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Goal Progress + Service Distribution */}
                <div className="space-y-6">
                    {/* Goal Progress Ring */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">목표 달성률</h3>
                        <div className="flex items-center justify-center">
                            <div className="relative w-32 h-32">
                                <svg className="w-full h-full -rotate-90">
                                    <circle cx="64" cy="64" r="56" fill="none" stroke="#e2e8f0" strokeWidth="12" />
                                    <circle
                                        cx="64" cy="64" r="56" fill="none"
                                        stroke={primaryColor} strokeWidth="12"
                                        strokeDasharray={`${goalProgress * 3.52} 352`}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-2xl font-bold text-slate-800">{goalProgress}%</span>
                                </div>
                            </div>
                        </div>
                        <div className="mt-4 text-center">
                            <p className="text-sm text-slate-500">₩{(monthlyRevenue / 10000).toFixed(0)}만 / ₩{(expectedRevenue / 10000).toFixed(0)}만</p>
                        </div>
                    </div>

                    {/* Service Type */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-4">서비스 유형</h3>
                        <div style={{ width: '100%', height: 120 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={serviceTypeData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} paddingAngle={5} dataKey="value">
                                        {serviceTypeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex justify-center gap-4 mt-2">
                            {serviceTypeData.map(entry => (
                                <div key={entry.name} className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                                    <span className="text-sm text-slate-600">{entry.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activity */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5" style={{ color: primaryColor }} />
                        실시간 활동
                    </h3>
                    <div className="space-y-4">
                        {realtimeActivities.map(activity => {
                            const Icon = activity.icon;
                            return (
                                <div key={activity.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activity.type === 'complete' ? 'bg-green-100' :
                                            activity.type === 'new' ? 'bg-blue-100' : 'bg-purple-100'
                                        }`}>
                                        <Icon className={`w-5 h-5 ${activity.type === 'complete' ? 'text-green-600' :
                                                activity.type === 'new' ? 'text-blue-600' : 'text-purple-600'
                                            }`} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-slate-800">{activity.message}</p>
                                        <p className="text-xs text-slate-500">{activity.time}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Recent Completions */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5" style={{ color: primaryColor }} />
                        최근 완료된 작업
                    </h3>
                    {recentCompletions.length === 0 ? (
                        <p className="text-slate-500 text-center py-8">최근 완료된 작업이 없습니다.</p>
                    ) : (
                        <div className="space-y-3">
                            {recentCompletions.map(ticket => (
                                <div key={ticket.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-slate-800">{ticket.title}</p>
                                        <p className="text-sm text-slate-500">{ticket.customer?.name ?? 'Unknown'}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${ticket.type === 'Care' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                                        }`}>
                                        {ticket.type}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Active Packs Section */}
            {activePacks.length > 0 && (
                <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${primaryColor}20` }}>
                                <Package className="w-5 h-5" style={{ color: primaryColor }} />
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-800">적용된 템플릿 팩</h3>
                                <p className="text-sm text-slate-500">{activePacks.length}개 팩 활성화</p>
                            </div>
                        </div>
                        <Link to="/admin/marketplace" className="flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: primaryColor }}>
                            마켓플레이스 <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {activePacks.map((packId: string) => {
                            const pack = packInfo[packId];
                            if (!pack) return null;
                            return (
                                <div key={packId} className="p-4 bg-slate-50 rounded-xl text-center hover:bg-slate-100 transition-colors group">
                                    <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{pack.icon}</div>
                                    <p className="font-medium text-slate-800 text-sm">{pack.title}</p>
                                    <p className="text-xs text-slate-500 mt-1">{pack.description}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
