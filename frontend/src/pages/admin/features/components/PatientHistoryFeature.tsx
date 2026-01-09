import { useState } from 'react';

// Types
interface PatientRecord {
    id: string;
    date: string;
    name: string;
    purpose: string;
    bp: string;
    temp: number;
    status: string;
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

const PatientHistoryFeature = () => {
    const [records, setRecords] = useState<PatientRecord[]>([
        { id: '1', date: '2024-01-08', name: '김영희', purpose: '정기 케어', bp: '120/80', temp: 36.5, status: '양호' },
        { id: '2', date: '2024-01-07', name: '김영희', purpose: '정기 케어', bp: '125/85', temp: 36.7, status: '양호' },
        { id: '3', date: '2024-01-05', name: '김영희', purpose: '응급 방문', bp: '140/90', temp: 37.2, status: '주의' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newRecord, setNewRecord] = useState({ name: '', purpose: '정기 케어', bp: '', temp: 36.5 });
    const [searchTerm, setSearchTerm] = useState('');

    const handleAddRecord = () => {
        const record: PatientRecord = {
            id: Date.now().toString(),
            date: new Date().toISOString().split('T')[0],
            name: newRecord.name,
            purpose: newRecord.purpose,
            bp: newRecord.bp,
            temp: newRecord.temp,
            status: newRecord.temp > 37 ? '주의' : '양호'
        };
        setRecords([record, ...records]);
        setIsModalOpen(false);
        setNewRecord({ name: '', purpose: '정기 케어', bp: '', temp: 36.5 });
    };

    const handleDelete = (id: string) => {
        if (confirm('삭제하시겠습니까?')) {
            setRecords(records.filter(r => r.id !== id));
        }
    };

    const filteredRecords = records.filter(r => r.name.includes(searchTerm) || r.purpose.includes(searchTerm));

    return (
        <div className="space-y-6">
            <div className="flex gap-4">
                <input type="text" placeholder="환자명/목적 검색..." className="flex-1 px-4 py-2 border rounded-lg" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">+ 기록 추가</button>
            </div>
            <div className="bg-white rounded-xl border overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">날짜</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">환자명</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">방문 목적</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">혈압</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">체온</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">상태</th>
                            <th className="text-left p-3 text-sm font-medium text-slate-600">작업</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {filteredRecords.map(row => (
                            <tr key={row.id} className="hover:bg-slate-50">
                                <td className="p-3 text-sm">{row.date}</td>
                                <td className="p-3 text-sm font-medium">{row.name}</td>
                                <td className="p-3 text-sm">{row.purpose}</td>
                                <td className="p-3 text-sm">{row.bp}</td>
                                <td className="p-3 text-sm">{row.temp}°C</td>
                                <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs ${row.status === '양호' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{row.status}</span></td>
                                <td className="p-3"><button onClick={() => handleDelete(row.id)} className="text-red-600 hover:underline text-sm">삭제</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="환자 기록 추가">
                <div className="space-y-4">
                    <input type="text" placeholder="환자명" className="w-full px-4 py-2 border rounded-lg" value={newRecord.name} onChange={e => setNewRecord({ ...newRecord, name: e.target.value })} />
                    <select className="w-full px-4 py-2 border rounded-lg" value={newRecord.purpose} onChange={e => setNewRecord({ ...newRecord, purpose: e.target.value })}>
                        <option>정기 케어</option><option>응급 방문</option><option>상담</option>
                    </select>
                    <input type="text" placeholder="혈압 (예: 120/80)" className="w-full px-4 py-2 border rounded-lg" value={newRecord.bp} onChange={e => setNewRecord({ ...newRecord, bp: e.target.value })} />
                    <input type="number" step="0.1" placeholder="체온" className="w-full px-4 py-2 border rounded-lg" value={newRecord.temp} onChange={e => setNewRecord({ ...newRecord, temp: parseFloat(e.target.value) })} />
                    <div className="flex gap-2">
                        <button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg">취소</button>
                        <button onClick={handleAddRecord} className="flex-1 py-2 bg-blue-600 text-white rounded-lg">추가</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default PatientHistoryFeature;
