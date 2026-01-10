import { useState } from 'react';
import {
    Calendar, Clock, Plus, CheckCircle, XCircle, AlertCircle, X,
    Palmtree, Heart, Gift, Coffee, Sun, Briefcase, Trash2, Send,
    CalendarDays, Timer, Sparkles
} from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useBrandStore } from '../../store/useBrandStore';
import { useAuthStore } from '../../store/useAuthStore';

interface LeaveRequest {
    id: string;
    type: 'annual' | 'sick' | 'personal' | 'half';
    startDate: string;
    endDate: string;
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: string;
}

const typeConfig: Record<string, { label: string; color: string; bg: string; icon: typeof Palmtree; emoji: string }> = {
    annual: { label: '연차', color: 'text-blue-600', bg: 'bg-blue-100', icon: Palmtree, emoji: '🏖️' },
    sick: { label: '병가', color: 'text-red-600', bg: 'bg-red-100', icon: Heart, emoji: '🏥' },
    personal: { label: '경조사', color: 'text-purple-600', bg: 'bg-purple-100', icon: Gift, emoji: '🎁' },
    half: { label: '반차', color: 'text-orange-600', bg: 'bg-orange-100', icon: Coffee, emoji: '☕' },
};

const statusConfig: Record<string, { label: string; bg: string; text: string; icon: typeof CheckCircle; gradient: string }> = {
    pending: { label: '승인 대기', bg: 'bg-yellow-100', text: 'text-yellow-700', icon: Timer, gradient: 'from-yellow-400 to-amber-400' },
    approved: { label: '승인됨', bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle, gradient: 'from-green-400 to-emerald-400' },
    rejected: { label: '반려됨', bg: 'bg-red-100', text: 'text-red-700', icon: XCircle, gradient: 'from-red-400 to-rose-400' },
};

const mockRequests: LeaveRequest[] = [
    { id: '1', type: 'annual', startDate: '2026-01-28', endDate: '2026-01-30', reason: '설날 연휴 가족 방문', status: 'approved', createdAt: '2026-01-05' },
    { id: '2', type: 'half', startDate: '2026-01-15', endDate: '2026-01-15', reason: '병원 진료', status: 'pending', createdAt: '2026-01-10' },
    { id: '3', type: 'sick', startDate: '2026-01-03', endDate: '2026-01-03', reason: '감기 몸살', status: 'approved', createdAt: '2026-01-02' },
];

export default function LeaveRequestPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const [requests, setRequests] = useState(mockRequests);
    const [showModal, setShowModal] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        type: 'annual' as LeaveRequest['type'],
        startDate: '',
        endDate: '',
        reason: '',
    });

    const totalAnnualLeave = 15;
    const usedLeave = requests.filter(r => r.type === 'annual' && r.status === 'approved').length * 1;
    const remainingLeave = totalAnnualLeave - usedLeave;
    const pendingCount = requests.filter(r => r.status === 'pending').length;
    const approvedCount = requests.filter(r => r.status === 'approved').length;

    const handleSubmit = () => {
        if (!formData.startDate || !formData.endDate || !formData.reason) return;

        const newRequest: LeaveRequest = {
            id: Date.now().toString(),
            ...formData,
            status: 'pending',
            createdAt: new Date().toISOString().split('T')[0],
        };
        setRequests([newRequest, ...requests]);
        setShowModal(false);
        setFormData({ type: 'annual', startDate: '', endDate: '', reason: '' });
    };

    const handleDelete = (id: string) => {
        setRequests(requests.filter(r => r.id !== id));
        setDeleteConfirm(null);
    };

    const calculateDays = (start: string, end: string) => {
        const s = new Date(start);
        const e = new Date(end);
        return Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    };

    return (
        <WorkerLayout title="휴가 신청" subtitle="휴가 및 휴식 관리">
            {/* Leave Balance Card */}
            <div
                className="rounded-3xl p-6 mb-6 text-white relative overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd)` }}
            >
                <div className="absolute -right-6 -top-6 w-28 h-28 bg-white/10 rounded-full" />
                <div className="absolute right-10 bottom-2 text-6xl opacity-20">🏖️</div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                            <Palmtree className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-white/70 text-sm">남은 연차</p>
                            <p className="text-3xl font-bold">{remainingLeave}일</p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                        <div className="flex justify-between text-sm text-white/70 mb-2">
                            <span>사용: {usedLeave}일</span>
                            <span>전체: {totalAnnualLeave}일</span>
                        </div>
                        <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-white rounded-full transition-all"
                                style={{ width: `${((totalAnnualLeave - usedLeave) / totalAnnualLeave) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="flex gap-4">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/15 rounded-lg">
                            <Timer className="w-4 h-4" />
                            <span className="text-sm">대기 {pendingCount}건</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/15 rounded-lg">
                            <CheckCircle className="w-4 h-4" />
                            <span className="text-sm">승인 {approvedCount}건</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* New Request Button */}
            <button
                onClick={() => setShowModal(true)}
                className="w-full py-5 mb-6 rounded-2xl font-bold text-white text-lg flex items-center justify-center gap-3 shadow-xl transition-all hover:scale-[1.02] hover:shadow-2xl"
                style={{
                    background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
                    boxShadow: `0 10px 40px ${primaryColor}30`
                }}
            >
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Plus className="w-6 h-6" />
                </div>
                새 휴가 신청
            </button>

            {/* Request List */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                        <CalendarDays className="w-5 h-5" style={{ color: primaryColor }} />
                        신청 내역
                    </h3>
                    <span className="text-sm text-slate-400">{requests.length}건</span>
                </div>

                {requests.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                        <div className="w-20 h-20 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <Calendar className="w-10 h-10 text-slate-300" />
                        </div>
                        <p className="font-medium text-slate-600">신청 내역이 없습니다</p>
                        <p className="text-sm text-slate-400 mt-1">새 휴가를 신청해보세요</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {requests.map(request => {
                            const type = typeConfig[request.type];
                            const status = statusConfig[request.status];
                            const StatusIcon = status.icon;
                            const days = calculateDays(request.startDate, request.endDate);

                            return (
                                <div
                                    key={request.id}
                                    className={`bg-white rounded-2xl border-2 p-5 transition-all hover:shadow-md ${request.status === 'pending' ? 'border-yellow-200' :
                                            request.status === 'approved' ? 'border-green-200' :
                                                'border-red-200'
                                        }`}
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-12 h-12 rounded-xl ${type.bg} flex items-center justify-center`}>
                                                <span className="text-2xl">{type.emoji}</span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${type.bg} ${type.color}`}>
                                                        {type.label}
                                                    </span>
                                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${status.bg} ${status.text}`}>
                                                        <StatusIcon className="w-3 h-3" />
                                                        {status.label}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-400 mt-1">신청일: {request.createdAt}</p>
                                            </div>
                                        </div>
                                        {request.status === 'pending' && (
                                            <button
                                                onClick={() => setDeleteConfirm(request.id)}
                                                className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-3 mb-2">
                                        <Calendar className="w-4 h-4 text-slate-400" />
                                        <p className="font-semibold text-slate-800">
                                            {new Date(request.startDate).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}
                                            {request.startDate !== request.endDate && (
                                                <> ~ {new Date(request.endDate).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}</>
                                            )}
                                            <span className="text-sm font-medium text-slate-400 ml-2">({days}일)</span>
                                        </p>
                                    </div>

                                    <p className="text-sm text-slate-500 bg-slate-50 px-3 py-2 rounded-lg">{request.reason}</p>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Delete Confirmation */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
                        <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <Trash2 className="w-8 h-8 text-red-500" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 text-center mb-2">휴가 신청 취소</h3>
                        <p className="text-slate-500 text-center mb-6">이 휴가 신청을 취소하시겠습니까?</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600"
                            >
                                아니오
                            </button>
                            <button
                                onClick={() => handleDelete(deleteConfirm)}
                                className="flex-1 py-3 bg-red-500 rounded-xl font-bold text-white"
                            >
                                취소하기
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Request Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-hidden shadow-2xl">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${primaryColor}15` }}>
                                    <Palmtree className="w-5 h-5" style={{ color: primaryColor }} />
                                </div>
                                <h3 className="font-bold text-xl text-slate-800">휴가 신청</h3>
                            </div>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-xl">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        <div className="p-6 space-y-5 overflow-y-auto max-h-[60vh]">
                            {/* Type Selection */}
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-3 block">휴가 유형</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {Object.entries(typeConfig).map(([key, value]) => (
                                        <button
                                            key={key}
                                            onClick={() => setFormData({ ...formData, type: key as LeaveRequest['type'] })}
                                            className={`py-3 rounded-xl text-sm font-medium transition-all flex flex-col items-center gap-1 ${formData.type === key
                                                    ? 'text-white shadow-lg scale-105'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                            style={formData.type === key ? { backgroundColor: primaryColor } : {}}
                                        >
                                            <span className="text-lg">{value.emoji}</span>
                                            <span>{value.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-2 block">시작일</label>
                                    <input
                                        type="date"
                                        value={formData.startDate}
                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-2 block">종료일</label>
                                    <input
                                        type="date"
                                        value={formData.endDate}
                                        onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            {formData.startDate && formData.endDate && (
                                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl text-blue-600">
                                    <Sparkles className="w-4 h-4" />
                                    <span className="text-sm font-medium">
                                        총 {calculateDays(formData.startDate, formData.endDate)}일 휴가
                                    </span>
                                </div>
                            )}

                            {/* Reason */}
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-2 block">사유</label>
                                <textarea
                                    value={formData.reason}
                                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                    placeholder="휴가 사유를 입력하세요"
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl resize-none h-28 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-100 flex gap-3">
                            <button
                                onClick={() => setShowModal(false)}
                                className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={!formData.startDate || !formData.endDate || !formData.reason}
                                className="flex-1 py-3 rounded-xl font-bold text-white disabled:opacity-50 flex items-center justify-center gap-2"
                                style={{ backgroundColor: primaryColor }}
                            >
                                <Send className="w-4 h-4" />
                                신청하기
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </WorkerLayout>
    );
}
