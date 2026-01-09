import { useState } from 'react';

// Types
interface MedicationAlert {
    id: string;
    time: string;
    med: string;
    patient: string;
    completed: boolean;
}

// Modal Component
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-[500px] max-w-[90vw]">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>
                {children}
            </div>
        </div>
    );
};

const MedicationAlertFeature = () => {
    const [alerts, setAlerts] = useState<MedicationAlert[]>([
        { id: '1', time: '08:00', med: '혈압약 (아침)', patient: '김영희', completed: true },
        { id: '2', time: '12:00', med: '혈압약 (점심)', patient: '김영희', completed: false },
        { id: '3', time: '14:00', med: '당뇨약', patient: '박철수', completed: false },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newAlert, setNewAlert] = useState({ time: '', med: '', patient: '' });

    const toggleComplete = (id: string) => {
        setAlerts(alerts.map(a => a.id === id ? { ...a, completed: !a.completed } : a));
    };

    const handleAdd = () => {
        setAlerts([...alerts, { id: Date.now().toString(), ...newAlert, completed: false }]);
        setIsModalOpen(false);
        setNewAlert({ time: '', med: '', patient: '' });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between"><h3 className="text-lg font-semibold">💊 오늘의 복약 알림</h3><button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg">+ 알림 추가</button></div>
            <div className="bg-white rounded-xl border p-4 space-y-3">
                {alerts.map(item => (
                    <div key={item.id} className={`flex items-center justify-between p-3 rounded-lg ${item.completed ? 'bg-green-50' : 'bg-slate-50'}`}>
                        <div className="flex items-center gap-3">
                            <span className="text-lg">{item.completed ? '✅' : '⏰'}</span>
                            <div><p className="font-medium">{item.med}</p><p className="text-xs text-slate-500">{item.patient} • {item.time}</p></div>
                        </div>
                        <button onClick={() => toggleComplete(item.id)} className={`px-3 py-1 rounded-lg text-sm ${item.completed ? 'bg-slate-200' : 'bg-blue-600 text-white'}`}>{item.completed ? '복원' : '완료'}</button>
                    </div>
                ))}
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="복약 알림 추가">
                <div className="space-y-4">
                    <input type="time" className="w-full px-4 py-2 border rounded-lg" value={newAlert.time} onChange={e => setNewAlert({ ...newAlert, time: e.target.value })} />
                    <input type="text" placeholder="약물명" className="w-full px-4 py-2 border rounded-lg" value={newAlert.med} onChange={e => setNewAlert({ ...newAlert, med: e.target.value })} />
                    <input type="text" placeholder="환자명" className="w-full px-4 py-2 border rounded-lg" value={newAlert.patient} onChange={e => setNewAlert({ ...newAlert, patient: e.target.value })} />
                    <div className="flex gap-2"><button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg">취소</button><button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-lg">추가</button></div>
                </div>
            </Modal>
        </div>
    );
};

export default MedicationAlertFeature;
