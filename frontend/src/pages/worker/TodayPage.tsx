import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    MapPin, Clock, Phone, User, ChevronRight, Navigation, CheckCircle,
    AlertCircle, Calendar, Briefcase, Sun
} from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';

// Task Card Component
const TaskCard = ({ ticket, primaryColor, workerId }: { ticket: any; primaryColor: string; workerId: string }) => {
    const startTime = new Date(ticket.schedule?.start);
    const endTime = new Date(ticket.schedule?.end);
    const isCompleted = ticket.status === 'Completed';
    const isInProgress = ticket.status === 'InProgress';

    return (
        <Link
            to={`/worker/task/${ticket.id}`}
            className={`block bg-white rounded-2xl border shadow-sm p-5 transition-all hover:shadow-md ${isCompleted ? 'border-green-200 bg-green-50/30' :
                    isInProgress ? 'border-blue-200' : 'border-slate-200'
                }`}
        >
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isCompleted ? 'bg-green-100' : isInProgress ? 'bg-blue-100' : 'bg-slate-100'
                        }`}>
                        {isCompleted ? <CheckCircle className="w-5 h-5 text-green-600" /> :
                            isInProgress ? <Briefcase className="w-5 h-5 text-blue-600" /> :
                                <Clock className="w-5 h-5 text-slate-500" />}
                    </div>
                    <div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ticket.type === 'Care' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                            }`}>
                            {ticket.type === 'Care' ? '케어' : '수리'}
                        </span>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm font-bold" style={{ color: primaryColor }}>
                        {startTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-xs text-slate-400">
                        ~{endTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>
            </div>

            <h3 className="font-bold text-slate-800 mb-2">{ticket.title}</h3>

            <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-slate-400" />
                    <span>{ticket.customer?.name || '고객'}</span>
                </div>
                <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{ticket.customer?.address || '주소 없음'}</span>
                </div>
                {ticket.customer?.phone && (
                    <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span>{ticket.customer.phone}</span>
                    </div>
                )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${isCompleted ? 'bg-green-100 text-green-700' :
                        isInProgress ? 'bg-blue-100 text-blue-700' :
                            'bg-slate-100 text-slate-600'
                    }`}>
                    {isCompleted ? '✓ 완료' : isInProgress ? '진행중' : '예정'}
                </span>
                <div className="flex items-center gap-1 text-slate-400">
                    <span className="text-xs">상세보기</span>
                    <ChevronRight className="w-4 h-4" />
                </div>
            </div>
        </Link>
    );
};

export default function TodayPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const { tickets, workers, fetchTickets, fetchWorkers, isLoading } = useAppStore();

    useEffect(() => {
        fetchTickets();
        fetchWorkers();
    }, []);

    // Find current worker
    const currentWorker = workers.find(w => w.email === user?.email) || workers[0];
    const workerId = currentWorker?.id || '';

    // Filter today's tasks for this worker
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const myTodayTasks = tickets.filter(t => {
        const taskDate = t.schedule?.start?.split('T')[0];
        return t.assignedWorkerId === workerId && taskDate === todayStr;
    }).sort((a, b) => new Date(a.schedule?.start).getTime() - new Date(b.schedule?.start).getTime());

    const completedCount = myTodayTasks.filter(t => t.status === 'Completed').length;
    const pendingCount = myTodayTasks.filter(t => t.status !== 'Completed').length;

    // Get greeting based on time
    const hour = today.getHours();
    const greeting = hour < 12 ? '좋은 아침이에요' : hour < 18 ? '좋은 오후에요' : '좋은 저녁이에요';

    if (isLoading) {
        return (
            <WorkerLayout title="오늘의 일정" subtitle={todayStr}>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                </div>
            </WorkerLayout>
        );
    }

    return (
        <WorkerLayout title="오늘의 일정" subtitle={today.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' })}>
            {/* Welcome Banner */}
            <div className="rounded-2xl p-5 mb-6 text-white" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
                <div className="flex items-center gap-3 mb-3">
                    <Sun className="w-6 h-6" />
                    <span className="font-medium">{greeting}, {user?.name || '직원'}님!</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/20 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold">{myTodayTasks.length}</p>
                        <p className="text-xs text-white/80">오늘 전체</p>
                    </div>
                    <div className="bg-white/20 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold">{completedCount}</p>
                        <p className="text-xs text-white/80">완료</p>
                    </div>
                </div>
            </div>

            {/* Progress Bar */}
            {myTodayTasks.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-slate-600">오늘 진행률</span>
                        <span className="text-sm font-bold" style={{ color: primaryColor }}>
                            {myTodayTasks.length > 0 ? Math.round((completedCount / myTodayTasks.length) * 100) : 0}%
                        </span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full rounded-full transition-all"
                            style={{
                                width: `${myTodayTasks.length > 0 ? (completedCount / myTodayTasks.length) * 100 : 0}%`,
                                backgroundColor: primaryColor
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Tasks List */}
            <div className="space-y-4">
                <h2 className="font-bold text-slate-800 flex items-center gap-2">
                    <Calendar className="w-5 h-5" style={{ color: primaryColor }} />
                    작업 목록
                </h2>

                {myTodayTasks.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                        <Calendar className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                        <p className="font-medium text-slate-600">오늘 예정된 작업이 없습니다</p>
                        <p className="text-sm text-slate-400 mt-1">편안한 하루 보내세요! 🎉</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {myTodayTasks.map(ticket => (
                            <TaskCard
                                key={ticket.id}
                                ticket={ticket}
                                primaryColor={primaryColor}
                                workerId={workerId}
                            />
                        ))}
                    </div>
                )}
            </div>
        </WorkerLayout>
    );
}
