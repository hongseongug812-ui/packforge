import { useEffect, useState } from 'react';
import AdminLayout from '../../../components/layout/AdminLayout';
import { useBrandStore } from '../../../store/useBrandStore';
import {
    DollarSign, TrendingUp, TrendingDown, Users, Calendar, ChevronLeft, ChevronRight,
    Download, Send, Printer, Clock, CheckCircle, Briefcase, PieChart, ChevronDown, ChevronUp
} from 'lucide-react';
import {
    calculateSettlement,
    formatMonth,
    type MonthlySettlement,
    type WorkerSettlement,
} from '../../../utils/settlement';

interface Worker {
    id: string;
    name: string;
    color: string;
    hourlyRate: number;
}

interface Ticket {
    id: string;
    title: string;
    status: string;
    type: string;
    schedule: { start: string; end: string };
    assignedWorkerId?: string;
}

const API_BASE = 'http://localhost:4000';

// Summary Card Component
const SummaryCard = ({ icon: Icon, label, value, subLabel, gradientFrom, gradientTo }: {
    icon: React.ElementType; label: string; value: string; subLabel: string; gradientFrom: string; gradientTo: string;
}) => (
    <div className="relative overflow-hidden rounded-2xl p-6 text-white" style={{ background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})` }}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                </div>
                <span className="text-white/80 text-sm font-medium">{label}</span>
            </div>
            <p className="text-3xl font-bold mb-1">{value}</p>
            <p className="text-white/70 text-sm">{subLabel}</p>
        </div>
    </div>
);

// Worker Row Component
const WorkerRow = ({ ws, isExpanded, onToggle, primaryColor }: {
    ws: WorkerSettlement; isExpanded: boolean; onToggle: () => void; primaryColor: string
}) => (
    <>
        <div
            onClick={onToggle}
            className={`p-5 cursor-pointer hover:bg-slate-50 transition-all ${isExpanded ? 'bg-slate-50' : ''}`}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: ws.workerColor }}>
                        {ws.workerName[0]}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800">{ws.workerName}</span>
                            {ws.taskCount > 0 && (
                                isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />
                            )}
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {ws.workedHours}시간
                            </span>
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" /> {ws.taskCount}건
                            </span>
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                                <DollarSign className="w-3 h-3" /> ₩{ws.hourlyRate.toLocaleString()}/시간
                            </span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-slate-800">₩{ws.totalPay.toLocaleString()}</p>
                    <p className="text-xs text-slate-400">총 급여</p>
                </div>
            </div>
        </div>
        {isExpanded && ws.taskCount > 0 && (
            <div className="px-5 pb-5 pt-2 bg-slate-50 border-t border-slate-100">
                <div className="pl-16">
                    <p className="text-sm font-semibold text-slate-600 mb-3 flex items-center gap-2">
                        <Briefcase className="w-4 h-4" /> 완료된 작업 ({ws.taskCount}건)
                    </p>
                    <div className="space-y-2">
                        {ws.completedTickets.map(ticket => {
                            const start = new Date(ticket.schedule.start);
                            const end = new Date(ticket.schedule.end);
                            const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
                            return (
                                <div key={ticket.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 hover:shadow-sm transition-shadow">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-slate-800">{ticket.title}</p>
                                            <p className="text-xs text-slate-500">{start.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-slate-700">{hours}시간</p>
                                        <p className="text-xs text-slate-400">₩{(hours * ws.hourlyRate).toLocaleString()}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        )}
    </>
);

export default function SettlementPage() {
    const { primaryColor } = useBrandStore();
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);
    const [settlement, setSettlement] = useState<MonthlySettlement | null>(null);
    const [expandedWorkerId, setExpandedWorkerId] = useState<string | null>(null);
    const [selectedYear, setSelectedYear] = useState(2026);
    const [selectedMonth, setSelectedMonth] = useState(0);

    useEffect(() => {
        Promise.all([
            fetch(`${API_BASE}/api/workers`).then(r => r.json()),
            fetch(`${API_BASE}/api/tickets`).then(r => r.json()),
        ])
            .then(([w, t]) => { setWorkers(w); setTickets(t); setLoading(false); })
            .catch(err => { console.error('Failed to fetch data:', err); setLoading(false); });
    }, []);

    useEffect(() => {
        if (workers.length > 0 && tickets.length > 0) {
            const result = calculateSettlement(tickets, workers, selectedYear, selectedMonth);
            setSettlement(result);
        }
    }, [workers, tickets, selectedYear, selectedMonth]);

    const handleMonthChange = (direction: 'prev' | 'next') => {
        if (direction === 'prev') {
            if (selectedMonth === 0) { setSelectedMonth(11); setSelectedYear(y => y - 1); }
            else { setSelectedMonth(m => m - 1); }
        } else {
            if (selectedMonth === 11) { setSelectedMonth(0); setSelectedYear(y => y + 1); }
            else { setSelectedMonth(m => m + 1); }
        }
    };

    const profitMargin = settlement ? Math.round((settlement.netProfit / settlement.totalRevenue) * 100) || 0 : 0;
    const totalWorkedHours = settlement?.workerSettlements.reduce((sum, ws) => sum + ws.workedHours, 0) || 0;
    const totalTasks = settlement?.workerSettlements.reduce((sum, ws) => sum + ws.taskCount, 0) || 0;

    if (loading) {
        return (
            <AdminLayout title="정산/급여 관리" subtitle="Finance 및 Payroll">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="정산/급여 관리" subtitle="월별 수익과 급여를 관리하세요">
            {/* Month Selector */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => handleMonthChange('prev')} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                            <ChevronLeft className="w-5 h-5 text-slate-600" />
                        </button>
                        <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5" style={{ color: primaryColor }} />
                            <span className="text-xl font-bold text-slate-800">{formatMonth(selectedYear, selectedMonth)}</span>
                        </div>
                        <button onClick={() => handleMonthChange('next')} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                            <ChevronRight className="w-5 h-5 text-slate-600" />
                        </button>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                            <Download className="w-4 h-4" /> 엑셀 다운로드
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                            <Printer className="w-4 h-4" /> 인쇄
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 text-white rounded-xl font-medium transition-all hover:shadow-lg" style={{ backgroundColor: primaryColor }}>
                            <Send className="w-4 h-4" /> 급여 지급
                        </button>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            {settlement && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                    <SummaryCard
                        icon={TrendingUp}
                        label="총 매출"
                        value={`₩${settlement.totalRevenue.toLocaleString()}`}
                        subLabel={`${totalTasks}건 완료 × ₩50,000`}
                        gradientFrom="#3b82f6"
                        gradientTo="#1d4ed8"
                    />
                    <SummaryCard
                        icon={Users}
                        label="총 인건비"
                        value={`₩${settlement.totalLaborCost.toLocaleString()}`}
                        subLabel={`${totalWorkedHours}시간 근무`}
                        gradientFrom="#ef4444"
                        gradientTo="#dc2626"
                    />
                    <SummaryCard
                        icon={settlement.netProfit >= 0 ? TrendingUp : TrendingDown}
                        label="순이익"
                        value={`₩${settlement.netProfit.toLocaleString()}`}
                        subLabel={`수익률 ${profitMargin}%`}
                        gradientFrom={settlement.netProfit >= 0 ? "#10b981" : "#6b7280"}
                        gradientTo={settlement.netProfit >= 0 ? "#059669" : "#4b5563"}
                    />
                    <SummaryCard
                        icon={PieChart}
                        label="작업당 평균"
                        value={totalTasks > 0 ? `₩${Math.round(settlement.totalRevenue / totalTasks).toLocaleString()}` : '₩0'}
                        subLabel="수익/작업"
                        gradientFrom="#8b5cf6"
                        gradientTo="#6d28d9"
                    />
                </div>
            )}

            {/* Profit Bar */}
            {settlement && settlement.totalRevenue > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                            <PieChart className="w-5 h-5" style={{ color: primaryColor }} />
                            수익 구조
                        </h3>
                        <div className="flex items-center gap-6 text-sm">
                            <span className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-blue-500" /> 인건비 ({Math.round((settlement.totalLaborCost / settlement.totalRevenue) * 100)}%)</span>
                            <span className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-green-500" /> 순이익 ({profitMargin}%)</span>
                        </div>
                    </div>
                    <div className="h-8 rounded-full overflow-hidden bg-slate-100 flex">
                        <div className="h-full bg-red-400 transition-all" style={{ width: `${(settlement.totalLaborCost / settlement.totalRevenue) * 100}%` }} />
                        <div className="h-full bg-green-500 transition-all" style={{ width: `${profitMargin}%` }} />
                    </div>
                    <div className="flex justify-between mt-2 text-sm text-slate-500">
                        <span>인건비: ₩{settlement.totalLaborCost.toLocaleString()}</span>
                        <span>순이익: ₩{settlement.netProfit.toLocaleString()}</span>
                    </div>
                </div>
            )}

            {/* Payroll List */}
            {settlement && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b bg-gradient-to-r from-slate-50 to-slate-100 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Users className="w-5 h-5" style={{ color: primaryColor }} />
                            직원별 급여 현황
                        </h2>
                        <span className="text-sm text-slate-500">{workers.length}명</span>
                    </div>

                    <div className="divide-y divide-slate-100">
                        {settlement.workerSettlements.map(ws => (
                            <WorkerRow
                                key={ws.workerId}
                                ws={ws}
                                isExpanded={expandedWorkerId === ws.workerId}
                                onToggle={() => setExpandedWorkerId(prev => prev === ws.workerId ? null : ws.workerId)}
                                primaryColor={primaryColor}
                            />
                        ))}
                    </div>

                    {settlement.workerSettlements.every(ws => ws.taskCount === 0) && (
                        <div className="px-6 py-16 text-center">
                            <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                            <p className="text-lg font-medium text-slate-600">이 달에 완료된 작업이 없습니다</p>
                            <p className="text-slate-400 mt-1">다른 월을 선택하거나 작업을 완료해주세요</p>
                        </div>
                    )}

                    {/* Total */}
                    <div className="px-6 py-5 bg-slate-50 border-t flex items-center justify-between">
                        <span className="font-semibold text-slate-700">총 지급액</span>
                        <span className="text-2xl font-bold" style={{ color: primaryColor }}>
                            ₩{settlement.totalLaborCost.toLocaleString()}
                        </span>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
