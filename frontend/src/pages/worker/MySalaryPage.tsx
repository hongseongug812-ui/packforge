import { useEffect } from 'react';
import { DollarSign, Clock, CheckCircle, Calendar, TrendingUp, Briefcase } from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';

export default function MySalaryPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const { tickets, workers, fetchTickets, fetchWorkers, isLoading } = useAppStore();

    useEffect(() => {
        fetchTickets();
        fetchWorkers();
    }, []);

    // Find current worker
    const currentWorker = workers.find(w => w.email === user?.email) || workers[0];
    const hourlyRate = currentWorker?.hourlyRate || 15000;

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

    const estimatedSalary = totalHours * hourlyRate;

    // Stats Card
    const StatCard = ({ icon: Icon, label, value, subValue, color }: any) => (
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
            {subValue && <p className="text-xs text-slate-400 mt-1">{subValue}</p>}
        </div>
    );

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
            {/* Salary Banner */}
            <div className="rounded-2xl p-6 mb-6 text-white" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
                <div className="flex items-center gap-2 mb-2 text-white/80">
                    <DollarSign className="w-5 h-5" />
                    <span className="text-sm font-medium">이번 달 예상 급여</span>
                </div>
                <p className="text-4xl font-bold mb-1">₩{estimatedSalary.toLocaleString()}</p>
                <p className="text-sm text-white/70">시급 ₩{hourlyRate.toLocaleString()} × {totalHours}시간</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <StatCard
                    icon={Clock}
                    label="총 근무시간"
                    value={`${totalHours}시간`}
                    color="bg-blue-100 text-blue-600"
                />
                <StatCard
                    icon={CheckCircle}
                    label="완료 작업"
                    value={`${myCompletedTasks.length}건`}
                    color="bg-green-100 text-green-600"
                />
                <StatCard
                    icon={TrendingUp}
                    label="시급"
                    value={`₩${hourlyRate.toLocaleString()}`}
                    color="bg-purple-100 text-purple-600"
                />
                <StatCard
                    icon={Calendar}
                    label="근무일"
                    value={`${new Set(myCompletedTasks.map(t => t.schedule?.start.split('T')[0])).size}일`}
                    color="bg-orange-100 text-orange-600"
                />
            </div>

            {/* Work History */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                    <Briefcase className="w-5 h-5" style={{ color: primaryColor }} />
                    <h3 className="font-bold text-slate-800">이번 달 작업 내역</h3>
                </div>

                {myCompletedTasks.length === 0 ? (
                    <div className="p-8 text-center">
                        <Calendar className="w-12 h-12 text-slate-200 mx-auto mb-2" />
                        <p className="text-slate-500">완료된 작업이 없습니다</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {myCompletedTasks.map(task => {
                            const start = new Date(task.schedule?.start);
                            const end = new Date(task.schedule?.end);
                            const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
                            const earned = hours * hourlyRate;

                            return (
                                <div key={task.id} className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-slate-800 text-sm">{task.title}</p>
                                            <p className="text-xs text-slate-400">
                                                {start.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })} · {hours}시간
                                            </p>
                                        </div>
                                    </div>
                                    <p className="font-bold text-slate-700">₩{earned.toLocaleString()}</p>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </WorkerLayout>
    );
}
