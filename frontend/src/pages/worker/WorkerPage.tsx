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

export default function WorkerPage() {
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [selectedWorkerId, setSelectedWorkerId] = useState<string>('');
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

    const myTickets = selectedWorkerId
        ? tickets.filter(t => t.assignedWorkerId === selectedWorkerId)
        : [];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-lg text-gray-600">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">👷 현장직 페이지</h1>
                    <Link to="/" className="text-blue-600 hover:underline">← 홈으로</Link>
                </div>

                {/* Worker Selection */}
                <section className="mb-8">
                    <label className="block text-sm font-medium text-gray-700 mb-2">직원 선택</label>
                    <select
                        value={selectedWorkerId}
                        onChange={(e) => setSelectedWorkerId(e.target.value)}
                        className="block w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">직원을 선택하세요</option>
                        {workers.map((worker) => (
                            <option key={worker.id} value={worker.id}>{worker.name}</option>
                        ))}
                    </select>
                </section>

                {/* My Tickets */}
                {selectedWorkerId && (
                    <section>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">📋 내 작업 ({myTickets.length}건)</h2>
                        {myTickets.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                                할당된 작업이 없습니다.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {myTickets.map((ticket) => (
                                    <div key={ticket.id} className="bg-white rounded-lg shadow p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-gray-900">{ticket.title}</h3>
                                            <span className={`px-3 py-1 text-sm rounded-full ${ticket.status === 'Done' ? 'bg-green-100 text-green-800' :
                                                ticket.status === 'Assigned' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                                                }`}>{ticket.status}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <span className="text-gray-500">유형:</span>
                                                <span className="ml-2 font-medium">{ticket.type}</span>
                                            </div>
                                            <div className="col-span-2">
                                                <span className="text-gray-500">고객:</span>
                                                <span className="ml-2 font-medium">{ticket.customer.name}</span>
                                            </div>
                                            <div className="col-span-2">
                                                <span className="text-gray-500">주소:</span>
                                                <span className="ml-2">{ticket.customer.address}</span>
                                            </div>
                                        </div>
                                        {ticket.status === 'Assigned' && (
                                            <Link
                                                to={`/portal/ticket/${ticket.id}`}
                                                className="mt-4 inline-block px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                            >
                                                🔧 작업 수행
                                            </Link>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </div>
        </div>
    );
}
