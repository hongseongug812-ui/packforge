import { useEffect, useState } from 'react';
import {
    Calendar, Clock, Users, Filter, Search, Plus, ChevronLeft, ChevronRight,
    CheckCircle, AlertCircle, MapPin, Phone, MoreVertical, Zap, BarChart3
} from 'lucide-react';
import TicketResultModal from '../../components/admin/TicketResultModal';
import AdminLayout from '../../components/layout/AdminLayout';
import { useAppStore } from '../../store/useAppStore';
import { useBrandStore } from '../../store/useBrandStore';

interface TicketResult {
    formData?: Record<string, unknown>;
    checkInTime?: string;
}

interface LocalTicket {
    id: string;
    title: string;
    status: string;
    type: string;
    customer: { name: string; address: string; phone?: string };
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
    const startDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days: (Date | null)[] = [];
    const adjustedStart = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
    for (let i = 0; i < adjustedStart; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    while (days.length % 7 !== 0) days.push(null);
    return days;
}

const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'];

// Stats Card Component
const StatCard = ({ icon: Icon, label, value, color, bgColor }: {
    icon: React.ElementType; label: string; value: string | number; color: string; bgColor: string;
}) => (
    <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgColor}`}>
            <Icon className={`w-6 h-6 ${color}`} />
        </div>
        <div>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
        </div>
    </div>
);

export default function SchedulePage() {
    const { tickets: storeTickets, workers: storeWorkers, isLoading, fetchTickets, fetchWorkers, assignTicket, updateTicket } = useAppStore();
    const { primaryColor } = useBrandStore();

    const [selectedTicket, setSelectedTicket] = useState<LocalTicket | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [slotModalMode, setSlotModalMode] = useState(false);
    const [resultModalTicket, setResultModalTicket] = useState<LocalTicket | null>(null);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
    const [filterType, setFilterType] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedWorkerFilter, setSelectedWorkerFilter] = useState<string>('all');

    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    const monthDays = getMonthDays(currentYear, currentMonth);

    const [assignWorkerId, setAssignWorkerId] = useState('');
    const [assignDate, setAssignDate] = useState('');
    const [assignTime, setAssignTime] = useState('09:00');
    const [selectedTicketId, setSelectedTicketId] = useState('');

    const tickets: LocalTicket[] = storeTickets.map(t => ({
        id: t.id, title: t.title, status: t.status, type: t.type,
        customer: t.customer, schedule: t.schedule,
        assignedWorkerId: t.assignedWorkerId, result: t.result as TicketResult | undefined,
    }));

    const workers: LocalWorker[] = storeWorkers.map(w => ({ id: w.id, name: w.name, color: w.color }));

    useEffect(() => { fetchTickets(); fetchWorkers(); }, [fetchTickets, fetchWorkers]);

    // Filtered tickets
    const filteredUnassignedTickets = tickets
        .filter(t => t.status === 'Unassigned')
        .filter(t => filterType === 'all' || t.type === filterType)
        .filter(t => searchQuery === '' || t.title.toLowerCase().includes(searchQuery.toLowerCase()) || t.customer.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const assignedTickets = tickets.filter(t => t.status === 'Assigned' || t.status === 'Done');

    // Stats
    const totalTickets = tickets.length;
    const unassignedCount = tickets.filter(t => t.status === 'Unassigned').length;
    const inProgressCount = tickets.filter(t => t.status === 'Assigned').length;
    const completedCount = tickets.filter(t => t.status === 'Done').length;

    const prevMonth = () => setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    const goToToday = () => setCurrentDate(new Date());

    const handleTicketClick = (ticket: LocalTicket) => {
        setSelectedTicket(ticket);
        setSlotModalMode(false);
        setAssignWorkerId('');
        setAssignDate(new Date().toISOString().split('T')[0]);
        setAssignTime('09:00');
        setModalOpen(true);
    };

    const handleDayClick = (date: Date) => {
        if (filteredUnassignedTickets.length === 0) return;
        setSlotModalMode(true);
        setSelectedTicket(null);
        setSelectedTicketId('');
        setAssignWorkerId('');
        setAssignDate(date.toISOString().split('T')[0]);
        setAssignTime('09:00');
        setModalOpen(true);
    };

    const handleSlotAssign = async () => {
        if (!selectedTicketId || !assignWorkerId || !assignDate) return;
        const startDateTime = new Date(`${assignDate}T${assignTime}:00`);
        const endDateTime = new Date(startDateTime);
        endDateTime.setHours(endDateTime.getHours() + 2);
        try {
            await assignTicket(selectedTicketId, assignWorkerId);
            await updateTicket(selectedTicketId, { schedule: { start: startDateTime.toISOString(), end: endDateTime.toISOString() } });
            setModalOpen(false);
        } catch (err) { console.error('Failed to assign ticket:', err); }
    };

    const handleAssign = async () => {
        if (!selectedTicket || !assignWorkerId || !assignDate) return;
        const startDateTime = new Date(`${assignDate}T${assignTime}:00`);
        const endDateTime = new Date(startDateTime);
        endDateTime.setHours(endDateTime.getHours() + 2);
        try {
            await assignTicket(selectedTicket.id, assignWorkerId);
            await updateTicket(selectedTicket.id, { schedule: { start: startDateTime.toISOString(), end: endDateTime.toISOString() } });
            setModalOpen(false);
        } catch (err) { console.error('Failed to assign ticket:', err); }
    };

    const getWorkerById = (id?: string) => workers.find(w => w.id === id);

    const getTicketsForDay = (date: Date) => {
        return assignedTickets
            .filter(ticket => {
                const ticketStart = new Date(ticket.schedule.start);
                return ticketStart.toDateString() === date.toDateString();
            })
            .filter(t => selectedWorkerFilter === 'all' || t.assignedWorkerId === selectedWorkerFilter);
    };

    const isToday = (date: Date) => date.toDateString() === new Date().toDateString();

    if (isLoading) {
        return (
            <AdminLayout title="스케줄 관리" subtitle="월간 캘린더로 작업 일정을 관리하세요">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="스케줄 관리" subtitle="작업 일정을 효율적으로 관리하세요">
            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <StatCard icon={BarChart3} label="전체 티켓" value={totalTickets} color="text-blue-600" bgColor="bg-blue-100" />
                <StatCard icon={AlertCircle} label="미배정" value={unassignedCount} color="text-orange-600" bgColor="bg-orange-100" />
                <StatCard icon={Clock} label="진행중" value={inProgressCount} color="text-purple-600" bgColor="bg-purple-100" />
                <StatCard icon={CheckCircle} label="완료" value={completedCount} color="text-green-600" bgColor="bg-green-100" />
            </div>

            <div className="flex gap-6 h-[calc(100vh-280px)]">
                {/* Left Sidebar - Unassigned Tickets */}
                <aside className="w-80 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col flex-shrink-0">
                    {/* Sidebar Header */}
                    <div className="p-4 border-b bg-gradient-to-r from-slate-50 to-slate-100">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <Zap className="w-5 h-5" style={{ color: primaryColor }} />
                                미배정 티켓
                            </h2>
                            <span className="px-2 py-1 rounded-full text-xs font-bold text-white" style={{ backgroundColor: primaryColor }}>
                                {filteredUnassignedTickets.length}
                            </span>
                        </div>
                        {/* Search */}
                        <div className="relative mb-3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="검색..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        {/* Filter */}
                        <div className="flex gap-2">
                            {['all', 'Care', 'Repair'].map(type => (
                                <button
                                    key={type}
                                    onClick={() => setFilterType(type)}
                                    className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${filterType === type ? 'text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                                    style={filterType === type ? { backgroundColor: primaryColor } : {}}
                                >
                                    {type === 'all' ? '전체' : type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Ticket List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {filteredUnassignedTickets.map(ticket => (
                            <div
                                key={ticket.id}
                                onClick={() => handleTicketClick(ticket)}
                                className="bg-white border border-slate-200 rounded-xl p-4 cursor-pointer hover:border-blue-300 hover:shadow-md transition-all group"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{ticket.title}</span>
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${ticket.type === 'Care' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'}`}>
                                        {ticket.type}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-600 mb-1">
                                    <Users className="w-4 h-4" />
                                    {ticket.customer.name}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                    <MapPin className="w-3 h-3" />
                                    <span className="truncate">{ticket.customer.address}</span>
                                </div>
                                <button
                                    className="mt-3 w-full py-2 text-sm font-medium rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                    style={{ backgroundColor: `${primaryColor}10`, color: primaryColor }}
                                >
                                    배정하기 →
                                </button>
                            </div>
                        ))}
                        {filteredUnassignedTickets.length === 0 && (
                            <div className="text-center py-12">
                                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                                <p className="text-slate-600 font-medium">모든 티켓이 배정되었습니다!</p>
                                <p className="text-slate-400 text-sm">새 티켓이 들어오면 여기에 표시됩니다</p>
                            </div>
                        )}
                    </div>
                </aside>

                {/* Right Main - Calendar */}
                <main className="flex-1 flex flex-col overflow-hidden">
                    {/* Calendar Container */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
                        {/* Calendar Header */}
                        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd)` }}>
                            <button onClick={prevMonth} className="p-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors">
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <div className="flex items-center gap-4">
                                <h2 className="text-xl font-bold text-white">
                                    {currentYear}년 {currentMonth + 1}월
                                </h2>
                                <button onClick={goToToday} className="px-4 py-1.5 bg-white text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all" style={{ color: primaryColor }}>
                                    오늘
                                </button>
                            </div>
                            <button onClick={nextMonth} className="p-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors">
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Worker Filter Bar */}
                        <div className="flex items-center gap-3 p-3 bg-slate-50 border-b overflow-x-auto">
                            <span className="text-sm font-medium text-slate-600 flex-shrink-0">담당자:</span>
                            <button
                                onClick={() => setSelectedWorkerFilter('all')}
                                className={`px-3 py-1.5 text-sm rounded-full transition-all flex-shrink-0 ${selectedWorkerFilter === 'all' ? 'text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                                style={selectedWorkerFilter === 'all' ? { backgroundColor: primaryColor } : {}}
                            >
                                전체
                            </button>
                            {workers.map(worker => (
                                <button
                                    key={worker.id}
                                    onClick={() => setSelectedWorkerFilter(worker.id)}
                                    className={`px-3 py-1.5 text-sm rounded-full transition-all flex-shrink-0 flex items-center gap-2 ${selectedWorkerFilter === worker.id ? 'text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                                    style={selectedWorkerFilter === worker.id ? { backgroundColor: worker.color } : {}}
                                >
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedWorkerFilter === worker.id ? 'white' : worker.color }} />
                                    {worker.name}
                                </button>
                            ))}
                        </div>

                        {/* Weekday Header */}
                        <div className="grid grid-cols-7 border-b">
                            {WEEKDAYS.map((day, i) => (
                                <div key={i} className={`py-3 text-center text-sm font-bold ${i === 5 ? 'text-blue-600 bg-blue-50/50' : i === 6 ? 'text-red-500 bg-red-50/50' : 'text-slate-600'}`}>
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Calendar Grid */}
                        <div className="grid grid-cols-7 flex-1 overflow-y-auto">
                            {monthDays.map((date, index) => {
                                const dayTickets = date ? getTicketsForDay(date) : [];
                                const isEmpty = dayTickets.length === 0;
                                const hasUnassigned = filteredUnassignedTickets.length > 0;
                                const dayOfWeek = index % 7;
                                const todayClass = date && isToday(date);

                                return (
                                    <div
                                        key={index}
                                        onClick={() => date && isEmpty && hasUnassigned && handleDayClick(date)}
                                        className={`min-h-[100px] p-2 border-b border-r border-slate-100 transition-all relative group ${!date ? 'bg-slate-50/50' :
                                                isEmpty && hasUnassigned ? 'cursor-pointer hover:bg-blue-50' : 'hover:bg-slate-50'
                                            } ${todayClass ? 'bg-blue-50 ring-2 ring-inset' : ''} ${dayOfWeek === 5 ? 'bg-blue-50/20' : ''} ${dayOfWeek === 6 ? 'bg-red-50/20' : ''}`}
                                        style={todayClass ? { '--tw-ring-color': primaryColor } as React.CSSProperties : {}}
                                    >
                                        {date && (
                                            <>
                                                <div className="flex items-center gap-1 mb-1">
                                                    <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full ${todayClass ? 'text-white' : dayOfWeek === 5 ? 'text-blue-600' : dayOfWeek === 6 ? 'text-red-500' : 'text-slate-700'
                                                        }`} style={todayClass ? { backgroundColor: primaryColor } : {}}>
                                                        {date.getDate()}
                                                    </span>
                                                    {dayTickets.length > 0 && (
                                                        <span className="text-xs text-slate-400">{dayTickets.length}건</span>
                                                    )}
                                                </div>
                                                <div className="space-y-1">
                                                    {dayTickets.slice(0, 2).map(ticket => {
                                                        const worker = getWorkerById(ticket.assignedWorkerId);
                                                        const isDone = ticket.status === 'Done';
                                                        return (
                                                            <div
                                                                key={ticket.id}
                                                                onClick={(e) => { if (isDone) { e.stopPropagation(); setResultModalTicket(ticket); } }}
                                                                className={`text-xs px-2 py-1 rounded text-white truncate ${isDone ? 'cursor-pointer ring-1 ring-green-400' : ''}`}
                                                                style={{ backgroundColor: worker?.color || '#6b7280' }}
                                                                title={`${ticket.title} - ${worker?.name}`}
                                                            >
                                                                {isDone && <span className="mr-1">✓</span>}{ticket.title}
                                                            </div>
                                                        );
                                                    })}
                                                    {dayTickets.length > 2 && (
                                                        <div className="text-xs text-slate-500 pl-1">+{dayTickets.length - 2}개</div>
                                                    )}
                                                </div>
                                                {isEmpty && hasUnassigned && (
                                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${primaryColor}30` }}>
                                                            <Plus className="w-5 h-5" style={{ color: primaryColor }} />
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
                    <div className="mt-4 p-4 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex gap-3 flex-wrap">
                            {workers.map(worker => (
                                <div key={worker.id} className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: worker.color }} />
                                    <span className="text-sm font-medium text-slate-700">{worker.name}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span className="flex items-center gap-1"><div className="w-6 h-3 rounded ring-1 ring-green-400" /> 완료</span>
                        </div>
                    </div>
                </main>
            </div>

            {/* Assignment Modal */}
            {modalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 m-4">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${primaryColor}20` }}>
                                <Calendar className="w-6 h-6" style={{ color: primaryColor }} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">
                                    {slotModalMode ? '일정 추가' : '티켓 배정'}
                                </h3>
                                <p className="text-sm text-slate-500">담당자와 일정을 선택하세요</p>
                            </div>
                        </div>

                        {slotModalMode ? (
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-slate-700 mb-2">티켓 선택</label>
                                <select value={selectedTicketId} onChange={e => setSelectedTicketId(e.target.value)} className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                    <option value="">선택하세요</option>
                                    {filteredUnassignedTickets.map(t => <option key={t.id} value={t.id}>{t.title} - {t.customer.name}</option>)}
                                </select>
                            </div>
                        ) : selectedTicket && (
                            <div className="mb-4 p-4 bg-slate-50 rounded-xl">
                                <p className="font-semibold text-slate-800">{selectedTicket.title}</p>
                                <p className="text-sm text-slate-600">{selectedTicket.customer.name}</p>
                                <p className="text-xs text-slate-500 mt-1">{selectedTicket.customer.address}</p>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">담당자</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {workers.map(w => (
                                        <button
                                            key={w.id}
                                            onClick={() => setAssignWorkerId(w.id)}
                                            className={`p-3 rounded-xl border-2 transition-all flex items-center gap-2 ${assignWorkerId === w.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}
                                        >
                                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: w.color }} />
                                            <span className="font-medium text-slate-700">{w.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">날짜</label>
                                    <input type="date" value={assignDate} onChange={e => setAssignDate(e.target.value)} className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">시간</label>
                                    <select value={assignTime} onChange={e => setAssignTime(e.target.value)} className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                                        {Array.from({ length: 10 }, (_, i) => i + 9).map(h => (
                                            <option key={h} value={`${h.toString().padStart(2, '0')}:00`}>{h}:00</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button onClick={() => setModalOpen(false)} className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 font-medium transition-colors">
                                취소
                            </button>
                            <button
                                onClick={slotModalMode ? handleSlotAssign : handleAssign}
                                disabled={slotModalMode ? (!selectedTicketId || !assignWorkerId) : !assignWorkerId}
                                className="flex-1 px-4 py-3 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-lg"
                                style={{ backgroundColor: primaryColor }}
                            >
                                배정하기
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
