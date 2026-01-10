import { useState } from 'react';
import { Calendar, Clock, Plus, CheckCircle, XCircle, AlertCircle, X, ChevronDown } from 'lucide-react';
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

const typeLabels: Record<string, { label: string; color: string }> = {
    annual: { label: '연차', color: 'bg-blue-100 text-blue-700' },
    sick: { label: '병가', color: 'bg-red-100 text-red-700' },
    personal: { label: '경조사', color: 'bg-purple-100 text-purple-700' },
    half: { label: '반차', color: 'bg-orange-100 text-orange-700' },
};

const statusStyles: Record<string, { label: string; bg: string; text: string; icon: typeof CheckCircle }> = {
    pending: { label: '대기중', bg: 'bg-yellow-100', text: 'text-yellow-700', icon: AlertCircle },
    approved: { label: '승인됨', bg: 'bg-green-100', text: 'text-green-700', icon: CheckCircle },
    rejected: { label: '반려됨', bg: 'bg-red-100', text: 'text-red-700', icon: XCircle },
};

const mockRequests: LeaveRequest[] = [
    { id: '1', type: 'annual', startDate: '2026-01-28', endDate: '2026-01-30', reason: '설날 연휴 가족 방문', status: 'approved', createdAt: '2026-01-05' },
    { id: '2', type: 'half', startDate: '2026-01-15', endDate: '2026-01-15', reason: '병원 진료', status: 'pending', createdAt: '2026-01-10' },
];

export default function LeaveRequestPage() {
    const { primaryColor } = useBrandStore();
    const { user } = useAuthStore();
    const [requests, setRequests] = useState(mockRequests);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        type: 'annual' as LeaveRequest['type'],
        startDate: '',
        endDate: '',
        reason: '',
    });

    const remainingLeave = 12; // Mock remaining annual leave

    const handleSubmit = () => {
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

    return (
        <WorkerLayout title="휴가 신청" subtitle="휴가 및 휴식 관리">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm">남은 연차</span>
                    </div>
                    <p className="text-3xl font-bold" style={{ color: primaryColor }}>{remainingLeave}일</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">대기중</span>
                    </div>
                    <p className="text-3xl font-bold text-yellow-600">
                        {requests.filter(r => r.status === 'pending').length}건
                    </p>
                </div>
            </div>

            {/* New Request Button */}
            <button
                onClick={() => setShowModal(true)}
                className="w-full py-4 mb-6 rounded-2xl font-bold text-white flex items-center justify-center gap-2 shadow-lg"
                style={{ backgroundColor: primaryColor }}
            >
                <Plus className="w-5 h-5" />
                새 휴가 신청
            </button>

            {/* Request List */}
            <div className="space-y-4">
                <h3 className="font-bold text-slate-700">신청 내역</h3>

                {requests.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                        <Calendar className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                        <p className="text-slate-500">신청 내역이 없습니다</p>
                    </div>
                ) : (
                    requests.map(request => {
                        const type = typeLabels[request.type];
                        const status = statusStyles[request.status];
                        const StatusIcon = status.icon;

                        return (
                            <div key={request.id} className="bg-white rounded-xl border border-slate-200 p-4">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${type.color}`}>
                                            {type.label}
                                        </span>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${status.bg} ${status.text}`}>
                                            <StatusIcon className="w-3 h-3" />
                                            {status.label}
                                        </span>
                                    </div>
                                    <span className="text-xs text-slate-400">{request.createdAt}</span>
                                </div>
                                <p className="font-medium text-slate-800 mb-1">
                                    {new Date(request.startDate).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                                    {request.startDate !== request.endDate && (
                                        <> ~ {new Date(request.endDate).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}</>
                                    )}
                                </p>
                                <p className="text-sm text-slate-500">{request.reason}</p>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Request Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end justify-center z-50">
                    <div className="bg-white rounded-t-3xl w-full max-w-lg p-6">
                        <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-xl text-slate-800">휴가 신청</h3>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Type */}
                            <div>
                                <label className="text-sm font-medium text-slate-600 mb-2 block">휴가 유형</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {Object.entries(typeLabels).map(([key, value]) => (
                                        <button
                                            key={key}
                                            onClick={() => setFormData({ ...formData, type: key as LeaveRequest['type'] })}
                                            className={`py-2 rounded-lg text-sm font-medium transition-colors ${formData.type === key ? 'text-white' : 'bg-slate-100 text-slate-600'
                                                }`}
                                            style={formData.type === key ? { backgroundColor: primaryColor } : {}}
                                        >
                                            {value.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-slate-600 mb-2 block">시작일</label>
                                    <input
                                        type="date"
                                        value={formData.startDate}
                                        onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-slate-600 mb-2 block">종료일</label>
                                    <input
                                        type="date"
                                        value={formData.endDate}
                                        onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl"
                                    />
                                </div>
                            </div>

                            {/* Reason */}
                            <div>
                                <label className="text-sm font-medium text-slate-600 mb-2 block">사유</label>
                                <textarea
                                    value={formData.reason}
                                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                    placeholder="휴가 사유를 입력하세요"
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl resize-none h-24"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setShowModal(false)} className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600">
                                취소
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={!formData.startDate || !formData.endDate || !formData.reason}
                                className="flex-1 py-3 rounded-xl font-bold text-white disabled:opacity-50"
                                style={{ backgroundColor: primaryColor }}
                            >
                                신청하기
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </WorkerLayout>
    );
}
