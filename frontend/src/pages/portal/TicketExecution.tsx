import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DynamicFormRenderer from '../../components/form/DynamicFormRenderer';
import { formSchemas } from '../../_mock/schemas';
import type { FormSchema } from '../../_mock/schemas';
import { getFormSchemaByTicketType } from '../../data/packDefinitions';

interface Ticket {
    id: string;
    title: string;
    status: string;
    type: string;
    customer: { name: string; address: string };
    schedule: { start: string; end: string };
    assignedWorkerId?: string;
}

const API_BASE = 'http://localhost:4000';

export default function TicketExecution() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        fetch(`${API_BASE}/api/tickets/${id}`)
            .then(res => {
                if (!res.ok) throw new Error('티켓을 찾을 수 없습니다');
                return res.json();
            })
            .then(data => {
                setTicket(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [id]);

    const handleSubmit = async (formData: Record<string, unknown>) => {
        if (!ticket) return;

        setSubmitting(true);

        try {
            const res = await fetch(`${API_BASE}/api/tickets/${ticket.id}/complete`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    result: {
                        formData,
                        checkInTime: new Date().toISOString(),
                    },
                }),
            });

            if (res.ok) {
                alert('작업이 완료되었습니다!');
                navigate('/worker');
            } else {
                throw new Error('작업 완료 처리에 실패했습니다');
            }
        } catch (err) {
            setError((err as Error).message);
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-lg text-gray-600">Loading...</div>
            </div>
        );
    }

    if (error || !ticket) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                    <p className="text-red-600 text-lg mb-4">{error || '티켓을 찾을 수 없습니다'}</p>
                    <Link to="/worker" className="text-blue-600 hover:underline">← 돌아가기</Link>
                </div>
            </div>
        );
    }

    // Try to get schema from installed pack first, then fallback to legacy
    let schema: FormSchema | undefined = getFormSchemaByTicketType(ticket.type);

    // Fallback to legacy schemas for backward compatibility
    if (!schema) {
        schema = formSchemas[ticket.type as 'Care' | 'Repair'];
    }

    if (!schema) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                    <p className="text-red-600 text-lg mb-4">지원하지 않는 티켓 유형입니다: {ticket.type}</p>
                    <p className="text-gray-500 mb-4">해당 템플릿 팩을 설치해주세요.</p>
                    <Link to="/admin/marketplace" className="text-blue-600 hover:underline">마켓플레이스 →</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900">🔧 작업 수행</h1>
                    <Link to="/worker" className="text-blue-600 hover:underline">← 작업 목록</Link>
                </div>
            </header>

            <div className="max-w-7xl mx-auto p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left: Ticket Info */}
                    <div className="space-y-6">
                        {/* Ticket Details Card */}
                        <div className="bg-white rounded-xl shadow-sm border p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-900">{ticket.title}</h2>
                                <span className={`px-3 py-1 text-sm rounded-full ${ticket.type === 'Care'
                                    ? 'bg-purple-100 text-purple-700'
                                    : 'bg-orange-100 text-orange-700'
                                    }`}>
                                    {ticket.type === 'Care' ? '돌봄' : '수리'}
                                </span>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">고객명</label>
                                    <p className="text-lg font-medium text-gray-900">{ticket.customer.name}</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">주소</label>
                                    <p className="text-gray-700">{ticket.customer.address}</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">예약 시간</label>
                                    <p className="text-gray-700">
                                        {new Date(ticket.schedule.start).toLocaleString('ko-KR', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Map Placeholder */}
                        <div className="bg-white rounded-xl shadow-sm border p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">📍 위치</h3>
                            <div className="bg-gray-200 rounded-lg h-64 flex items-center justify-center">
                                <div className="text-center text-gray-500">
                                    <div className="text-4xl mb-2">🗺️</div>
                                    <p>지도 영역</p>
                                    <p className="text-sm">(Kakao/Google Maps 연동 예정)</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Dynamic Form */}
                    <div className="bg-white rounded-xl shadow-sm border p-6">
                        {submitting ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="text-center">
                                    <div className="text-4xl mb-4">⏳</div>
                                    <p className="text-gray-600">처리 중...</p>
                                </div>
                            </div>
                        ) : (
                            <DynamicFormRenderer
                                schema={schema}
                                onSubmit={handleSubmit}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
