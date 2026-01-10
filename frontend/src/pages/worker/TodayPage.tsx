import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    MapPin, Clock, Phone, User, ChevronRight, Navigation, CheckCircle,
    AlertCircle, Calendar, Briefcase, Sun, Moon, Sunrise, Coffee,
    Play, Pause, Timer, Target, TrendingUp, Sparkles, Filter
} from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';

// Enhanced Task Card Component with timeline style
const TaskCard = ({ ticket, primaryColor, index, isNow }: { ticket: any; primaryColor: string; index: number; isNow: boolean }) => {
    const startTime = new Date(ticket.schedule?.start);
    const endTime = new Date(ticket.schedule?.end);
    const isCompleted = ticket.status === 'Completed';
    const isInProgress = ticket.status === 'InProgress';
    const duration = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));

    return (
        <div className="relative flex gap-4">
            {/* Timeline Line */}
            <div className="flex flex-col items-center">
                <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all ${isCompleted ? 'bg-gradient-to-br from-green-400 to-emerald-500' :
                            isInProgress || isNow ? 'bg-gradient-to-br from-blue-400 to-blue-600 animate-pulse' :
                                'bg-white border-2 border-slate-200'
                        }`}
                >
                    {isCompleted ? (
                        <CheckCircle className="w-6 h-6 text-white" />
                    ) : isInProgress || isNow ? (
                        <Play className="w-5 h-5 text-white" />
                    ) : (
                        <span className="text-sm font-bold text-slate-400">{index + 1}</span>
                    )}
                </div>
                <div className={`w-0.5 flex-1 my-2 ${isCompleted ? 'bg-green-300' : 'bg-slate-200'}`} />
            </div>

            {/* Card Content */}
            <Link
                to={`/app/task/${ticket.id}`}
                className={`flex-1 mb-4 group transition-all ${isNow ? 'transform scale-[1.02]' : ''
                    }`}
            >
                <div
                    className={`bg-white rounded-2xl border-2 p-5 transition-all hover:shadow-xl ${isCompleted ? 'border-green-200 bg-green-50/30' :
                            isInProgress || isNow ? 'border-blue-300 shadow-lg shadow-blue-100' :
                                'border-slate-200 hover:border-slate-300'
                        }`}
                >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2 flex-wrap">
                            {(isInProgress || isNow) && !isCompleted && (
                                <span className="px-2 py-0.5 bg-blue-500 text-white text-xs font-bold rounded-full animate-pulse">
                                    NOW
                                </span>
                            )}
                            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${ticket.type === 'Care' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                                }`}>
                                {ticket.type === 'Care' ? '🐕 케어' : '🔧 수리'}
                            </span>
                            {ticket.priority === 'high' && (
                                <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-medium rounded-full">
                                    긴급
                                </span>
                            )}
                        </div>
                        <div className="text-right">
                            <p className="text-lg font-bold" style={{ color: isCompleted ? '#22c55e' : primaryColor }}>
                                {startTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                            <div className="flex items-center gap-1 text-xs text-slate-400">
                                <Timer className="w-3 h-3" />
                                {duration}분
                            </div>
                        </div>
                    </div>

                    {/* Title */}
                    <h3 className={`font-bold text-lg mb-3 group-hover:text-blue-600 transition-colors ${isCompleted ? 'text-green-700 line-through opacity-70' : 'text-slate-800'
                        }`}>
                        {ticket.title}
                    </h3>

                    {/* Info Grid */}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className={`flex items-center gap-2 p-2 rounded-lg ${isCompleted ? 'bg-green-50' : 'bg-slate-50'}`}>
                            <User className={`w-4 h-4 ${isCompleted ? 'text-green-400' : 'text-slate-400'}`} />
                            <span className="truncate text-slate-600">{ticket.customer?.name || '고객'}</span>
                        </div>
                        <div className={`flex items-center gap-2 p-2 rounded-lg ${isCompleted ? 'bg-green-50' : 'bg-slate-50'}`}>
                            <Phone className={`w-4 h-4 ${isCompleted ? 'text-green-400' : 'text-slate-400'}`} />
                            <span className="truncate text-slate-600">{ticket.customer?.phone || '-'}</span>
                        </div>
                    </div>

                    {/* Address with Navigation */}
                    <div className={`mt-2 flex items-center gap-2 p-2 rounded-lg ${isCompleted ? 'bg-green-50' : 'bg-slate-50'}`}>
                        <MapPin className={`w-4 h-4 flex-shrink-0 ${isCompleted ? 'text-green-400' : 'text-slate-400'}`} />
                        <span className="text-sm text-slate-600 truncate flex-1">{ticket.customer?.address || '주소 없음'}</span>
                        {!isCompleted && (
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    window.open(`https://map.kakao.com/link/search/${encodeURIComponent(ticket.customer?.address || '')}`);
                                }}
                                className="p-1.5 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                            >
                                <Navigation className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1 ${isCompleted ? 'bg-green-100 text-green-700' :
                                isInProgress ? 'bg-blue-100 text-blue-700' :
                                    'bg-slate-100 text-slate-600'
                            }`}>
                            {isCompleted ? <CheckCircle className="w-3 h-3" /> :
                                isInProgress ? <Play className="w-3 h-3" /> :
                                    <Clock className="w-3 h-3" />}
                            {isCompleted ? '완료됨' : isInProgress ? '진행중' : '예정됨'}
                        </span>
                        <div className="flex items-center gap-1 text-slate-400 group-hover:text-blue-500 transition-colors">
                            <span className="text-xs font-medium">상세보기</span>
                            <ChevronRight className="w-4 h-4" />
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    );
};

export default function TodayPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const { tickets, workers, fetchTickets, fetchWorkers, isLoading } = useAppStore();
    const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        fetchTickets();
        fetchWorkers();

        // Update time every minute
        const interval = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(interval);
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

    const filteredTasks = myTodayTasks.filter(t => {
        if (filter === 'pending') return t.status !== 'Completed';
        if (filter === 'completed') return t.status === 'Completed';
        return true;
    });

    const completedCount = myTodayTasks.filter(t => t.status === 'Completed').length;
    const inProgressCount = myTodayTasks.filter(t => t.status === 'InProgress').length;
    const pendingCount = myTodayTasks.filter(t => t.status !== 'Completed' && t.status !== 'InProgress').length;
    const progress = myTodayTasks.length > 0 ? Math.round((completedCount / myTodayTasks.length) * 100) : 0;

    // Find current/next task
    const currentTask = myTodayTasks.find(t => {
        const start = new Date(t.schedule?.start);
        const end = new Date(t.schedule?.end);
        return currentTime >= start && currentTime <= end && t.status !== 'Completed';
    });

    // Get greeting based on time
    const hour = today.getHours();
    const getTimeIcon = () => {
        if (hour < 6) return <Moon className="w-6 h-6" />;
        if (hour < 12) return <Sunrise className="w-6 h-6" />;
        if (hour < 18) return <Sun className="w-6 h-6" />;
        return <Moon className="w-6 h-6" />;
    };

    const greeting = hour < 6 ? '편안한 밤이에요' :
        hour < 12 ? '좋은 아침이에요' :
            hour < 14 ? '점심 맛있게 드세요' :
                hour < 18 ? '좋은 오후에요' :
                    hour < 22 ? '좋은 저녁이에요' : '오늘도 수고했어요';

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
            <div
                className="rounded-3xl p-6 mb-6 text-white relative overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd)` }}
            >
                {/* Decorative circles */}
                <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full" />
                <div className="absolute -right-5 -bottom-10 w-32 h-32 bg-white/5 rounded-full" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                            {getTimeIcon()}
                        </div>
                        <div>
                            <p className="text-white/80 text-sm">{greeting}</p>
                            <p className="font-bold text-xl">{user?.name || '직원'}님!</p>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-4 gap-3">
                        <div className="bg-white/15 backdrop-blur rounded-xl p-3 text-center">
                            <p className="text-3xl font-bold">{myTodayTasks.length}</p>
                            <p className="text-xs text-white/70">전체</p>
                        </div>
                        <div className="bg-white/15 backdrop-blur rounded-xl p-3 text-center">
                            <p className="text-3xl font-bold">{pendingCount}</p>
                            <p className="text-xs text-white/70">대기</p>
                        </div>
                        <div className="bg-white/15 backdrop-blur rounded-xl p-3 text-center">
                            <p className="text-3xl font-bold">{inProgressCount}</p>
                            <p className="text-xs text-white/70">진행</p>
                        </div>
                        <div className="bg-white/15 backdrop-blur rounded-xl p-3 text-center">
                            <p className="text-3xl font-bold">{completedCount}</p>
                            <p className="text-xs text-white/70">완료</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Progress Section */}
            {myTodayTasks.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${primaryColor}15` }}>
                                <Target className="w-5 h-5" style={{ color: primaryColor }} />
                            </div>
                            <div>
                                <p className="font-bold text-slate-800">오늘의 목표</p>
                                <p className="text-sm text-slate-500">{completedCount}/{myTodayTasks.length} 작업 완료</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-3xl font-bold" style={{ color: primaryColor }}>{progress}%</span>
                            {progress === 100 && <Sparkles className="w-5 h-5 text-yellow-500" />}
                        </div>
                    </div>
                    <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full rounded-full transition-all duration-500 relative"
                            style={{
                                width: `${progress}%`,
                                background: progress === 100
                                    ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                                    : `linear-gradient(90deg, ${primaryColor}, ${primaryColor}cc)`
                            }}
                        >
                            {progress > 0 && (
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full animate-pulse" />
                            )}
                        </div>
                    </div>
                    {progress === 100 && (
                        <p className="text-center text-green-600 font-medium mt-3 flex items-center justify-center gap-2">
                            <CheckCircle className="w-4 h-4" /> 오늘 모든 작업을 완료했어요!
                        </p>
                    )}
                </div>
            )}

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
                {[
                    { key: 'all', label: '전체', count: myTodayTasks.length },
                    { key: 'pending', label: '진행 예정', count: pendingCount + inProgressCount },
                    { key: 'completed', label: '완료', count: completedCount },
                ].map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setFilter(tab.key as any)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === tab.key
                                ? 'text-white shadow-lg'
                                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                            }`}
                        style={filter === tab.key ? { backgroundColor: primaryColor } : {}}
                    >
                        {tab.label}
                        <span className={`px-1.5 py-0.5 rounded-full text-xs ${filter === tab.key ? 'bg-white/20' : 'bg-slate-100'
                            }`}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Tasks Timeline */}
            <div className="mb-6">
                <h2 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5" style={{ color: primaryColor }} />
                    {filter === 'all' ? '타임라인' : filter === 'pending' ? '진행 예정' : '완료된 작업'}
                </h2>

                {filteredTasks.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                        <div className="w-20 h-20 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                            {filter === 'completed' ? (
                                <AlertCircle className="w-10 h-10 text-slate-300" />
                            ) : (
                                <Coffee className="w-10 h-10 text-slate-300" />
                            )}
                        </div>
                        <p className="font-semibold text-slate-600 text-lg">
                            {filter === 'completed' ? '아직 완료된 작업이 없어요' : '오늘 예정된 작업이 없어요'}
                        </p>
                        <p className="text-sm text-slate-400 mt-2">
                            {filter === 'completed' ? '작업을 완료하면 여기에 표시됩니다' : '편안한 하루 보내세요! ☕'}
                        </p>
                    </div>
                ) : (
                    <div>
                        {filteredTasks.map((ticket, index) => (
                            <TaskCard
                                key={ticket.id}
                                ticket={ticket}
                                primaryColor={primaryColor}
                                index={index}
                                isNow={currentTask?.id === ticket.id}
                            />
                        ))}
                    </div>
                )}
            </div>
        </WorkerLayout>
    );
}
