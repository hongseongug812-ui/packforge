import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface Worker {
    id: string;
    name: string;
    color: string;
}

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

export default function AdminPage() {
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch(`${API_BASE}/api/workers`).then(r => r.json()),
            fetch(`${API_BASE}/api/tickets`).then(r => r.json()),
        ]).then(([w, t]) => {
            setWorkers(w);
            setTickets(t);
            setLoading(false);
        }).catch(err => {
            console.error('Failed to fetch data:', err);
            setLoading(false);
        });
    }, []);

    const getWorkerName = (workerId?: string) => {
        if (!workerId) return '-';
        const worker = workers.find(w => w.id === workerId);
        return worker?.name || '-';
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-lg text-gray-600">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">🏢 관리자 대시보드</h1>
                    <div className="flex gap-4">
                        <Link to="/admin/schedule" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                            📅 스케줄 관리
                        </Link>
                        <Link to="/admin/hr/employees" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                            👥 직원 관리
                        </Link>
                        <Link to="/admin/finance/settlement" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                            💰 정산/급여
                        </Link>
                        <Link to="/" className="text-blue-600 hover:underline flex items-center">← 홈으로</Link>
                    </div>
                </div>

                {/* Workers */}
                <section className="mb-12">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">👷 직원 목록</h2>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {workers.map((worker) => (
                            <div key={worker.id} className="bg-white rounded-lg shadow p-4 flex items-center gap-3">
                                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: worker.color }} />
                                <span className="font-medium">{worker.name}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Tickets */}
                <section>
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">📋 티켓 목록 ({tickets.length}건)</h2>
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">제목</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">유형</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">상태</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">담당자</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">고객</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {tickets.map((ticket) => (
                                    <tr key={ticket.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{ticket.title}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs rounded-full ${ticket.type === 'Care' ? 'bg-purple-100 text-purple-800' : 'bg-orange-100 text-orange-800'
                                                }`}>{ticket.type}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs rounded-full ${ticket.status === 'Done' ? 'bg-green-100 text-green-800' :
                                                ticket.status === 'Assigned' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                                                }`}>{ticket.status}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">{getWorkerName(ticket.assignedWorkerId)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">{ticket.customer.name}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </div>
    );
}
