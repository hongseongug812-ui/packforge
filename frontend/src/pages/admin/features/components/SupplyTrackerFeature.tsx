import { useState } from 'react';

interface CleaningSupply {
    id: string;
    name: string;
    stock: number;
    unit: string;
    minStock: number;
    lastOrder: string | null;
}

const SupplyTrackerFeature = () => {
    const [supplies, setSupplies] = useState<CleaningSupply[]>([
        { id: '1', name: '다목적 세정제', stock: 80, unit: '%', minStock: 30, lastOrder: null },
        { id: '2', name: '유리 클리너', stock: 45, unit: '%', minStock: 30, lastOrder: null },
        { id: '3', name: '청소포', stock: 12, unit: '팩', minStock: 10, lastOrder: '2024-01-05' },
        { id: '4', name: '고무장갑', stock: 5, unit: '켤레', minStock: 10, lastOrder: null },
    ]);

    const orderSupply = (id: string) => {
        setSupplies(supplies.map(s =>
            s.id === id ? { ...s, stock: s.stock + 50, lastOrder: new Date().toISOString().split('T')[0] } : s
        ));
        alert('발주 완료!');
    };

    const lowStockSupplies = supplies.filter(s => s.stock <= s.minStock);

    return (
        <div className="space-y-4">
            {lowStockSupplies.length > 0 && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="font-medium text-red-800">🚨 재고 부족 알림</p>
                    <p className="text-sm text-red-600">{lowStockSupplies.map(s => s.name).join(', ')}</p>
                </div>
            )}
            <div className="bg-white rounded-xl border overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="text-left p-3 text-sm">품목</th>
                            <th className="text-left p-3 text-sm">재고</th>
                            <th className="text-left p-3 text-sm">상태</th>
                            <th className="text-left p-3 text-sm">작업</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {supplies.map(s => (
                            <tr key={s.id} className="hover:bg-slate-50">
                                <td className="p-3 font-medium">{s.name}</td>
                                <td className="p-3">{s.stock}{s.unit}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded-full text-xs ${s.stock <= s.minStock ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                        {s.stock <= s.minStock ? '부족' : '정상'}
                                    </span>
                                </td>
                                <td className="p-3">
                                    <button onClick={() => orderSupply(s.id)} className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm">발주</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SupplyTrackerFeature;
