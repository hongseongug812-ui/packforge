import { useState } from 'react';

interface CleaningSchedule {
    id: string;
    customerName: string;
    address: string;
    frequency: string;
    dayOfWeek: string;
    time: string;
    nextDate: string;
    notes: string;
    isActive: boolean;
}

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-semibold mb-4">{title}</h3>
                {children}
            </div>
        </div>
    );
};

const RecurringScheduleFeature = () => {
    const [schedules, setSchedules] = useState<CleaningSchedule[]>([
        { id: '1', customerName: '김철수', address: '서울시 강남구 역삼동', frequency: '매주', dayOfWeek: '월요일', time: '10:00', nextDate: '2024-01-15', notes: '거실, 화장실', isActive: true },
        { id: '2', customerName: '박영희', address: '서울시 서초구 반포동', frequency: '격주', dayOfWeek: '수요일', time: '14:00', nextDate: '2024-01-17', notes: '전체 청소', isActive: true },
    ]);
    const [isAddModal, setIsAddModal] = useState(false);
    const [newSchedule, setNewSchedule] = useState({ customerName: '', address: '', frequency: '매주', dayOfWeek: '월요일', time: '10:00', notes: '' });

    const handleAdd = () => {
        if (!newSchedule.customerName || !newSchedule.address) return;
        setSchedules([...schedules, { ...newSchedule, id: Date.now().toString(), nextDate: '2024-01-22', isActive: true }]);
        setIsAddModal(false);
        setNewSchedule({ customerName: '', address: '', frequency: '매주', dayOfWeek: '월요일', time: '10:00', notes: '' });
    };

    const toggleActive = (id: string) => {
        setSchedules(schedules.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s));
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">🔄 정기 청소 일정</h3>
                <button onClick={() => setIsAddModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg">+ 일정 추가</button>
            </div>
            <div className="space-y-3">
                {schedules.map(s => (
                    <div key={s.id} className={`bg-white rounded-xl border p-4 ${!s.isActive ? 'opacity-50' : ''}`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <h4 className="font-semibold">{s.customerName}</h4>
                                <p className="text-sm text-slate-500">{s.address}</p>
                                <p className="text-sm text-slate-400">{s.frequency} {s.dayOfWeek} {s.time}</p>
                                <p className="text-xs text-blue-600 mt-1">다음 일정: {s.nextDate}</p>
                            </div>
                            <button onClick={() => toggleActive(s.id)} className={`px-3 py-1 rounded text-sm ${s.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                {s.isActive ? '활성' : '비활성'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <Modal isOpen={isAddModal} onClose={() => setIsAddModal(false)} title="정기 일정 추가">
                <div className="space-y-3">
                    <input type="text" placeholder="고객명 *" className="w-full px-4 py-2 border rounded-lg" value={newSchedule.customerName} onChange={e => setNewSchedule({ ...newSchedule, customerName: e.target.value })} />
                    <input type="text" placeholder="주소 *" className="w-full px-4 py-2 border rounded-lg" value={newSchedule.address} onChange={e => setNewSchedule({ ...newSchedule, address: e.target.value })} />
                    <select className="w-full px-4 py-2 border rounded-lg" value={newSchedule.frequency} onChange={e => setNewSchedule({ ...newSchedule, frequency: e.target.value })}>
                        <option value="매주">매주</option>
                        <option value="격주">격주</option>
                        <option value="매월">매월</option>
                    </select>
                    <div className="flex gap-2">
                        <button onClick={() => setIsAddModal(false)} className="flex-1 py-2 border rounded-lg">취소</button>
                        <button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-lg">추가</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default RecurringScheduleFeature;
