import { useState } from 'react';

interface Part {
    id: string;
    name: string;
    model: string;
    stock: number;
    price: number;
    purchaseUrl?: string;
}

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

const PartsInventoryFeature = () => {
    const [parts, setParts] = useState<Part[]>([
        { id: '1', name: '압축기', model: 'LG 전모델', stock: 5, price: 250000, purchaseUrl: 'https://www.coupang.com/np/search?q=에어컨+압축기' },
        { id: '2', name: '냉매 R410A', model: '범용', stock: 12, price: 80000, purchaseUrl: 'https://www.coupang.com/np/search?q=냉매+R410A' },
        { id: '3', name: '필터', model: '삼성 2020+', stock: 2, price: 15000, purchaseUrl: 'https://www.coupang.com/np/search?q=에어컨+필터' },
        { id: '4', name: '팬 모터', model: '범용', stock: 0, price: 120000, purchaseUrl: 'https://www.coupang.com/np/search?q=에어컨+팬모터' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
    const [isOrdering, setIsOrdering] = useState(false);
    const [orderComplete, setOrderComplete] = useState(false);
    const [newPart, setNewPart] = useState({ name: '', model: '', stock: 0, price: 0, purchaseUrl: '' });
    const [orderQuantities, setOrderQuantities] = useState<Record<string, number>>({});

    const lowStockParts = parts.filter(p => p.stock <= 3);

    const handleAdd = () => {
        if (!newPart.name) return;
        setParts([...parts, { id: Date.now().toString(), ...newPart }]);
        setIsModalOpen(false);
        setNewPart({ name: '', model: '', stock: 0, price: 0, purchaseUrl: '' });
    };

    const openPurchaseSite = (url?: string) => {
        if (url) {
            window.open(url, '_blank');
        } else {
            alert('구매 사이트가 등록되지 않았습니다.');
        }
    };

    const updateStock = (id: string, delta: number) => {
        setParts(parts.map(p => p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p));
    };

    const deletePart = (id: string) => {
        if (confirm('이 부품을 삭제하시겠습니까?')) {
            setParts(parts.filter(p => p.id !== id));
        }
    };

    const openOrderModal = () => {
        const quantities: Record<string, number> = {};
        lowStockParts.forEach(p => {
            quantities[p.id] = p.stock === 0 ? 10 : 5;
        });
        setOrderQuantities(quantities);
        setIsOrderModalOpen(true);
    };

    const placeOrder = async () => {
        setIsOrdering(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Update stock with ordered quantities
        setParts(parts.map(p => {
            if (orderQuantities[p.id]) {
                return { ...p, stock: p.stock + orderQuantities[p.id] };
            }
            return p;
        }));

        setIsOrdering(false);
        setOrderComplete(true);

        setTimeout(() => {
            setIsOrderModalOpen(false);
            setOrderComplete(false);
        }, 1500);
    };

    const totalOrderCost = Object.entries(orderQuantities).reduce((sum, [id, qty]) => {
        const part = parts.find(p => p.id === id);
        return sum + (part ? part.price * qty : 0);
    }, 0);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">📦 부품 재고 현황</h3>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    + 부품 추가
                </button>
            </div>

            {/* Parts Table */}
            <div className="bg-white rounded-xl border overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="text-left p-3 text-sm font-medium">부품명</th>
                            <th className="text-left p-3 text-sm font-medium">모델</th>
                            <th className="text-left p-3 text-sm font-medium">재고</th>
                            <th className="text-left p-3 text-sm font-medium">단가</th>
                            <th className="text-left p-3 text-sm font-medium">상태</th>
                            <th className="text-left p-3 text-sm font-medium">작업</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {parts.map(part => (
                            <tr key={part.id} className="hover:bg-slate-50">
                                <td className="p-3 text-sm font-medium">{part.name}</td>
                                <td className="p-3 text-sm text-slate-600">{part.model}</td>
                                <td className="p-3 text-sm font-semibold">{part.stock}개</td>
                                <td className="p-3 text-sm">₩{part.price.toLocaleString()}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${part.stock === 0
                                        ? 'bg-red-100 text-red-700'
                                        : part.stock <= 3
                                            ? 'bg-yellow-100 text-yellow-700'
                                            : 'bg-green-100 text-green-700'
                                        }`}>
                                        {part.stock === 0 ? '품절' : part.stock <= 3 ? '부족' : '정상'}
                                    </span>
                                </td>
                                <td className="p-3">
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => updateStock(part.id, -1)}
                                            className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium"
                                        >
                                            -
                                        </button>
                                        <button
                                            onClick={() => updateStock(part.id, 1)}
                                            className="w-8 h-8 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg font-medium"
                                        >
                                            +
                                        </button>
                                        <button
                                            onClick={() => openPurchaseSite(part.purchaseUrl)}
                                            className="px-2 h-8 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg text-xs font-medium"
                                            title="구매 사이트"
                                        >
                                            발주
                                        </button>
                                        <button
                                            onClick={() => deletePart(part.id)}
                                            className="w-8 h-8 text-red-500 hover:bg-red-50 rounded-lg"
                                            title="삭제"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Low Stock Alert */}
            {lowStockParts.length > 0 && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
                    <div>
                        <p className="font-medium text-red-800">🚨 자동 발주 알림</p>
                        <p className="text-sm text-red-600">{lowStockParts.map(p => p.name).join(', ')} 재고 부족</p>
                    </div>
                    <button
                        onClick={openOrderModal}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                        발주하기
                    </button>
                </div>
            )}

            {/* Add Part Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="부품 추가">
                <div className="space-y-4">
                    <input
                        type="text"
                        placeholder="부품명"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPart.name}
                        onChange={e => setNewPart({ ...newPart, name: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="호환 모델"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPart.model}
                        onChange={e => setNewPart({ ...newPart, model: e.target.value })}
                    />
                    <input
                        type="number"
                        placeholder="재고"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPart.stock || ''}
                        onChange={e => setNewPart({ ...newPart, stock: parseInt(e.target.value) || 0 })}
                    />
                    <input
                        type="number"
                        placeholder="단가"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPart.price || ''}
                        onChange={e => setNewPart({ ...newPart, price: parseInt(e.target.value) || 0 })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">🛒 구매 사이트 URL</label>
                        <input
                            type="url"
                            placeholder="https://www.coupang.com/..."
                            className="w-full px-4 py-2 border rounded-lg"
                            value={newPart.purchaseUrl}
                            onChange={e => setNewPart({ ...newPart, purchaseUrl: e.target.value })}
                        />
                        <p className="text-xs text-slate-500 mt-1">부품 발주 시 이동할 구매 사이트 URL</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg hover:bg-slate-50">취소</button>
                        <button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">추가</button>
                    </div>
                </div>
            </Modal>

            {/* Order Modal */}
            {isOrderModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                        {orderComplete ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">✓</div>
                                <h3 className="text-lg font-semibold text-green-600 mb-2">발주 완료!</h3>
                                <p className="text-slate-500">재고가 업데이트되었습니다.</p>
                            </div>
                        ) : isOrdering ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <h3 className="text-lg font-semibold mb-2">발주 처리 중...</h3>
                                <p className="text-slate-500">잠시만 기다려주세요</p>
                            </div>
                        ) : (
                            <>
                                <h3 className="text-lg font-semibold mb-4">📦 부품 발주</h3>
                                <div className="space-y-3 mb-4">
                                    {lowStockParts.map(part => (
                                        <div key={part.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                            <div>
                                                <p className="font-medium">{part.name}</p>
                                                <p className="text-sm text-slate-500">현재 재고: {part.stock}개</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    value={orderQuantities[part.id] || 0}
                                                    onChange={e => setOrderQuantities({
                                                        ...orderQuantities,
                                                        [part.id]: parseInt(e.target.value) || 0
                                                    })}
                                                    className="w-20 px-3 py-2 border rounded-lg text-center"
                                                    min="0"
                                                />
                                                <span className="text-sm text-slate-500">개</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-4 bg-blue-50 rounded-lg mb-4">
                                    <div className="flex justify-between text-sm">
                                        <span>예상 비용</span>
                                        <span className="font-bold text-blue-700">₩{totalOrderCost.toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setIsOrderModalOpen(false)}
                                        className="flex-1 py-2 border rounded-lg hover:bg-slate-50"
                                    >
                                        취소
                                    </button>
                                    <button
                                        onClick={placeOrder}
                                        className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        발주 확정
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PartsInventoryFeature;
