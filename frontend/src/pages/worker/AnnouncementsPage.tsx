import { useState } from 'react';
import { Bell, Pin, Calendar, ChevronRight, X, AlertCircle, Info, CheckCircle } from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useBrandStore } from '../../store/useBrandStore';

interface Announcement {
    id: string;
    title: string;
    content: string;
    type: 'info' | 'important' | 'urgent';
    date: string;
    pinned: boolean;
    read: boolean;
}

const mockAnnouncements: Announcement[] = [
    { id: '1', title: '📅 1월 급여 지급 안내', content: '1월 급여는 1월 25일(금)에 지급될 예정입니다. 급여명세서는 급여 페이지에서 확인하실 수 있습니다.', type: 'info', date: '2026-01-10', pinned: true, read: false },
    { id: '2', title: '⚠️ 설날 연휴 근무 안내', content: '설날 연휴(1/28~1/30) 기간 중 긴급 출동이 필요한 경우 담당 매니저에게 연락해 주세요. 연휴 수당은 150%가 적용됩니다.', type: 'urgent', date: '2026-01-09', pinned: true, read: false },
    { id: '3', title: '✅ 신규 장비 사용법 교육', content: '새로 도입된 진단 장비 사용법 교육이 1월 15일(수) 오전 10시에 진행됩니다. 모든 기술진은 필수 참석해 주세요.', type: 'important', date: '2026-01-08', pinned: false, read: true },
    { id: '4', title: '🎉 우수 직원 표창', content: '12월 우수 직원으로 김철수, 이영희님이 선정되었습니다. 축하드립니다!', type: 'info', date: '2026-01-05', pinned: false, read: true },
];

const typeStyles = {
    info: { bg: 'bg-blue-100', text: 'text-blue-700', icon: Info },
    important: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: AlertCircle },
    urgent: { bg: 'bg-red-100', text: 'text-red-700', icon: AlertCircle },
};

export default function AnnouncementsPage() {
    const { primaryColor } = useBrandStore();
    const [announcements, setAnnouncements] = useState(mockAnnouncements);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

    const unreadCount = announcements.filter(a => !a.read).length;
    const pinnedAnnouncements = announcements.filter(a => a.pinned);
    const regularAnnouncements = announcements.filter(a => !a.pinned);

    const openAnnouncement = (announcement: Announcement) => {
        setSelectedAnnouncement(announcement);
        setAnnouncements(prev => prev.map(a => a.id === announcement.id ? { ...a, read: true } : a));
    };

    const AnnouncementCard = ({ announcement }: { announcement: Announcement }) => {
        const style = typeStyles[announcement.type];
        const Icon = style.icon;

        return (
            <button
                onClick={() => openAnnouncement(announcement)}
                className={`w-full text-left bg-white rounded-xl border p-4 transition-all hover:shadow-md ${!announcement.read ? 'border-blue-200 bg-blue-50/30' : 'border-slate-200'
                    }`}
            >
                <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${style.bg}`}>
                        <Icon className={`w-5 h-5 ${style.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            {announcement.pinned && <Pin className="w-3 h-3 text-orange-500" />}
                            {!announcement.read && <span className="w-2 h-2 bg-blue-500 rounded-full" />}
                            <p className="font-semibold text-slate-800 truncate">{announcement.title}</p>
                        </div>
                        <p className="text-sm text-slate-500 line-clamp-2">{announcement.content}</p>
                        <p className="text-xs text-slate-400 mt-2">
                            {new Date(announcement.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                        </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 flex-shrink-0" />
                </div>
            </button>
        );
    };

    return (
        <WorkerLayout title="공지사항" subtitle="회사 소식을 확인하세요">
            {/* Unread Count */}
            {unreadCount > 0 && (
                <div className="flex items-center gap-2 mb-4 px-4 py-2 bg-blue-50 rounded-xl text-blue-700 text-sm">
                    <Bell className="w-4 h-4" />
                    <span>읽지 않은 공지 {unreadCount}개</span>
                </div>
            )}

            {/* Pinned */}
            {pinnedAnnouncements.length > 0 && (
                <div className="mb-6">
                    <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                        <Pin className="w-4 h-4 text-orange-500" />
                        고정 공지
                    </h3>
                    <div className="space-y-3">
                        {pinnedAnnouncements.map(a => <AnnouncementCard key={a.id} announcement={a} />)}
                    </div>
                </div>
            )}

            {/* Regular */}
            <div>
                <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                    <Calendar className="w-4 h-4" style={{ color: primaryColor }} />
                    최근 공지
                </h3>
                <div className="space-y-3">
                    {regularAnnouncements.map(a => <AnnouncementCard key={a.id} announcement={a} />)}
                </div>
            </div>

            {/* Detail Modal */}
            {selectedAnnouncement && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-bold text-slate-800">공지사항</h3>
                            <button onClick={() => setSelectedAnnouncement(null)} className="p-2 hover:bg-slate-100 rounded-lg">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            <div className="flex items-center gap-2 mb-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeStyles[selectedAnnouncement.type].bg} ${typeStyles[selectedAnnouncement.type].text}`}>
                                    {selectedAnnouncement.type === 'urgent' ? '긴급' : selectedAnnouncement.type === 'important' ? '중요' : '안내'}
                                </span>
                                <span className="text-sm text-slate-400">
                                    {new Date(selectedAnnouncement.date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
                                </span>
                            </div>
                            <h2 className="text-xl font-bold text-slate-800 mb-4">{selectedAnnouncement.title}</h2>
                            <p className="text-slate-600 whitespace-pre-wrap leading-relaxed">{selectedAnnouncement.content}</p>
                        </div>
                        <div className="p-4 border-t border-slate-100">
                            <button
                                onClick={() => setSelectedAnnouncement(null)}
                                className="w-full py-3 rounded-xl font-medium text-white"
                                style={{ backgroundColor: primaryColor }}
                            >
                                확인
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </WorkerLayout>
    );
}
