import { useState } from 'react';
import {
    Bell, Pin, PinOff, Plus, X,
    Search, Edit2, Trash2, Eye, Megaphone,
    Send, ChevronDown
} from 'lucide-react';
import AdminLayout from '../../components/layout/AdminLayout';
import { useBrandStore } from '../../store/useBrandStore';

interface Announcement {
    id: string;
    title: string;
    content: string;
    type: 'info' | 'important' | 'urgent' | 'celebration';
    category: 'general' | 'hr' | 'tech' | 'event';
    date: string;
    pinned: boolean;
    published: boolean;
    author: string;
    views: number;
}

const mockAnnouncements: Announcement[] = [
    { id: '1', title: '1월 급여 지급 안내', content: '1월 급여는 1월 25일(금)에 지급될 예정입니다.', type: 'info', category: 'hr', date: '2026-01-10', pinned: true, published: true, author: '인사팀', views: 156 },
    { id: '2', title: '설날 연휴 근무 안내', content: '설날 연휴(1/28~1/30) 기간 중 긴급 출동이 필요한 경우 담당 매니저에게 연락해 주세요.', type: 'urgent', category: 'hr', date: '2026-01-09', pinned: true, published: true, author: '경영지원팀', views: 342 },
    { id: '3', title: '신규 진단 장비 교육 안내', content: '새로 도입된 진단 장비 사용법 교육이 1월 15일(수) 오전 10시에 진행됩니다.', type: 'important', category: 'tech', date: '2026-01-08', pinned: false, published: true, author: '기술교육팀', views: 89 },
    { id: '4', title: '12월 우수 직원 표창', content: '12월 우수 직원으로 김철수, 이영희님이 선정되었습니다!', type: 'celebration', category: 'event', date: '2026-01-05', pinned: false, published: true, author: '인사팀', views: 234 },
];

const typeConfig = {
    info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', label: '안내', gradient: 'from-blue-500 to-cyan-500' },
    important: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', label: '중요', gradient: 'from-amber-500 to-orange-500' },
    urgent: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', label: '긴급', gradient: 'from-red-500 to-rose-500' },
    celebration: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', label: '축하', gradient: 'from-purple-500 to-pink-500' },
};

const categoryConfig = {
    general: { label: '일반', color: 'bg-slate-100 text-slate-600' },
    hr: { label: '인사', color: 'bg-green-100 text-green-700' },
    tech: { label: '기술', color: 'bg-blue-100 text-blue-700' },
    event: { label: '행사', color: 'bg-pink-100 text-pink-700' },
};

export default function AnnouncementsManagePage() {
    const { primaryColor } = useBrandStore();
    const [announcements, setAnnouncements] = useState(mockAnnouncements);
    const [showModal, setShowModal] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        type: 'info' as Announcement['type'],
        category: 'general' as Announcement['category'],
        pinned: false,
    });

    const filteredAnnouncements = announcements.filter(a =>
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.content.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const openCreateModal = () => {
        setFormData({ title: '', content: '', type: 'info', category: 'general', pinned: false });
        setEditingAnnouncement(null);
        setShowModal(true);
    };

    const openEditModal = (announcement: Announcement) => {
        setFormData({
            title: announcement.title,
            content: announcement.content,
            type: announcement.type,
            category: announcement.category,
            pinned: announcement.pinned,
        });
        setEditingAnnouncement(announcement);
        setShowModal(true);
    };

    const handleSave = () => {
        if (!formData.title.trim() || !formData.content.trim()) return;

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
                date: new Date().toISOString().split('T')[0],
                published: true,
                author: '관리자',
                views: 0,
            };
            setAnnouncements(prev => [newAnnouncement, ...prev]);
        }

        setShowModal(false);
    };

    const handleDelete = (id: string) => {
        setAnnouncements(prev => prev.filter(a => a.id !== id));
        setDeleteConfirm(null);
    };

    const togglePin = (id: string) => {
        setAnnouncements(prev => prev.map(a =>
            a.id === id ? { ...a, pinned: !a.pinned } : a
        ));
    };

    const stats = {
        total: announcements.length,
        pinned: announcements.filter(a => a.pinned).length,
        totalViews: announcements.reduce((sum, a) => sum + a.views, 0),
    };

    return (
        <AdminLayout title="공지사항 관리">

            <div className="p-6 max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                                <Megaphone className="w-5 h-5 text-white" />
                            </div>
                            공지사항 관리
                        </h1>
                        <p className="text-slate-500 mt-1">공지사항을 작성하고 관리하세요</p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 px-5 py-3 rounded-xl text-white font-medium shadow-lg hover:shadow-xl transition-all hover:scale-105"
                        style={{ backgroundColor: primaryColor }}
                    >
                        <Plus className="w-5 h-5" />
                        새 공지 작성
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                <Bell className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                                <p className="text-sm text-slate-500">전체 공지</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                                <Pin className="w-5 h-5 text-orange-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">{stats.pinned}</p>
                                <p className="text-sm text-slate-500">고정 공지</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                                <Eye className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">{stats.totalViews.toLocaleString()}</p>
                                <p className="text-sm text-slate-500">총 조회수</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="relative mb-6">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="공지사항 검색..."
                        className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Announcements Table */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left py-4 px-6 text-sm font-semibold text-slate-600">공지사항</th>
                                <th className="text-center py-4 px-4 text-sm font-semibold text-slate-600 w-24">유형</th>
                                <th className="text-center py-4 px-4 text-sm font-semibold text-slate-600 w-24">카테고리</th>
                                <th className="text-center py-4 px-4 text-sm font-semibold text-slate-600 w-24">조회수</th>
                                <th className="text-center py-4 px-4 text-sm font-semibold text-slate-600 w-24">날짜</th>
                                <th className="text-center py-4 px-4 text-sm font-semibold text-slate-600 w-32">관리</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAnnouncements.map((announcement, index) => {
                                const config = typeConfig[announcement.type];
                                const catConfig = categoryConfig[announcement.category];

                                return (
                                    <tr key={announcement.id} className={`border-b border-slate-100 hover:bg-slate-50 ${index === filteredAnnouncements.length - 1 ? 'border-b-0' : ''}`}>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                {announcement.pinned && (
                                                    <Pin className="w-4 h-4 text-orange-500 flex-shrink-0" />
                                                )}
                                                <div>
                                                    <p className="font-medium text-slate-800">{announcement.title}</p>
                                                    <p className="text-sm text-slate-500 truncate max-w-md">{announcement.content}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
                                                {config.label}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${catConfig.color}`}>
                                                {catConfig.label}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-center text-sm text-slate-600">
                                            {announcement.views}
                                        </td>
                                        <td className="py-4 px-4 text-center text-sm text-slate-500">
                                            {new Date(announcement.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center justify-center gap-1">
                                                <button
                                                    onClick={() => togglePin(announcement.id)}
                                                    className={`p-2 rounded-lg transition-colors ${announcement.pinned ? 'bg-orange-100 text-orange-600' : 'hover:bg-slate-100 text-slate-400'}`}
                                                    title={announcement.pinned ? '고정 해제' : '고정'}
                                                >
                                                    {announcement.pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                                                </button>
                                                <button
                                                    onClick={() => openEditModal(announcement)}
                                                    className="p-2 rounded-lg hover:bg-blue-100 text-slate-400 hover:text-blue-600 transition-colors"
                                                    title="수정"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteConfirm(announcement.id)}
                                                    className="p-2 rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-600 transition-colors"
                                                    title="삭제"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    {filteredAnnouncements.length === 0 && (
                        <div className="text-center py-12 text-slate-400">
                            <Megaphone className="w-12 h-12 mx-auto mb-3 opacity-30" />
                            <p>공지사항이 없습니다</p>
                        </div>
                    )}
                </div>

                {/* Create/Edit Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
                            {/* Header */}
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                                <h2 className="text-xl font-bold text-slate-800">
                                    {editingAnnouncement ? '공지 수정' : '새 공지 작성'}
                                </h2>
                                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                                    <X className="w-5 h-5 text-slate-500" />
                                </button>
                            </div>

                            {/* Form */}
                            <div className="p-6 space-y-5 overflow-y-auto max-h-[60vh]">
                                {/* Title */}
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

                                {/* Type & Category */}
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

                                {/* Content */}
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

                                {/* Pin Option */}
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

                            {/* Actions */}
                            <div className="p-6 border-t border-slate-100 flex gap-3">
                                <button
                                    onClick={() => setShowModal(false)}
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
            </div>
        </AdminLayout>
    );
}
