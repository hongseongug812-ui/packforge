import { useEffect, useState } from 'react';
import AdminLayout from '../../../components/layout/AdminLayout';
import {
    calculateSettlement,
    formatMonth,
    type MonthlySettlement,
    type WorkerSettlement,
} from '../../../utils/settlement';

interface Worker {
    id: string;
    name: string;
    color: string;
    hourlyRate: number;
}

interface Ticket {
    id: string;
    title: string;
    status: string;
    type: string;
    schedule: { start: string; end: string };
    assignedWorkerId?: string;
}

const API_BASE = 'http://localhost:4000';

export default function SettlementPage() {
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);
    const [settlement, setSettlement] = useState<MonthlySettlement | null>(null);
    const [expandedWorkerId, setExpandedWorkerId] = useState<string | null>(null);

    // 현재 월 선택
    const [selectedYear, setSelectedYear] = useState(2026);
    const [selectedMonth, setSelectedMonth] = useState(0); // 0 = January

    useEffect(() => {
        Promise.all([
            fetch(`${API_BASE}/api/workers`).then(r => r.json()),
            fetch(`${API_BASE}/api/tickets`).then(r => r.json()),
        ])
            .then(([w, t]) => {
                setWorkers(w);
                setTickets(t);
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to fetch data:', err);
                setLoading(false);
            });
    }, []);

    // 정산 계산
    useEffect(() => {
        if (workers.length > 0 && tickets.length > 0) {
            const result = calculateSettlement(tickets, workers, selectedYear, selectedMonth);
            setSettlement(result);
        }
    }, [workers, tickets, selectedYear, selectedMonth]);

    const handleMonthChange = (direction: 'prev' | 'next') => {
        if (direction === 'prev') {
            if (selectedMonth === 0) {
                setSelectedMonth(11);
                setSelectedYear(y => y - 1);
            } else {
                setSelectedMonth(m => m - 1);
            }
        } else {
            if (selectedMonth === 11) {
                setSelectedMonth(0);
                setSelectedYear(y => y + 1);
            } else {
                setSelectedMonth(m => m + 1);
            }
        }
    };

    const toggleWorkerExpand = (workerId: string) => {
        setExpandedWorkerId(prev => (prev === workerId ? null : workerId));
    };

    if (loading) {
        return (
            <AdminLayout title="정산/급여 관리" subtitle="Finance 및 Payroll">
                <div className="flex items-center justify-center h-64">
                    <div className="text-lg text-gray-600">Loading...</div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="💰 정산/급여 관리" subtitle="Finance 및 Payroll">
            <div>
                {/* Month Selector */}
                <div className="bg-white rounded-xl shadow-sm border p-4 mb-6 flex items-center justify-center gap-4">
                    <button
                        onClick={() => handleMonthChange('prev')}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        ← 이전
                    </button>
                    <div className="text-xl font-bold text-gray-900 min-w-[150px] text-center">
                        {formatMonth(selectedYear, selectedMonth)}
                    </div>
                    <button
                        onClick={() => handleMonthChange('next')}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        다음 →
                    </button>
                </div>

                {/* Summary Cards */}
                {settlement && (
                    <div className="grid grid-cols-3 gap-6 mb-6">
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                            <p className="text-blue-100 text-sm mb-1">총 매출</p>
                            <p className="text-3xl font-bold">
                                ₩{settlement.totalRevenue.toLocaleString()}
                            </p>
                            <p className="text-blue-200 text-xs mt-2">
                                완료된 작업 × ₩50,000
                            </p>
                        </div>
                        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
                            <p className="text-red-100 text-sm mb-1">총 인건비</p>
                            <p className="text-3xl font-bold">
                                ₩{settlement.totalLaborCost.toLocaleString()}
                            </p>
                            <p className="text-red-200 text-xs mt-2">
                                근무시간 × 시급
                            </p>
                        </div>
                        <div className={`bg-gradient-to-br ${settlement.netProfit >= 0 ? 'from-green-500 to-green-600' : 'from-gray-500 to-gray-600'} rounded-xl shadow-lg p-6 text-white`}>
                            <p className="text-green-100 text-sm mb-1">순이익</p>
                            <p className="text-3xl font-bold">
                                ₩{settlement.netProfit.toLocaleString()}
                            </p>
                            <p className="text-green-200 text-xs mt-2">
                                매출 - 인건비
                            </p>
                        </div>
                    </div>
                )}

                {/* Payroll Table */}
                {settlement && (
                    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                        <div className="px-6 py-4 border-b bg-gray-50">
                            <h2 className="text-lg font-semibold text-gray-900">📊 직원별 급여 현황</h2>
                        </div>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        직원
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        시급
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        근무시간
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        작업수
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                                        급여
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {settlement.workerSettlements.map((ws: WorkerSettlement) => (
                                    <>
                                        <tr
                                            key={ws.workerId}
                                            onClick={() => toggleWorkerExpand(ws.workerId)}
                                            className={`cursor-pointer hover:bg-gray-50 ${expandedWorkerId === ws.workerId ? 'bg-blue-50' : ''}`}
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className="w-3 h-3 rounded-full"
                                                        style={{ backgroundColor: ws.workerColor }}
                                                    />
                                                    <span className="font-medium text-gray-900">
                                                        {ws.workerName}
                                                    </span>
                                                    {ws.taskCount > 0 && (
                                                        <span className="text-gray-400 text-sm">
                                                            {expandedWorkerId === ws.workerId ? '▼' : '▶'}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                ₩{ws.hourlyRate.toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {ws.workedHours}시간
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {ws.taskCount}건
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <span className="text-lg font-semibold text-gray-900">
                                                    ₩{ws.totalPay.toLocaleString()}
                                                </span>
                                            </td>
                                        </tr>
                                        {/* Expanded Detail */}
                                        {expandedWorkerId === ws.workerId && ws.taskCount > 0 && (
                                            <tr key={`${ws.workerId}-detail`}>
                                                <td colSpan={5} className="px-6 py-4 bg-gray-50">
                                                    <div className="pl-6">
                                                        <p className="text-sm font-medium text-gray-700 mb-2">
                                                            📋 완료된 작업 목록
                                                        </p>
                                                        <div className="space-y-2">
                                                            {ws.completedTickets.map(ticket => (
                                                                <div
                                                                    key={ticket.id}
                                                                    className="flex items-center justify-between p-3 bg-white rounded-lg border"
                                                                >
                                                                    <div>
                                                                        <span className="font-medium text-gray-900">
                                                                            {ticket.title}
                                                                        </span>
                                                                        <span className="ml-2 text-sm text-gray-500">
                                                                            {new Date(ticket.schedule.start).toLocaleDateString('ko-KR')}
                                                                        </span>
                                                                    </div>
                                                                    <span className="text-sm text-gray-600">
                                                                        {(() => {
                                                                            const start = new Date(ticket.schedule.start);
                                                                            const end = new Date(ticket.schedule.end);
                                                                            const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
                                                                            return `${hours}시간`;
                                                                        })()}
                                                                    </span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                ))}
                            </tbody>
                        </table>

                        {/* No Data */}
                        {settlement.workerSettlements.every(ws => ws.taskCount === 0) && (
                            <div className="px-6 py-12 text-center text-gray-500">
                                이 달에 완료된 작업이 없습니다.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
