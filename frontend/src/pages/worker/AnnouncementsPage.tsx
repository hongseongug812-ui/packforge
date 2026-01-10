import { useState, useEffect } from 'react';
import {
    Bell, Pin, Calendar, ChevronRight, X, AlertCircle, Info,
    Search, Filter, BookmarkPlus, Bookmark, Eye, Clock, Megaphone,
    Sparkles, CheckCheck, ChevronDown, Plus, Edit2, Trash2, Send, PinOff
} from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useBrandStore } from '../../store/useBrandStore';
import { useAuthStore } from '../../store/useAuthStore';
import { chatService } from '../../services/chatService';

interface Announcement {
    id: string;
    title: string;
    content: string;
    type: 'info' | 'important' | 'urgent' | 'celebration';
    category: 'general' | 'hr' | 'tech' | 'event';
    date: string;
    pinned: boolean;
    read: boolean;
    bookmarked: boolean;
    author: string;
    views: number;
}

const mockAnnouncements: Announcement[] = [
    { id: '1', title: '1월 급여 지급 안내', content: '1월 급여는 1월 25일(금)에 지급될 예정입니다. 급여명세서는 급여 페이지에서 확인하실 수 있습니다.\n\n문의사항은 인사팀으로 연락 바랍니다.', type: 'info', category: 'hr', date: '2026-01-10', pinned: true, read: false, bookmarked: false, author: '인사팀', views: 156 },
    { id: '2', title: '설날 연휴 근무 안내', content: '설날 연휴(1/28~1/30) 기간 중 긴급 출동이 필요한 경우 담당 매니저에게 연락해 주세요.\n\n• 연휴 수당: 150% 적용\n• 긴급연락처: 010-1234-5678\n• 대체휴무 신청 가능', type: 'urgent', category: 'hr', date: '2026-01-09', pinned: true, read: false, bookmarked: true, author: '경영지원팀', views: 342 },
    { id: '3', title: '신규 진단 장비 교육 안내', content: '새로 도입된 진단 장비 사용법 교육이 1월 15일(수) 오전 10시에 진행됩니다.\n\n장소: 본사 3층 교육장\n대상: 전 기술진 (필수)\n준비물: 노트북', type: 'important', category: 'tech', date: '2026-01-08', pinned: false, read: true, bookmarked: false, author: '기술교육팀', views: 89 },
    { id: '4', title: '🎉 12월 우수 직원 표창', content: '12월 우수 직원으로 김철수, 이영희님이 선정되었습니다!\n\n축하드리며, 시상식은 1월 10일 오후 2시에 진행됩니다.', type: 'celebration', category: 'event', date: '2026-01-05', pinned: false, read: true, bookmarked: false, author: '인사팀', views: 234 },
    { id: '5', title: '보안 교육 필수 이수 안내', content: '연간 보안 교육을 1월 20일까지 필수로 이수해 주세요.\n\n미이수 시 시스템 접근이 제한될 수 있습니다.', type: 'important', category: 'general', date: '2026-01-04', pinned: false, read: true, bookmarked: false, author: '보안팀', views: 178 },
    { id: '6', title: '신년 회식 일정 안내', content: '2026년 신년 회식이 1월 17일(금) 저녁 6시에 진행됩니다.\n\n장소: 강남역 근처 (추후 공지)\n참석 여부를 채팅으로 알려주세요!', type: 'info', category: 'event', date: '2026-01-03', pinned: false, read: true, bookmarked: true, author: '총무팀', views: 267 },
];

const typeConfig = {
    info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: Info, label: '안내', gradient: 'from-blue-500 to-cyan-500' },
    important: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: AlertCircle, label: '중요', gradient: 'from-amber-500 to-orange-500' },
    urgent: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', icon: AlertCircle, label: '긴급', gradient: 'from-red-500 to-rose-500' },
    celebration: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', icon: Sparkles, label: '축하', gradient: 'from-purple-500 to-pink-500' },
};

const categoryConfig = {
    general: { label: '일반', color: 'bg-slate-100 text-slate-600' },
    hr: { label: '인사', color: 'bg-green-100 text-green-700' },
    tech: { label: '기술', color: 'bg-blue-100 text-blue-700' },
    event: { label: '행사', color: 'bg-pink-100 text-pink-700' },
};

export default function AnnouncementsPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const isAdmin = user?.role === 'admin' || user?.role === 'owner';

    const [announcements, setAnnouncements] = useState(mockAnnouncements);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [selectedType, setSelectedType] = useState<string>('all');
    const [showFilters, setShowFilters] = useState(false);
    const [showWriteModal, setShowWriteModal] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        type: 'info' as Announcement['type'],
        category: 'general' as Announcement['category'],
        pinned: false,
    });
    const [urgentNotification, setUrgentNotification] = useState<{
        show: boolean;
        title: string;
        content: string;
        type: string;
        author: string;
    } | null>(null);

    // Listen for urgent announcements from other users
    useEffect(() => {
        const socket = chatService.getSocket();
        if (!socket) return;

        const handleUrgentAnnouncement = (data: any) => {
            // Don't show notification if we created it
            if (data.author === user?.name) return;

            setUrgentNotification({
                show: true,
                title: data.title,
                content: data.content,
                type: data.type,
                author: data.author
            });

            // Auto-hide after 8 seconds
            setTimeout(() => setUrgentNotification(null), 8000);

            // Also add to announcements list
            const newAnn: Announcement = {
                id: data.id,
                title: data.title,
                content: data.content,
                type: data.type,
                category: 'general',
                date: data.date || new Date().toISOString().split('T')[0],
                pinned: data.type === 'urgent',
                read: false,
                bookmarked: false,
                author: data.author,
                views: 0
            };
            setAnnouncements(prev => [newAnn, ...prev]);
        };

        socket.on('urgent_announcement', handleUrgentAnnouncement);

        return () => {
            socket.off('urgent_announcement', handleUrgentAnnouncement);
        };
    }, [user?.name]);

    const unreadCount = announcements.filter(a => !a.read).length;

    // Filter announcements
    const filteredAnnouncements = announcements.filter(a => {
        const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            a.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || a.category === selectedCategory;
        const matchesType = selectedType === 'all' || a.type === selectedType;
        return matchesSearch && matchesCategory && matchesType;
    });

    const pinnedAnnouncements = filteredAnnouncements.filter(a => a.pinned);
    const regularAnnouncements = filteredAnnouncements.filter(a => !a.pinned);

    const openAnnouncement = (announcement: Announcement) => {
        setSelectedAnnouncement(announcement);
        setAnnouncements(prev => prev.map(a =>
            a.id === announcement.id ? { ...a, read: true, views: a.views + 1 } : a
        ));
    };

    const toggleBookmark = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setAnnouncements(prev => prev.map(a =>
            a.id === id ? { ...a, bookmarked: !a.bookmarked } : a
        ));
    };

    const markAllAsRead = () => {
        setAnnouncements(prev => prev.map(a => ({ ...a, read: true })));
    };

    // Admin functions
    const openCreateModal = () => {
        setFormData({ title: '', content: '', type: 'info', category: 'general', pinned: false });
        setEditingAnnouncement(null);
        setShowWriteModal(true);
    };

    const openEditModal = (e: React.MouseEvent, announcement: Announcement) => {
        e.stopPropagation();
        setFormData({
            title: announcement.title,
            content: announcement.content,
            type: announcement.type,
            category: announcement.category,
            pinned: announcement.pinned,
        });
        setEditingAnnouncement(announcement);
        setShowWriteModal(true);
    };

    const handleSave = () => {
        if (!formData.title.trim() || !formData.content.trim()) return;

        const dateStr = new Date().toISOString().split('T')[0];
        const authorName = user?.name || '관리자';

        if (editingAnnouncement) {
            setAnnouncements(prev => prev.map(a =>
                a.id === editingAnnouncement.id
                    ? { ...a, ...formData }
                    : a
            ));
        } else {
            const newAnnouncement: Announcement = {
                id: `ann_${Date.now()}`,
                ...formData,
                date: dateStr,
                read: true,
                bookmarked: false,
                author: authorName,
                views: 0,
            };
            setAnnouncements(prev => [newAnnouncement, ...prev]);

            // Send urgent/important notification to all users
            if (formData.type === 'urgent' || formData.type === 'important') {
                const socket = chatService.getSocket();
                if (socket) {
                    socket.emit('urgent_announcement', {
                        title: formData.title,
                        content: formData.content,
                        type: formData.type,
                        author: authorName,
                        date: dateStr
                    });
                }
            }
        }

        setShowWriteModal(false);
    };


    const handleDelete = (id: string) => {
        setAnnouncements(prev => prev.filter(a => a.id !== id));
        setDeleteConfirm(null);
    };

    const togglePin = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setAnnouncements(prev => prev.map(a =>
            a.id === id ? { ...a, pinned: !a.pinned } : a
        ));
    };

    const AnnouncementCard = ({ announcement, featured = false }: { announcement: Announcement; featured?: boolean }) => {
        const config = typeConfig[announcement.type];
        const Icon = config.icon;
        const catConfig = categoryConfig[announcement.category];

        if (featured) {
            return (
                <button
                    onClick={() => openAnnouncement(announcement)}
                    className="w-full text-left group"
                >
                    <div className={`relative overflow-hidden rounded-2xl border-2 ${config.border} ${config.bg} p-5 transition-all hover:shadow-lg hover:scale-[1.01]`}>
                        {/* Gradient accent */}
                        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${config.gradient}`} />

                        <div className="flex items-start gap-4">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-lg`}>
                                <Icon className="w-6 h-6 text-white" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${config.text} ${config.bg} border ${config.border}`}>
                                        {config.label}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${catConfig.color}`}>
                                        {catConfig.label}
                                    </span>
                                    {!announcement.read && (
                                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-500 text-white animate-pulse">
                                            NEW
                                        </span>
                                    )}
                                </div>
                                <h3 className="font-bold text-slate-800 text-lg mb-2 group-hover:text-slate-600 transition-colors">
                                    {announcement.title}
                                </h3>
                                <p className="text-sm text-slate-600 line-clamp-2 mb-3">{announcement.content}</p>
                                <div className="flex items-center gap-4 text-xs text-slate-400">
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {new Date(announcement.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Eye className="w-3 h-3" />
                                        {announcement.views}
                                    </span>
                                    <span>{announcement.author}</span>
                                </div>
                            </div>

                            <button
                                onClick={(e) => toggleBookmark(e, announcement.id)}
                                className="p-2 rounded-lg hover:bg-white/50 transition-colors"
                            >
                                {announcement.bookmarked ? (
                                    <Bookmark className="w-5 h-5 text-amber-500 fill-amber-500" />
                                ) : (
                                    <BookmarkPlus className="w-5 h-5 text-slate-400" />
                                )}
                            </button>
                        </div>
                    </div>
                </button>
            );
        }

        return (
            <button
                onClick={() => openAnnouncement(announcement)}
                className={`w-full text-left bg-white rounded-xl border p-4 transition-all hover:shadow-md hover:border-slate-300 group ${!announcement.read ? 'border-l-4' : 'border'
                    }`}
                style={!announcement.read ? { borderLeftColor: primaryColor } : {}}
            >
                <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${config.bg}`}>
                        <Icon className={`w-5 h-5 ${config.text}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${catConfig.color}`}>
                                {catConfig.label}
                            </span>
                            {!announcement.read && <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />}
                        </div>
                        <p className="font-semibold text-slate-800 truncate group-hover:text-slate-600 transition-colors">
                            {announcement.title}
                        </p>
                        <p className="text-sm text-slate-500 line-clamp-1 mt-0.5">{announcement.content}</p>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
                            <span>{new Date(announcement.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}</span>
                            <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{announcement.views}</span>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <button
                            onClick={(e) => toggleBookmark(e, announcement.id)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            {announcement.bookmarked ? (
                                <Bookmark className="w-4 h-4 text-amber-500 fill-amber-500" />
                            ) : (
                                <BookmarkPlus className="w-4 h-4 text-slate-300 group-hover:text-slate-400" />
                            )}
                        </button>
                        <ChevronRight className="w-4 h-4 text-slate-300" />
                    </div>
                </div>
            </button>
        );
    };

    return (
        <WorkerLayout title="공지사항" subtitle="회사 소식과 중요 안내">
            {/* Urgent Notification Toast */}
            {urgentNotification && (
                <div className={`fixed top-4 right-4 z-50 max-w-md w-full animate-in slide-in-from-top-2 shadow-2xl rounded-2xl overflow-hidden ${urgentNotification.type === 'urgent' ? 'bg-gradient-to-r from-red-500 to-rose-500' : 'bg-gradient-to-r from-amber-500 to-orange-500'}`}>
                    <div className="p-4 text-white">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                                <Bell className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs font-bold">
                                        {urgentNotification.type === 'urgent' ? '🚨 긴급' : '⚠️ 중요'}
                                    </span>
                                </div>
                                <h4 className="font-bold text-lg truncate">{urgentNotification.title}</h4>
                                <p className="text-white/80 text-sm line-clamp-2">{urgentNotification.content}</p>
                                <p className="text-white/60 text-xs mt-2">{urgentNotification.author}</p>
                            </div>
                            <button
                                onClick={() => setUrgentNotification(null)}
                                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header Stats */}

            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl shadow-lg shadow-blue-500/20">
                            <Bell className="w-4 h-4" />
                            <span className="font-bold">{unreadCount}개</span>
                            <span className="text-blue-100 text-sm">읽지 않음</span>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                        <button
                            onClick={markAllAsRead}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            <CheckCheck className="w-4 h-4" />
                            모두 읽음
                        </button>
                    )}
                    {isAdmin && (
                        <button
                            onClick={openCreateModal}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white font-medium shadow-lg hover:shadow-xl transition-all"
                            style={{ backgroundColor: primaryColor }}
                        >
                            <Plus className="w-4 h-4" />
                            공지 작성
                        </button>
                    )}
                </div>
            </div>

            {/* Search and Filters */}
            <div className="mb-6 space-y-3">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="공지사항 검색..."
                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-colors ${showFilters ? 'bg-slate-100 text-slate-700' : 'text-slate-400 hover:bg-slate-100'}`}
                    >
                        <Filter className="w-4 h-4" />
                    </button>
                </div>

                {/* Filter Options */}
                {showFilters && (
                    <div className="bg-slate-50 rounded-xl p-4 space-y-3 animate-in slide-in-from-top-2">
                        <div>
                            <p className="text-xs font-medium text-slate-500 mb-2">카테고리</p>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => setSelectedCategory('all')}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selectedCategory === 'all' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                                >
                                    전체
                                </button>
                                {Object.entries(categoryConfig).map(([key, val]) => (
                                    <button
                                        key={key}
                                        onClick={() => setSelectedCategory(key)}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selectedCategory === key ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                                    >
                                        {val.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-500 mb-2">유형</p>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => setSelectedType('all')}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selectedType === 'all' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                                >
                                    전체
                                </button>
                                {Object.entries(typeConfig).map(([key, val]) => (
                                    <button
                                        key={key}
                                        onClick={() => setSelectedType(key)}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selectedType === key ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                                    >
                                        {val.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Pinned Announcements */}
            {pinnedAnnouncements.length > 0 && (
                <div className="mb-8">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                            <Pin className="w-4 h-4 text-white" />
                        </div>
                        고정 공지
                        <span className="text-sm font-normal text-slate-400">({pinnedAnnouncements.length})</span>
                    </h3>
                    <div className="space-y-4">
                        {pinnedAnnouncements.map(a => <AnnouncementCard key={a.id} announcement={a} featured />)}
                    </div>
                </div>
            )}

            {/* Regular Announcements */}
            <div>
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${primaryColor}20` }}>
                        <Megaphone className="w-4 h-4" style={{ color: primaryColor }} />
                    </div>
                    최근 공지
                    <span className="text-sm font-normal text-slate-400">({regularAnnouncements.length})</span>
                </h3>
                {regularAnnouncements.length > 0 ? (
                    <div className="space-y-3">
                        {regularAnnouncements.map(a => <AnnouncementCard key={a.id} announcement={a} />)}
                    </div>
                ) : (
                    <div className="text-center py-12 text-slate-400">
                        <Megaphone className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p>검색 결과가 없습니다</p>
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {selectedAnnouncement && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-hidden shadow-2xl">
                        {/* Header with gradient */}
                        <div className={`relative p-6 bg-gradient-to-r ${typeConfig[selectedAnnouncement.type].gradient}`}>
                            <button
                                onClick={() => setSelectedAnnouncement(null)}
                                className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-white" />
                            </button>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="px-2 py-1 bg-white/20 rounded-full text-xs font-bold text-white">
                                    {typeConfig[selectedAnnouncement.type].label}
                                </span>
                                <span className="px-2 py-1 bg-white/20 rounded-full text-xs font-medium text-white">
                                    {categoryConfig[selectedAnnouncement.category].label}
                                </span>
                            </div>
                            <h2 className="text-xl font-bold text-white">{selectedAnnouncement.title}</h2>
                        </div>

                        {/* Meta info */}
                        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-4 text-sm text-slate-500">
                            <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(selectedAnnouncement.date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </span>
                            <span className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                조회 {selectedAnnouncement.views}
                            </span>
                            <span>{selectedAnnouncement.author}</span>
                        </div>

                        {/* Content */}
                        <div className="p-6 overflow-y-auto max-h-[40vh]">
                            <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{selectedAnnouncement.content}</p>
                        </div>

                        {/* Actions */}
                        <div className="p-4 border-t border-slate-100 flex gap-3">
                            <button
                                onClick={(e) => {
                                    toggleBookmark(e, selectedAnnouncement.id);
                                    setSelectedAnnouncement({ ...selectedAnnouncement, bookmarked: !selectedAnnouncement.bookmarked });
                                }}
                                className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors ${selectedAnnouncement.bookmarked
                                    ? 'bg-amber-50 text-amber-600 border border-amber-200'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                {selectedAnnouncement.bookmarked ? (
                                    <><Bookmark className="w-4 h-4 fill-current" /> 북마크됨</>
                                ) : (
                                    <><BookmarkPlus className="w-4 h-4" /> 북마크</>
                                )}
                            </button>
                            <button
                                onClick={() => setSelectedAnnouncement(null)}
                                className="flex-1 py-3 rounded-xl font-bold text-white"
                                style={{ backgroundColor: primaryColor }}
                            >
                                확인
                            </button>
                        </div>

                        {/* Admin Actions in Detail Modal */}
                        {isAdmin && (
                            <div className="px-4 pb-4 flex gap-2">
                                <button
                                    onClick={(e) => {
                                        openEditModal(e, selectedAnnouncement);
                                        setSelectedAnnouncement(null);
                                    }}
                                    className="flex-1 py-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center gap-2 text-sm"
                                >
                                    <Edit2 className="w-4 h-4" /> 수정
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        togglePin(e, selectedAnnouncement.id);
                                        setSelectedAnnouncement({ ...selectedAnnouncement, pinned: !selectedAnnouncement.pinned });
                                    }}
                                    className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 text-sm ${selectedAnnouncement.pinned ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                >
                                    {selectedAnnouncement.pinned ? <><PinOff className="w-4 h-4" /> 고정 해제</> : <><Pin className="w-4 h-4" /> 고정</>}
                                </button>
                                <button
                                    onClick={() => {
                                        setDeleteConfirm(selectedAnnouncement.id);
                                        setSelectedAnnouncement(null);
                                    }}
                                    className="flex-1 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center gap-2 text-sm"
                                >
                                    <Trash2 className="w-4 h-4" /> 삭제
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Write/Edit Modal */}
            {showWriteModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-800">
                                {editingAnnouncement ? '공지 수정' : '새 공지 작성'}
                            </h2>
                            <button onClick={() => setShowWriteModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        <div className="p-6 space-y-5 overflow-y-auto max-h-[60vh]">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">제목</label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                    placeholder="공지 제목을 입력하세요"
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">유형</label>
                                    <div className="relative">
                                        <select
                                            value={formData.type}
                                            onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as Announcement['type'] }))}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
                                        >
                                            {Object.entries(typeConfig).map(([key, val]) => (
                                                <option key={key} value={key}>{val.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">카테고리</label>
                                    <div className="relative">
                                        <select
                                            value={formData.category}
                                            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as Announcement['category'] }))}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
                                        >
                                            {Object.entries(categoryConfig).map(([key, val]) => (
                                                <option key={key} value={key}>{val.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">내용</label>
                                <textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                                    placeholder="공지 내용을 입력하세요..."
                                    rows={6}
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                            </div>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.pinned}
                                    onChange={(e) => setFormData(prev => ({ ...prev, pinned: e.target.checked }))}
                                    className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                                <div>
                                    <p className="font-medium text-slate-700">상단 고정</p>
                                    <p className="text-sm text-slate-500">이 공지를 목록 상단에 고정합니다</p>
                                </div>
                            </label>
                        </div>

                        <div className="p-6 border-t border-slate-100 flex gap-3">
                            <button
                                onClick={() => setShowWriteModal(false)}
                                className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={!formData.title.trim() || !formData.content.trim()}
                                className="flex-1 py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50"
                                style={{ backgroundColor: primaryColor }}
                            >
                                <Send className="w-4 h-4" />
                                {editingAnnouncement ? '수정' : '게시'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                            <Trash2 className="w-8 h-8 text-red-500" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 text-center mb-2">공지 삭제</h3>
                        <p className="text-slate-500 text-center mb-6">이 공지사항을 삭제하시겠습니까?<br />삭제된 공지는 복구할 수 없습니다.</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50"
                            >
                                취소
                            </button>
                            <button
                                onClick={() => handleDelete(deleteConfirm)}
                                className="flex-1 py-3 bg-red-500 rounded-xl font-bold text-white hover:bg-red-600"
                            >
                                삭제
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </WorkerLayout>
    );
}

