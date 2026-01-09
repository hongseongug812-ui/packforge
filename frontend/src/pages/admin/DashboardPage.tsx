import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Ticket, Users, CreditCard, CheckCircle, Package, ArrowRight } from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from 'recharts';
import AdminLayout from '../../components/layout/AdminLayout';
import { useBrandStore } from '../../store/useBrandStore';

const API_BASE = 'http://localhost:4000';

// Pack info for display
const packInfo: Record<string, { title: string; icon: string; description: string }> = {
    'home-care': { title: 'Home Care Pack', icon: '🏠', description: '가정 방문 케어 서비스' },
    'ac-repair': { title: 'AC Repair Pack', icon: '❄️', description: '에어컨 설치/수리' },
    'pet-sitter': { title: 'Pet Sitter Pack', icon: '🐕', description: '반려동물 돌봄 서비스' },
    'cleaning': { title: 'Cleaning Pro Pack', icon: '🧹', description: '청소 서비스' },
    'plumbing': { title: 'Plumbing Pack', icon: '🔧', description: '배관 수리/설치' },
    'medical': { title: 'Medical Visit Pack', icon: '⚕️', description: '의료 가정 방문' },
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

// Mock weekly revenue data
const weeklyRevenueData = [
    { day: '월', revenue: 450000 },
    { day: '화', revenue: 320000 },
    { day: '수', revenue: 580000 },
    { day: '목', revenue: 420000 },
    { day: '금', revenue: 650000 },
    { day: '토', revenue: 380000 },
    { day: '일', revenue: 150000 },
];

// Colors for pie chart
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function DashboardPage() {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [loading, setLoading] = useState(true);
    const { activePacks, primaryColor } = useBrandStore();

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

    // Service type distribution
    const serviceTypeData = [
        { name: 'Care', value: tickets.filter(t => t.type === 'Care').length },
        { name: 'Repair', value: tickets.filter(t => t.type === 'Repair').length },
    ].filter(d => d.value > 0);

    // Monthly revenue (mock)
    const monthlyRevenue = 2850000;
    const expectedRevenue = 3500000;

    // Pending settlements
    const pendingSettlement = workers.reduce((sum, w) => {
        const workerTickets = tickets.filter(
            t => t.assignedWorkerId === w.id && t.status === 'Done'
        );
        return sum + workerTickets.length * w.hourlyRate;
    }, 0);

    // Recent completions
    const recentCompletions = tickets
        .filter(t => t.status === 'Done')
        .slice(0, 5);

    if (loading) {
        return (
            <AdminLayout title="대시보드" subtitle="Loading...">
                <div className="flex items-center justify-center h-64">
                    <div className="text-slate-500">로딩 중...</div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="대시보드" subtitle="비즈니스 현황을 한눈에 파악하세요">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Monthly Revenue */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-blue-600" />
                        </div>
                        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                            +12.5%
                        </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-1">월간 매출</p>
                    <p className="text-2xl font-bold text-slate-800">
                        ₩{monthlyRevenue.toLocaleString()}
                    </p>
                    <div className="mt-2">
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                            <span>목표 대비</span>
                            <span>{Math.round((monthlyRevenue / expectedRevenue) * 100)}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${(monthlyRevenue / expectedRevenue) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Active Tickets */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                            <Ticket className="w-6 h-6 text-orange-600" />
                        </div>
                        <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded">
                            오늘
                        </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-1">진행중 티켓</p>
                    <p className="text-2xl font-bold text-slate-800">{activeTickets}건</p>
                    <div className="mt-2 flex items-center gap-4 text-xs">
                        <span className="text-slate-500">
                            미배정: <span className="text-orange-600 font-medium">{unassignedTickets}</span>
                        </span>
                        <span className="text-slate-500">
                            완료: <span className="text-green-600 font-medium">{completedTickets}</span>
                        </span>
                    </div>
                </div>

                {/* Staff Status */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <Users className="w-6 h-6 text-green-600" />
                        </div>
                        <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                            활성
                        </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-1">현장 직원</p>
                    <p className="text-2xl font-bold text-slate-800">
                        {activeWorkers}/{totalWorkers}명
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-xs text-slate-500">
                            {activeWorkers}명 근무 중
                        </span>
                    </div>
                </div>

                {/* Pending Settlement */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-purple-600" />
                        </div>
                        <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded">
                            미정산
                        </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-1">정산 대기</p>
                    <p className="text-2xl font-bold text-slate-800">
                        ₩{pendingSettlement.toLocaleString()}
                    </p>
                    <div className="mt-2">
                        <span className="text-xs text-slate-500">
                            {workers.length}명 급여 대기
                        </span>
                    </div>
                </div>
            </div>

            {/* Installed Packs Section */}
            {activePacks.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${primaryColor}20` }}>
                                <Package className="w-5 h-5" style={{ color: primaryColor }} />
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-800">적용된 템플릿 팩</h3>
                                <p className="text-sm text-slate-500">{activePacks.length}개 팩이 활성화되어 있습니다</p>
                            </div>
                        </div>
                        <Link
                            to="/admin/marketplace"
                            className="flex items-center gap-1 text-sm font-medium hover:underline"
                            style={{ color: primaryColor }}
                        >
                            마켓플레이스
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                        {activePacks.map((packId: string) => {
                            const pack = packInfo[packId];
                            if (!pack) return null;
                            return (
                                <div
                                    key={packId}
                                    className="p-4 bg-slate-50 rounded-lg text-center hover:bg-slate-100 transition-colors"
                                >
                                    <div className="text-3xl mb-2">{pack.icon}</div>
                                    <p className="font-medium text-slate-800 text-sm">{pack.title}</p>
                                    <p className="text-xs text-slate-500 mt-1">{pack.description}</p>
                                    <div
                                        className="mt-2 px-2 py-1 rounded-full text-xs font-medium text-white"
                                        style={{ backgroundColor: primaryColor }}
                                    >
                                        활성
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Weekly Revenue Trend */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">주간 매출 추이</h3>
                    <div style={{ width: '100%', height: 256, minWidth: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weeklyRevenueData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `₩${(v / 10000).toFixed(0)}만`} />
                                <Tooltip
                                    formatter={(value) => [`₩${(value as number).toLocaleString()}`, '매출']}
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: '#fff',
                                    }}
                                />
                                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Service Type Distribution */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">서비스 유형</h3>
                    <div style={{ width: '100%', height: 256, minWidth: 200 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={serviceTypeData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                                >
                                    {serviceTypeData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-4 mt-4">
                        {serviceTypeData.map((entry, index) => (
                            <div key={entry.name} className="flex items-center gap-2">
                                <div
                                    className="w-3 h-3 rounded-full"
                                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                />
                                <span className="text-sm text-slate-600">{entry.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">최근 완료된 작업</h3>
                {recentCompletions.length === 0 ? (
                    <p className="text-slate-500 text-center py-8">최근 완료된 작업이 없습니다.</p>
                ) : (
                    <div className="space-y-4">
                        {recentCompletions.map(ticket => (
                            <div
                                key={ticket.id}
                                className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg"
                            >
                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-slate-800">{ticket.title}</p>
                                    <p className="text-sm text-slate-500">{ticket.customer?.name ?? 'Unknown'}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${ticket.type === 'Care'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-orange-100 text-orange-700'
                                    }`}>
                                    {ticket.type}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
