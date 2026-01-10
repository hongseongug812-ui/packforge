import { useState } from 'react';

// Shared Modal Component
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

const WarrantyTrackerFeature = () => {
    const [warranties, setWarranties] = useState([
        { id: '1', customer: '홍길동', model: 'LG 휘센', installDate: '2023-06-15', warrantyEnd: '2024-06-15', status: 'active' },
        { id: '2', customer: '김철수', model: '삼성 무풍', installDate: '2023-01-20', warrantyEnd: '2024-01-20', status: 'expiring' },
        { id: '3', customer: '박영희', model: '캐리어', installDate: '2022-08-10', warrantyEnd: '2023-08-10', status: 'expired' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newWarranty, setNewWarranty] = useState({ customer: '', model: '', installDate: '' });

    const handleAdd = () => {
        const endDate = new Date(newWarranty.installDate);
        endDate.setFullYear(endDate.getFullYear() + 1);
        setWarranties([...warranties, { id: Date.now().toString(), ...newWarranty, warrantyEnd: endDate.toISOString().split('T')[0], status: 'active' }]);
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between"><h3 className="text-lg font-semibold">🛡️ A/S 보증 추적</h3><button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg">+ 보증 등록</button></div>
            <div className="bg-white rounded-xl border overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50"><tr><th className="text-left p-3 text-sm">고객명</th><th className="text-left p-3 text-sm">모델</th><th className="text-left p-3 text-sm">설치일</th><th className="text-left p-3 text-sm">만료일</th><th className="text-left p-3 text-sm">상태</th></tr></thead>
                    <tbody className="divide-y">
                        {warranties.map(w => (
                            <tr key={w.id} className="hover:bg-slate-50">
                                <td className="p-3 text-sm font-medium">{w.customer}</td>
                                <td className="p-3 text-sm">{w.model}</td>
                                <td className="p-3 text-sm">{w.installDate}</td>
                                <td className="p-3 text-sm">{w.warrantyEnd}</td>
                                <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs ${w.status === 'active' ? 'bg-green-100 text-green-700' : w.status === 'expiring' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{w.status === 'active' ? '유효' : w.status === 'expiring' ? '임박' : '만료'}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="보증 등록">
                <div className="space-y-4">
                    <input type="text" placeholder="고객명" className="w-full px-4 py-2 border rounded-lg" value={newWarranty.customer} onChange={e => setNewWarranty({ ...newWarranty, customer: e.target.value })} />
                    <input type="text" placeholder="모델명" className="w-full px-4 py-2 border rounded-lg" value={newWarranty.model} onChange={e => setNewWarranty({ ...newWarranty, model: e.target.value })} />
                    <input type="date" className="w-full px-4 py-2 border rounded-lg" value={newWarranty.installDate} onChange={e => setNewWarranty({ ...newWarranty, installDate: e.target.value })} />
                    <div className="flex gap-2"><button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg">취소</button><button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-lg">등록</button></div>
                </div>
            </Modal>
        </div>
    );
};

export default WarrantyTrackerFeature;
