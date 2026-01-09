import { useEffect, useState } from 'react';
import TicketResultModal from '../../components/admin/TicketResultModal';
import AdminLayout from '../../components/layout/AdminLayout';
import { useAppStore } from '../../store/useAppStore';

interface TicketResult {
    formData?: Record<string, unknown>;
    checkInTime?: string;
}

interface LocalTicket {
    id: string;
    title: string;
    status: string;
    type: string;
    customer: { name: string; address: string };
    schedule: { start: string; end: string };
    assignedWorkerId?: string;
    result?: TicketResult;
}

interface LocalWorker {
    id: string;
    name: string;
    color: string;
}

// 월간 캘린더를 위한 날짜 배열 생성
function getMonthDays(year: number, month: number): (Date | null)[] {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = firstDay.getDay(); // 0 = Sunday
    const daysInMonth = lastDay.getDate();

    const days: (Date | null)[] = [];

    // 이전 달의 빈 칸 (월요일 시작으로 조정)
    const adjustedStart = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
    for (let i = 0; i < adjustedStart; i++) {
        days.push(null);
    }

    // 현재 달의 날짜들
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(new Date(year, month, i));
    }

    // 마지막 주 채우기
    while (days.length % 7 !== 0) {
        days.push(null);
    }

    return days;
}

const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'];

export default function SchedulePage() {
    // Use Supabase store
    const {
        tickets: storeTickets,
        workers: storeWorkers,
        isLoading,
        fetchTickets,
        fetchWorkers,
        assignTicket,
        updateTicket
    } = useAppStore();

    const [selectedTicket, setSelectedTicket] = useState<LocalTicket | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [slotModalMode, setSlotModalMode] = useState(false);
    const [resultModalTicket, setResultModalTicket] = useState<LocalTicket | null>(null);

    // 현재 표시 중인 월
    const [currentDate, setCurrentDate] = useState(new Date());
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    // Modal form state
    const [assignWorkerId, setAssignWorkerId] = useState('');
    const [assignDate, setAssignDate] = useState('');
    const [assignTime, setAssignTime] = useState('09:00');
    const [selectedTicketId, setSelectedTicketId] = useState('');

    const monthDays = getMonthDays(currentYear, currentMonth);

    // Transform store data
    const tickets: LocalTicket[] = storeTickets.map(t => ({
        id: t.id,
        title: t.title,
        status: t.status,
        type: t.type,
        customer: t.customer,
        schedule: t.schedule,
        assignedWorkerId: t.assignedWorkerId,
        result: t.result as TicketResult | undefined,
    }));

    const workers: LocalWorker[] = storeWorkers.map(w => ({
        id: w.id,
        name: w.name,
        color: w.color,
    }));

    useEffect(() => {
        fetchTickets();
        fetchWorkers();
    }, [fetchTickets, fetchWorkers]);

    const unassignedTickets = tickets.filter(t => t.status === 'Unassigned');
    const assignedTickets = tickets.filter(t => t.status === 'Assigned' || t.status === 'Done');

    // 이전 달로 이동
    const prevMonth = () => {
        setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    };

    // 다음 달로 이동
    const nextMonth = () => {
        setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    };

    // 오늘로 이동
    const goToToday = () => {
        setCurrentDate(new Date());
    };

    const handleTicketClick = (ticket: LocalTicket) => {
        setSelectedTicket(ticket);
        setSlotModalMode(false);
        setAssignWorkerId('');
        setAssignDate(new Date().toISOString().split('T')[0]);
        setAssignTime('09:00');
        setModalOpen(true);
    };

    // 캘린더 날짜 클릭 핸들러
    const handleDayClick = (date: Date) => {
        if (unassignedTickets.length === 0) return;
        setSlotModalMode(true);
        setSelectedTicket(null);
        setSelectedTicketId('');
        setAssignWorkerId('');
        setAssignDate(date.toISOString().split('T')[0]);
        setAssignTime('09:00');
        setModalOpen(true);
    };

    // 슬롯 모드에서 배정
    const handleSlotAssign = async () => {
        if (!selectedTicketId || !assignWorkerId || !assignDate) return;

        const startDateTime = new Date(`${assignDate}T${assignTime}:00`);
        const endDateTime = new Date(startDateTime);
        endDateTime.setHours(endDateTime.getHours() + 2);

        try {
            await assignTicket(selectedTicketId, assignWorkerId);
            await updateTicket(selectedTicketId, {
                schedule: {
                    start: startDateTime.toISOString(),
                    end: endDateTime.toISOString(),
                },
            });
            setModalOpen(false);
        } catch (err) {
            console.error('Failed to assign ticket:', err);
        }
    };

    const handleAssign = async () => {
        if (!selectedTicket || !assignWorkerId || !assignDate) return;

        const startDateTime = new Date(`${assignDate}T${assignTime}:00`);
        const endDateTime = new Date(startDateTime);
        endDateTime.setHours(endDateTime.getHours() + 2);

        try {
            await assignTicket(selectedTicket.id, assignWorkerId);
            await updateTicket(selectedTicket.id, {
                schedule: {
                    start: startDateTime.toISOString(),
                    end: endDateTime.toISOString(),
                },
            });
            setModalOpen(false);
        } catch (err) {
            console.error('Failed to assign ticket:', err);
        }
    };

    const getWorkerById = (id?: string) => workers.find(w => w.id === id);

    // 특정 날짜에 해당하는 티켓 찾기
    const getTicketsForDay = (date: Date) => {
        return assignedTickets.filter(ticket => {
            const ticketStart = new Date(ticket.schedule.start);
            return ticketStart.toDateString() === date.toDateString();
        });
    };

    const isToday = (date: Date) => {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    };

    if (isLoading) {
        return (
            <AdminLayout title="스케줄 관리" subtitle="월간 캘린더로 작업 일정을 관리하세요">
                <div className="flex items-center justify-center h-64">
                    <div className="text-lg text-gray-600">Loading...</div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="📅 스케줄 관리" subtitle="월간 캘린더로 작업 일정을 관리합니다">
            <div className="flex gap-6 h-[calc(100vh-180px)]">
                {/* Left Sidebar - Unassigned Tickets */}
                <aside className="w-80 bg-white rounded-xl border shadow-sm overflow-y-auto p-4 flex-shrink-0">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                        📋 미배정 티켓 ({unassignedTickets.length})
                    </h2>
                    <div className="space-y-3">
                        {unassignedTickets.map(ticket => (
                            <div
                                key={ticket.id}
                                onClick={() => handleTicketClick(ticket)}
                                className="bg-gray-50 border border-gray-200 rounded-lg p-4 cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-gray-900">{ticket.title}</span>
                                    <span className={`text-xs px-2 py-1 rounded-full ${ticket.type === 'Care' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'
                                        }`}>
                                        {ticket.type}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600">{ticket.customer.name}</p>
                                <p className="text-xs text-gray-500 truncate">{ticket.customer.address}</p>
                            </div>
                        ))}
                        {unassignedTickets.length === 0 && (
                            <p className="text-gray-500 text-center py-8">모든 티켓이 배정되었습니다</p>
                        )}
                    </div>
                </aside>

                {/* Right Main - Monthly Calendar */}
                <main className="flex-1 overflow-auto">
                    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                        {/* Calendar Header - Month Navigation */}
                        <div className="flex items-center justify-between p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                            <button
                                onClick={prevMonth}
                                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-all duration-200 flex items-center gap-2 backdrop-blur-sm"
                            >
                                <span className="text-lg">←</span>
                                <span className="font-medium">이전</span>
                            </button>
                            <div className="flex items-center gap-4">
                                <h2 className="text-2xl font-bold tracking-tight">
                                    {currentYear}년 {currentMonth + 1}월
                                </h2>
                                <button
                                    onClick={goToToday}
                                    className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold shadow-sm"
                                >
                                    오늘
                                </button>
                            </div>
                            <button
                                onClick={nextMonth}
                                className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-all duration-200 flex items-center gap-2 backdrop-blur-sm"
                            >
                                <span className="font-medium">다음</span>
                                <span className="text-lg">→</span>
                            </button>
                        </div>

                        {/* Calendar Weekday Header */}
                        <div className="grid grid-cols-7 bg-slate-50 border-b">
                            {WEEKDAYS.map((day, i) => (
                                <div
                                    key={i}
                                    className={`p-4 text-center text-sm font-bold tracking-wide ${i === 5 ? 'text-blue-600 bg-blue-50' : i === 6 ? 'text-red-500 bg-red-50' : 'text-slate-600'
                                        }`}
                                >
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Calendar Body */}
                        <div className="grid grid-cols-7">
                            {monthDays.map((date, index) => {
                                const dayTickets = date ? getTicketsForDay(date) : [];
                                const isEmpty = dayTickets.length === 0;
                                const hasUnassigned = unassignedTickets.length > 0;
                                const dayOfWeek = index % 7;
                                const todayClass = date && isToday(date);

                                return (
                                    <div
                                        key={index}
                                        onClick={() => date && isEmpty && hasUnassigned && handleDayClick(date)}
                                        className={`min-h-[130px] p-3 border-b border-r border-slate-100 transition-all duration-200 relative group ${date === null
                                            ? 'bg-slate-50/50'
                                            : isEmpty && hasUnassigned
                                                ? 'cursor-pointer hover:bg-blue-50 hover:shadow-inner'
                                                : 'hover:bg-slate-50'
                                            } ${todayClass ? 'bg-gradient-to-br from-blue-50 to-indigo-50 ring-2 ring-blue-400 ring-inset' : ''
                                            } ${dayOfWeek === 5 ? 'bg-blue-50/30' : ''
                                            } ${dayOfWeek === 6 ? 'bg-red-50/30' : ''
                                            }`}
                                    >
                                        {date && (
                                            <>
                                                <div className={`flex items-center gap-2 mb-2`}>
                                                    <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full transition-all ${todayClass
                                                        ? 'bg-blue-600 text-white shadow-sm'
                                                        : dayOfWeek === 5
                                                            ? 'text-blue-600'
                                                            : dayOfWeek === 6
                                                                ? 'text-red-500'
                                                                : 'text-slate-700'
                                                        }`}>
                                                        {date.getDate()}
                                                    </span>
                                                    {todayClass && <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">오늘</span>}
                                                </div>
                                                <div className="space-y-1.5">
                                                    {dayTickets.slice(0, 3).map(ticket => {
                                                        const worker = getWorkerById(ticket.assignedWorkerId);
                                                        const isDone = ticket.status === 'Done';
                                                        return (
                                                            <div
                                                                key={ticket.id}
                                                                onClick={(e) => {
                                                                    if (isDone) {
                                                                        e.stopPropagation();
                                                                        setResultModalTicket(ticket);
                                                                    }
                                                                }}
                                                                className={`text-xs px-2 py-1.5 rounded-lg text-white truncate shadow-sm hover:shadow-md transition-shadow ${isDone ? 'cursor-pointer ring-2 ring-green-400 ring-offset-1' : ''}`}
                                                                style={{ backgroundColor: worker?.color || '#6b7280' }}
                                                                title={`${ticket.title} - ${worker?.name}${isDone ? ' (클릭하여 결과 확인)' : ''}`}
                                                            >
                                                                {isDone && <span className="mr-1">✓</span>}{ticket.title}
                                                            </div>
                                                        );
                                                    })}
                                                    {dayTickets.length > 3 && (
                                                        <div className="text-xs text-slate-500 font-medium pl-1">+{dayTickets.length - 3}개 더</div>
                                                    )}
                                                </div>
                                                {isEmpty && hasUnassigned && (
                                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                                                            <span className="text-2xl text-blue-500 font-bold">+</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Worker Legend */}
                    <div className="mt-6 p-4 bg-white rounded-xl shadow-sm border border-slate-200">
                        <h3 className="text-sm font-semibold text-slate-600 mb-3">👤 담당자 목록</h3>
                        <div className="flex gap-4 flex-wrap">
                            {workers.map(worker => (
                                <div key={worker.id} className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full">
                                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: worker.color }} />
                                    <span className="text-sm font-medium text-slate-700">{worker.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </main>
            </div>

            {/* Assignment Modal */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">
                            {slotModalMode ? '일정 추가' : '티켓 배정'}
                        </h3>

                        {/* 슬롯 모드: 티켓 선택 */}
                        {slotModalMode ? (
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">티켓 선택</label>
                                <select
                                    value={selectedTicketId}
                                    onChange={e => setSelectedTicketId(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">선택하세요</option>
                                    {unassignedTickets.map(t => (
                                        <option key={t.id} value={t.id}>{t.title} - {t.customer.name}</option>
                                    ))}
                                </select>
                            </div>
                        ) : selectedTicket && (
                            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                <p className="font-medium">{selectedTicket.title}</p>
                                <p className="text-sm text-gray-600">{selectedTicket.customer.name}</p>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">담당자</label>
                                <select
                                    value={assignWorkerId}
                                    onChange={e => setAssignWorkerId(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">선택하세요</option>
                                    {workers.map(w => (
                                        <option key={w.id} value={w.id}>{w.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">날짜</label>
                                <input
                                    type="date"
                                    value={assignDate}
                                    onChange={e => setAssignDate(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">시간</label>
                                <select
                                    value={assignTime}
                                    onChange={e => setAssignTime(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    {Array.from({ length: 10 }, (_, i) => i + 9).map(h => (
                                        <option key={h} value={`${h.toString().padStart(2, '0')}:00`}>
                                            {h}:00
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setModalOpen(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                취소
                            </button>
                            <button
                                onClick={slotModalMode ? handleSlotAssign : handleAssign}
                                disabled={slotModalMode ? (!selectedTicketId || !assignWorkerId) : !assignWorkerId}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                배정하기
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Result Modal */}
            {resultModalTicket && (
                <TicketResultModal
                    ticket={resultModalTicket}
                    worker={getWorkerById(resultModalTicket.assignedWorkerId)}
                    onClose={() => setResultModalTicket(null)}
                />
            )}
        </AdminLayout>
    );
}
