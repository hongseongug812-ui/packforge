import { useEffect, useState } from 'react';
import {
    DollarSign, Clock, CheckCircle, Calendar, TrendingUp, Briefcase,
    Wallet, CreditCard, PiggyBank, Gift, ChevronRight, Sparkles,
    ArrowUpRight, Calculator, Receipt
} from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';

export default function MySalaryPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const { tickets, workers, fetchTickets, fetchWorkers, isLoading } = useAppStore();
    const [showDetails, setShowDetails] = useState(false);

    useEffect(() => {
        fetchTickets();
        fetchWorkers();
    }, []);

    // Find current worker
    const currentWorker = workers.find(w => w.email === user?.email) || workers[0];
    const hourlyRate = currentWorker?.hourlyRate || 15000;
    const baseSalary = 2500000; // 기본급 (mock)
    const bonus = 150000; // 이달 보너스 (mock)

    // Calculate this month's stats
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const myCompletedTasks = tickets.filter(t => {
        if (t.assignedWorkerId !== currentWorker?.id) return false;
        if (t.status !== 'Completed') return false;
        const taskDate = new Date(t.schedule?.start);
        return taskDate.getMonth() === thisMonth && taskDate.getFullYear() === thisYear;
    });

    // Calculate hours
    const totalHours = myCompletedTasks.reduce((sum, t) => {
        const start = new Date(t.schedule?.start);
        const end = new Date(t.schedule?.end);
        return sum + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    }, 0);

    const performancePay = totalHours * hourlyRate;
    const estimatedTotal = baseSalary + performancePay + bonus;
    const workDays = new Set(myCompletedTasks.map(t => t.schedule?.start.split('T')[0])).size;

    // Payment date (25th of this month or next month)
    const paymentDay = 25;
    const today = now.getDate();
    const paymentDate = today <= paymentDay
        ? new Date(thisYear, thisMonth, paymentDay)
        : new Date(thisYear, thisMonth + 1, paymentDay);
    const daysUntilPayment = Math.ceil((paymentDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (isLoading) {
        return (
            <WorkerLayout title="내 급여" subtitle="이번 달 급여 현황">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                </div>
            </WorkerLayout>
        );
    }

    return (
        <WorkerLayout title="내 급여" subtitle={`${thisYear}년 ${thisMonth + 1}월`}>
            {/* Main Salary Card */}
            <div
                className="rounded-3xl p-6 mb-6 text-white relative overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd)` }}
            >
                {/* Decorative elements */}
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full" />
                <div className="absolute -left-4 -bottom-4 w-20 h-20 bg-white/5 rounded-full" />

                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                                <Wallet className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-white/70 text-sm">이번 달 예상 급여</p>
                                <p className="text-3xl font-bold">₩{estimatedTotal.toLocaleString()}</p>
                            </div>
                        </div>
                        {bonus > 0 && (
                            <div className="flex items-center gap-1 px-3 py-1.5 bg-yellow-400/20 rounded-full">
                                <Gift className="w-4 h-4 text-yellow-300" />
                                <span className="text-sm font-medium text-yellow-300">+보너스</span>
                            </div>
                        )}
                    </div>

                    {/* Payment Info */}
                    <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/20">
                        <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-white/60" />
                            <span className="text-sm text-white/80">
                                지급 예정일: {paymentDate.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}
                            </span>
                        </div>
                        <div className="px-2 py-1 bg-white/20 rounded-lg text-xs font-medium">
                            D-{daysUntilPayment}
                        </div>
                    </div>
                </div>
            </div>

            {/* Salary Breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6">
                <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="w-full flex items-center justify-between"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                            <Calculator className="w-5 h-5 text-slate-600" />
                        </div>
                        <span className="font-bold text-slate-800">급여 상세 내역</span>
                    </div>
                    <ChevronRight className={`w-5 h-5 text-slate-400 transition-transform ${showDetails ? 'rotate-90' : ''}`} />
                </button>

                {showDetails && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                        <div className="flex items-center justify-between py-2">
                            <div className="flex items-center gap-2 text-slate-600">
                                <div className="w-2 h-2 rounded-full bg-blue-400" />
                                <span>기본급</span>
                            </div>
                            <span className="font-semibold text-slate-800">₩{baseSalary.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between py-2">
                            <div className="flex items-center gap-2 text-slate-600">
                                <div className="w-2 h-2 rounded-full bg-green-400" />
                                <span>성과급 ({totalHours}시간 × ₩{hourlyRate.toLocaleString()})</span>
                            </div>
                            <span className="font-semibold text-green-600">+₩{performancePay.toLocaleString()}</span>
                        </div>
                        {bonus > 0 && (
                            <div className="flex items-center justify-between py-2">
                                <div className="flex items-center gap-2 text-slate-600">
                                    <div className="w-2 h-2 rounded-full bg-yellow-400" />
                                    <span>이달의 보너스</span>
                                    <Sparkles className="w-4 h-4 text-yellow-500" />
                                </div>
                                <span className="font-semibold text-yellow-600">+₩{bonus.toLocaleString()}</span>
                            </div>
                        )}
                        <div className="flex items-center justify-between py-3 mt-2 border-t border-slate-100">
                            <span className="font-bold text-slate-800">총 예상 급여</span>
                            <span className="text-xl font-bold" style={{ color: primaryColor }}>₩{estimatedTotal.toLocaleString()}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">근무시간</p>
                            <p className="text-xl font-bold text-slate-800">{totalHours}시간</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-green-100 flex items-center justify-center">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">완료 작업</p>
                            <p className="text-xl font-bold text-slate-800">{myCompletedTasks.length}건</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-purple-100 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">시급</p>
                            <p className="text-xl font-bold text-slate-800">₩{hourlyRate.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">근무일</p>
                            <p className="text-xl font-bold text-slate-800">{workDays}일</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Work History */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Receipt className="w-5 h-5" style={{ color: primaryColor }} />
                        <h3 className="font-bold text-slate-800">이번 달 작업 내역</h3>
                    </div>
                    <span className="text-sm text-slate-400">{myCompletedTasks.length}건</span>
                </div>

                {myCompletedTasks.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <Briefcase className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="font-medium text-slate-600">완료된 작업이 없습니다</p>
                        <p className="text-sm text-slate-400 mt-1">작업을 완료하면 급여에 반영됩니다</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {myCompletedTasks.map((task, index) => {
                            const start = new Date(task.schedule?.start);
                            const end = new Date(task.schedule?.end);
                            const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
                            const earned = hours * hourlyRate;

                            return (
                                <div
                                    key={task.id}
                                    className={`p-4 flex items-center justify-between hover:bg-slate-50 transition-colors ${index === 0 ? 'bg-green-50/30' : ''}`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${task.type === 'Care' ? 'bg-blue-100' : 'bg-orange-100'
                                            }`}>
                                            {task.type === 'Care' ? (
                                                <span className="text-lg">🐕</span>
                                            ) : (
                                                <span className="text-lg">🔧</span>
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-800">{task.title}</p>
                                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                                <span>{start.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}</span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {hours}시간
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-lg" style={{ color: primaryColor }}>
                                            +₩{earned.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-slate-400">성과급</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </WorkerLayout>
    );
}
