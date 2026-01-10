import { useState, useEffect } from 'react';
import { Clock, Play, Square, Calendar, MapPin, CheckCircle, History } from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useAuthStore } from '../../store/useAuthStore';
import { useBrandStore } from '../../store/useBrandStore';

interface TimeRecord {
    id: string;
    date: string;
    checkIn: string | null;
    checkOut: string | null;
    duration: number; // minutes
}

// Mock time records
const mockRecords: TimeRecord[] = [
    { id: '1', date: '2026-01-09', checkIn: '08:55', checkOut: '18:10', duration: 555 },
    { id: '2', date: '2026-01-08', checkIn: '09:02', checkOut: '18:30', duration: 568 },
    { id: '3', date: '2026-01-07', checkIn: '08:45', checkOut: '17:55', duration: 550 },
    { id: '4', date: '2026-01-06', checkIn: '09:10', checkOut: '18:00', duration: 530 },
];

export default function TimesheetPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [checkInTime, setCheckInTime] = useState<string | null>(null);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [records] = useState<TimeRecord[]>(mockRecords);

    // Update current time every second
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const handleCheckIn = () => {
        setIsCheckedIn(true);
        setCheckInTime(currentTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }));
    };

    const handleCheckOut = () => {
        setIsCheckedIn(false);
        setCheckInTime(null);
        // Would save to backend
    };

    const formatDuration = (minutes: number) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h}시간 ${m}분`;
    };

    // Calculate this week's hours
    const weeklyHours = records.reduce((sum, r) => sum + r.duration, 0);

    return (
        <WorkerLayout title="출퇴근" subtitle="근무시간 관리">
            {/* Current Time Display */}
            <div className="text-center mb-6">
                <p className="text-5xl font-bold text-slate-800 tabular-nums">
                    {currentTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
                <p className="text-slate-500 mt-2">
                    {currentTime.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
                </p>
            </div>

            {/* Check In/Out Button */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
                {!isCheckedIn ? (
                    <button
                        onClick={handleCheckIn}
                        className="w-full py-5 rounded-2xl font-bold text-white text-lg flex items-center justify-center gap-3 shadow-lg transition-all hover:scale-[1.02]"
                        style={{ backgroundColor: primaryColor }}
                    >
                        <Play className="w-6 h-6" />
                        출근하기
                    </button>
                ) : (
                    <div>
                        <div className="text-center mb-4">
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                근무 중
                            </div>
                            <p className="text-slate-500 mt-2">출근 시간: {checkInTime}</p>
                        </div>
                        <button
                            onClick={handleCheckOut}
                            className="w-full py-5 bg-orange-500 hover:bg-orange-600 rounded-2xl font-bold text-white text-lg flex items-center justify-center gap-3 shadow-lg transition-all"
                        >
                            <Square className="w-6 h-6" />
                            퇴근하기
                        </button>
                    </div>
                )}
            </div>

            {/* Weekly Summary */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">이번 주 근무</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{formatDuration(weeklyHours)}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm">근무일</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-800">{records.length}일</p>
                </div>
            </div>

            {/* Recent Records */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                    <History className="w-5 h-5" style={{ color: primaryColor }} />
                    <h3 className="font-bold text-slate-800">최근 출퇴근 기록</h3>
                </div>
                <div className="divide-y divide-slate-100">
                    {records.map(record => (
                        <div key={record.id} className="p-4 flex items-center justify-between">
                            <div>
                                <p className="font-medium text-slate-800">
                                    {new Date(record.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric', weekday: 'short' })}
                                </p>
                                <p className="text-sm text-slate-500">
                                    {record.checkIn} ~ {record.checkOut}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="font-bold" style={{ color: primaryColor }}>{formatDuration(record.duration)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </WorkerLayout>
    );
}
