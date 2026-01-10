import { useState, useEffect } from 'react';
import {
    Clock, Play, Square, Calendar, MapPin, CheckCircle, History,
    Timer, Coffee, TrendingUp, Briefcase, Sun, Moon, Zap, Award
} from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';

interface TimeRecord {
    id: string;
    date: string;
    checkIn: string | null;
    checkOut: string | null;
    duration: number; // minutes
    status: 'normal' | 'late' | 'early' | 'overtime';
}

// Mock time records
const mockRecords: TimeRecord[] = [
    { id: '1', date: '2026-01-10', checkIn: '08:55', checkOut: '18:10', duration: 555, status: 'normal' },
    { id: '2', date: '2026-01-09', checkIn: '09:12', checkOut: '18:30', duration: 558, status: 'late' },
    { id: '3', date: '2026-01-08', checkIn: '08:45', checkOut: '19:45', duration: 660, status: 'overtime' },
    { id: '4', date: '2026-01-07', checkIn: '08:50', checkOut: '17:55', duration: 545, status: 'normal' },
    { id: '5', date: '2026-01-06', checkIn: '09:05', checkOut: '18:00', duration: 535, status: 'late' },
];

export default function TimesheetPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [checkInTime, setCheckInTime] = useState<string | null>(null);
    const [checkInTimestamp, setCheckInTimestamp] = useState<Date | null>(null);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [records] = useState<TimeRecord[]>(mockRecords);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);

    // Update current time every second
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
            if (checkInTimestamp) {
                setElapsedSeconds(Math.floor((new Date().getTime() - checkInTimestamp.getTime()) / 1000));
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [checkInTimestamp]);

    const handleCheckIn = () => {
        const now = new Date();
        setIsCheckedIn(true);
        setCheckInTime(now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }));
        setCheckInTimestamp(now);
        setElapsedSeconds(0);
    };

    const handleCheckOut = () => {
        setIsCheckedIn(false);
        setCheckInTime(null);
        setCheckInTimestamp(null);
        setElapsedSeconds(0);
        // Would save to backend
    };

    const formatDuration = (minutes: number) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h}시간 ${m}분`;
    };

    const formatElapsed = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    // Calculate stats
    const weeklyHours = records.reduce((sum, r) => sum + r.duration, 0);
    const avgDuration = records.length > 0 ? Math.round(weeklyHours / records.length) : 0;
    const onTimeCount = records.filter(r => r.status === 'normal').length;
    const onTimeRate = records.length > 0 ? Math.round((onTimeCount / records.length) * 100) : 0;

    // Status colors
    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'late': return { bg: 'bg-orange-100', text: 'text-orange-600', label: '지각' };
            case 'early': return { bg: 'bg-blue-100', text: 'text-blue-600', label: '조기퇴근' };
            case 'overtime': return { bg: 'bg-purple-100', text: 'text-purple-600', label: '야근' };
            default: return { bg: 'bg-green-100', text: 'text-green-600', label: '정상' };
        }
    };

    const hour = currentTime.getHours();
    const isLateForWork = hour >= 9 && !isCheckedIn;

    return (
        <WorkerLayout title="출퇴근" subtitle="근무시간 관리">
            {/* Large Clock Display */}
            <div className="text-center mb-8">
                <div
                    className="inline-block rounded-3xl px-10 py-8 shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}10, ${primaryColor}05)` }}
                >
                    <div className="flex items-center justify-center gap-4 mb-2">
                        {hour >= 6 && hour < 18 ? (
                            <Sun className="w-8 h-8 text-amber-500" />
                        ) : (
                            <Moon className="w-8 h-8 text-indigo-400" />
                        )}
                        <p className="text-6xl font-bold text-slate-800 tabular-nums tracking-tight">
                            {currentTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </p>
                    </div>
                    <p className="text-slate-500">
                        {currentTime.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
                    </p>
                </div>
            </div>

            {/* Check In/Out Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 mb-6 shadow-sm">
                {!isCheckedIn ? (
                    <div>
                        {isLateForWork && (
                            <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-xl flex items-center gap-2 text-orange-600">
                                <Zap className="w-5 h-5" />
                                <span className="text-sm font-medium">출근 시간이 지났어요! 서둘러 출근해주세요.</span>
                            </div>
                        )}
                        <button
                            onClick={handleCheckIn}
                            className="w-full py-6 rounded-2xl font-bold text-white text-xl flex items-center justify-center gap-3 shadow-xl transition-all hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98]"
                            style={{
                                background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd)`,
                                boxShadow: `0 10px 40px ${primaryColor}40`
                            }}
                        >
                            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                <Play className="w-7 h-7" />
                            </div>
                            출근하기
                        </button>
                        <p className="text-center text-sm text-slate-400 mt-3">
                            버튼을 눌러 오늘의 근무를 시작하세요
                        </p>
                    </div>
                ) : (
                    <div>
                        {/* Working Status */}
                        <div className="text-center mb-6">
                            <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-100 text-green-700 rounded-full font-medium">
                                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                                근무 중
                            </div>
                        </div>

                        {/* Work Timer */}
                        <div
                            className="rounded-2xl p-6 mb-6 text-center"
                            style={{ background: `linear-gradient(135deg, ${primaryColor}15, ${primaryColor}05)` }}
                        >
                            <p className="text-sm text-slate-500 mb-2">근무 시간</p>
                            <p className="text-5xl font-bold tabular-nums" style={{ color: primaryColor }}>
                                {formatElapsed(elapsedSeconds)}
                            </p>
                            <div className="mt-4 flex items-center justify-center gap-6 text-sm">
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Clock className="w-4 h-4" />
                                    출근: {checkInTime}
                                </div>
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Timer className="w-4 h-4" />
                                    예상 퇴근: 18:00
                                </div>
                            </div>
                        </div>

                        {/* Checkout Button */}
                        <button
                            onClick={handleCheckOut}
                            className="w-full py-5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 rounded-2xl font-bold text-white text-lg flex items-center justify-center gap-3 shadow-lg transition-all hover:shadow-xl"
                        >
                            <Square className="w-6 h-6" />
                            퇴근하기
                        </button>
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
                            <p className="text-sm text-slate-500">이번 주 근무</p>
                            <p className="text-xl font-bold text-slate-800">{formatDuration(weeklyHours)}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-green-100 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">평균 근무</p>
                            <p className="text-xl font-bold text-slate-800">{formatDuration(avgDuration)}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-purple-100 flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">근무일</p>
                            <p className="text-xl font-bold text-slate-800">{records.length}일</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center">
                            <Award className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">정시출근률</p>
                            <p className="text-xl font-bold text-slate-800">{onTimeRate}%</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Records */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <History className="w-5 h-5" style={{ color: primaryColor }} />
                        <h3 className="font-bold text-slate-800">최근 출퇴근 기록</h3>
                    </div>
                    <span className="text-sm text-slate-400">최근 {records.length}일</span>
                </div>
                <div className="divide-y divide-slate-100">
                    {records.map((record, index) => {
                        const statusStyle = getStatusStyle(record.status);
                        return (
                            <div
                                key={record.id}
                                className={`p-4 flex items-center justify-between hover:bg-slate-50 transition-colors ${index === 0 ? 'bg-slate-50/50' : ''}`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl ${statusStyle.bg} flex items-center justify-center`}>
                                        <Briefcase className={`w-5 h-5 ${statusStyle.text}`} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold text-slate-800">
                                                {new Date(record.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                                            </p>
                                            <span className="text-xs text-slate-400">
                                                ({new Date(record.date).toLocaleDateString('ko-KR', { weekday: 'short' })})
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                                                {statusStyle.label}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-500 flex items-center gap-2 mt-0.5">
                                            <Clock className="w-3 h-3" />
                                            {record.checkIn} → {record.checkOut}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold" style={{ color: primaryColor }}>
                                        {formatDuration(record.duration)}
                                    </p>
                                    {record.status === 'overtime' && (
                                        <p className="text-xs text-purple-500">+{formatDuration(record.duration - 540)}</p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </WorkerLayout>
    );
}
