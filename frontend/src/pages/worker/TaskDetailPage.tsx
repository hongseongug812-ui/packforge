import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    MapPin, Clock, Phone, User, ArrowLeft, Navigation, CheckCircle,
    Camera, FileText, Play, AlertCircle, ExternalLink
} from 'lucide-react';
import WorkerLayout from '../../components/layout/WorkerLayout';
import { useAppStore } from '../../store/useAppStore';
import { useBrandStore } from '../../store/useBrandStore';

export default function TaskDetailPage() {
    const { taskId } = useParams<{ taskId: string }>();
    const navigate = useNavigate();
    const { primaryColor } = useBrandStore();
    const { tickets, updateTicket, fetchTickets, isLoading } = useAppStore();

    const [showCompleteModal, setShowCompleteModal] = useState(false);
    const [resultNote, setResultNote] = useState('');
    const [resultStatus, setResultStatus] = useState<'success' | 'partial' | 'failed'>('success');

    useEffect(() => { fetchTickets(); }, []);

    const ticket = tickets.find(t => t.id === taskId);

    if (isLoading || !ticket) {
        return (
            <WorkerLayout title="작업 상세" subtitle="">
                <div className="flex items-center justify-center h-64">
                    {isLoading ? (
                        <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                    ) : (
                        <div className="text-center">
                            <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500">작업을 찾을 수 없습니다</p>
                        </div>
                    )}
                </div>
            </WorkerLayout>
        );
    }

    const startTime = new Date(ticket.schedule?.start);
    const endTime = new Date(ticket.schedule?.end);
    const isCompleted = ticket.status === 'Completed';
    const isInProgress = ticket.status === 'InProgress';

    const handleStartTask = () => {
        updateTicket(ticket.id, { status: 'InProgress' });
    };

    const handleCompleteTask = () => {
        updateTicket(ticket.id, {
            status: 'Completed',
            result: {
                checkInTime: new Date().toISOString(),
                formData: {},
                signature: null,
                note: resultNote,
                status: resultStatus,
                completedAt: new Date().toISOString(),
            }
        });
        setShowCompleteModal(false);
        navigate('/worker');
    };

    const openMap = () => {
        const address = encodeURIComponent(ticket.customer?.address || '');
        window.open(`https://map.kakao.com/link/search/${address}`, '_blank');
    };

    const callCustomer = () => {
        window.location.href = `tel:${ticket.customer?.phone}`;
    };

    return (
        <WorkerLayout title="작업 상세" subtitle={ticket.title}>
            {/* Back Button */}
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 mb-4 hover:text-slate-700">
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm">뒤로</span>
            </button>

            {/* Status Banner */}
            <div className={`rounded-2xl p-4 mb-6 ${isCompleted ? 'bg-green-100' : isInProgress ? 'bg-blue-100' : 'bg-slate-100'
                }`}>
                <div className="flex items-center gap-3">
                    {isCompleted ? <CheckCircle className="w-6 h-6 text-green-600" /> :
                        isInProgress ? <Play className="w-6 h-6 text-blue-600" /> :
                            <Clock className="w-6 h-6 text-slate-500" />}
                    <div>
                        <p className={`font-bold ${isCompleted ? 'text-green-800' : isInProgress ? 'text-blue-800' : 'text-slate-700'
                            }`}>
                            {isCompleted ? '작업 완료' : isInProgress ? '작업 진행 중' : '작업 예정'}
                        </p>
                        <p className="text-sm text-slate-500">
                            {startTime.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })} {' '}
                            {startTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })} -
                            {endTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                </div>
            </div>

            {/* Task Info */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4">
                <h2 className="font-bold text-slate-800 text-lg mb-4">{ticket.title}</h2>

                <div className="space-y-4">
                    <div>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${ticket.type === 'Care' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                            }`}>
                            {ticket.type === 'Care' ? '케어 서비스' : '수리 서비스'}
                        </span>
                    </div>

                    {ticket.description && (
                        <div>
                            <p className="text-sm text-slate-500 mb-1">작업 내용</p>
                            <p className="text-slate-700">{ticket.description}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Customer Info */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <User className="w-5 h-5" style={{ color: primaryColor }} />
                    고객 정보
                </h3>

                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-600">
                            <User className="w-4 h-4 text-slate-400" />
                            <span>{ticket.customer?.name || '고객'}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-600">
                            <MapPin className="w-4 h-4 text-slate-400" />
                            <span className="text-sm">{ticket.customer?.address || '주소 없음'}</span>
                        </div>
                        <button onClick={openMap} className="p-2 rounded-lg hover:bg-slate-100 transition-colors" style={{ color: primaryColor }}>
                            <Navigation className="w-5 h-5" />
                        </button>
                    </div>

                    {ticket.customer?.phone && (
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-slate-600">
                                <Phone className="w-4 h-4 text-slate-400" />
                                <span>{ticket.customer.phone}</span>
                            </div>
                            <button onClick={callCustomer} className="p-2 rounded-lg hover:bg-slate-100 transition-colors" style={{ color: primaryColor }}>
                                <Phone className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Buttons */}
            {!isCompleted && (
                <div className="space-y-3">
                    {!isInProgress ? (
                        <button
                            onClick={handleStartTask}
                            className="w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 shadow-lg"
                            style={{ backgroundColor: primaryColor }}
                        >
                            <Play className="w-5 h-5" />
                            작업 시작
                        </button>
                    ) : (
                        <button
                            onClick={() => setShowCompleteModal(true)}
                            className="w-full py-4 bg-green-500 rounded-2xl font-bold text-white flex items-center justify-center gap-2 shadow-lg hover:bg-green-600 transition-colors"
                        >
                            <CheckCircle className="w-5 h-5" />
                            작업 완료 보고
                        </button>
                    )}
                </div>
            )}

            {/* Completed Result */}
            {isCompleted && ticket.result && (
                <div className="bg-green-50 rounded-2xl border border-green-200 p-5">
                    <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5" />
                        완료 보고서
                    </h3>
                    <p className="text-green-700">{ticket.result.note || '작업이 정상적으로 완료되었습니다.'}</p>
                    {ticket.result.completedAt && (
                        <p className="text-sm text-green-600 mt-2">
                            완료 시간: {new Date(ticket.result.completedAt).toLocaleString('ko-KR')}
                        </p>
                    )}
                </div>
            )}

            {/* Complete Modal */}
            {showCompleteModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end justify-center z-50">
                    <div className="bg-white rounded-t-3xl w-full max-w-lg p-6 animate-slide-up">
                        <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-6" />

                        <h3 className="font-bold text-xl text-slate-800 mb-6">작업 완료 보고</h3>

                        {/* Result Status */}
                        <div className="mb-4">
                            <p className="text-sm font-medium text-slate-600 mb-2">작업 결과</p>
                            <div className="grid grid-cols-3 gap-2">
                                {[
                                    { value: 'success', label: '완료', color: 'green' },
                                    { value: 'partial', label: '부분 완료', color: 'yellow' },
                                    { value: 'failed', label: '미완료', color: 'red' },
                                ].map(option => (
                                    <button
                                        key={option.value}
                                        onClick={() => setResultStatus(option.value as any)}
                                        className={`py-3 rounded-xl font-medium text-sm transition-all ${resultStatus === option.value
                                            ? `bg-${option.color}-100 text-${option.color}-700 ring-2 ring-${option.color}-500`
                                            : 'bg-slate-100 text-slate-600'
                                            }`}
                                        style={resultStatus === option.value ? { backgroundColor: option.color === 'green' ? '#dcfce7' : option.color === 'yellow' ? '#fef9c3' : '#fee2e2' } : {}}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Note */}
                        <div className="mb-6">
                            <p className="text-sm font-medium text-slate-600 mb-2">작업 메모 (선택)</p>
                            <textarea
                                value={resultNote}
                                onChange={e => setResultNote(e.target.value)}
                                placeholder="작업 내용이나 특이사항을 입력하세요..."
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl resize-none h-24 focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3">
                            <button onClick={() => setShowCompleteModal(false)} className="flex-1 py-3 border border-slate-200 rounded-xl font-medium text-slate-600">
                                취소
                            </button>
                            <button onClick={handleCompleteTask} className="flex-1 py-3 bg-green-500 text-white rounded-xl font-bold">
                                완료 보고
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </WorkerLayout>
    );
}
