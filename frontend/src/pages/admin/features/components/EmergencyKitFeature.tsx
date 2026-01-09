import { useState } from 'react';

// Emergency Kit Feature - 긴급 출동 키트
interface KitItem {
    id: string;
    name: string;
    category: 'tool' | 'material' | 'safety' | 'spare';
    inStock: boolean;
    quantity: number;
    minQuantity: number;
    price: number;
    lastChecked?: string;
}

const EmergencyKitFeature = () => {
    const [items, setItems] = useState<KitItem[]>([
        { id: '1', name: '파이프 렌치 (대)', category: 'tool', inStock: true, quantity: 2, minQuantity: 1, price: 45000, lastChecked: '2024-01-08' },
        { id: '2', name: '파이프 렌치 (소)', category: 'tool', inStock: true, quantity: 2, minQuantity: 1, price: 28000, lastChecked: '2024-01-08' },
        { id: '3', name: '테프론 테이프', category: 'material', inStock: true, quantity: 5, minQuantity: 3, price: 2500, lastChecked: '2024-01-08' },
        { id: '4', name: '실리콘', category: 'material', inStock: false, quantity: 0, minQuantity: 2, price: 8000 },
        { id: '5', name: 'PVC 접착제', category: 'material', inStock: true, quantity: 3, minQuantity: 2, price: 6500, lastChecked: '2024-01-07' },
        { id: '6', name: '긴급 패치 키트', category: 'spare', inStock: false, quantity: 0, minQuantity: 1, price: 35000 },
        { id: '7', name: '안전 장갑', category: 'safety', inStock: true, quantity: 4, minQuantity: 2, price: 12000, lastChecked: '2024-01-06' },
        { id: '8', name: '보안경', category: 'safety', inStock: true, quantity: 2, minQuantity: 1, price: 15000, lastChecked: '2024-01-06' },
        { id: '9', name: '배관 커터', category: 'tool', inStock: true, quantity: 1, minQuantity: 1, price: 55000, lastChecked: '2024-01-08' },
        { id: '10', name: '각종 피팅 세트', category: 'spare', inStock: true, quantity: 1, minQuantity: 1, price: 75000, lastChecked: '2024-01-05' },
        { id: '11', name: '손전등', category: 'tool', inStock: true, quantity: 2, minQuantity: 1, price: 18000, lastChecked: '2024-01-08' },
        { id: '12', name: '방수 테이프', category: 'material', inStock: true, quantity: 3, minQuantity: 2, price: 5500 },
    ]);

    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [showLowStockOnly, setShowLowStockOnly] = useState(false);

    const categories = [
        { id: 'all', name: '전체', icon: '📦' },
        { id: 'tool', name: '공구', icon: '🔧' },
        { id: 'material', name: '자재', icon: '🧱' },
        { id: 'safety', name: '안전장비', icon: '🦺' },
        { id: 'spare', name: '예비부품', icon: '🔩' },
    ];

    const toggleStock = (id: string) => {
        setItems(items.map(item =>
            item.id === id ? { ...item, inStock: !item.inStock, quantity: item.inStock ? 0 : item.minQuantity, lastChecked: new Date().toISOString().split('T')[0] } : item
        ));
    };

    const updateQuantity = (id: string, delta: number) => {
        setItems(items.map(item =>
            item.id === id ? {
                ...item,
                quantity: Math.max(0, item.quantity + delta),
                inStock: Math.max(0, item.quantity + delta) > 0,
                lastChecked: new Date().toISOString().split('T')[0]
            } : item
        ));
    };

    const filteredItems = items.filter(item => {
        if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
        if (showLowStockOnly && item.quantity >= item.minQuantity) return false;
        return true;
    });

    const lowStockCount = items.filter(i => i.quantity < i.minQuantity).length;
    const outOfStockCount = items.filter(i => !i.inStock).length;

    const presetKits = [
        { name: '누수 수리 키트', items: ['파이프 렌치 (소)', '테프론 테이프', '실리콘', '방수 테이프'] },
        { name: 'PVC 작업 키트', items: ['PVC 접착제', '배관 커터', '안전 장갑', '보안경'] },
        { name: '긴급 출동 기본', items: ['파이프 렌치 (대)', '손전등', '안전 장갑', '긴급 패치 키트'] },
    ];

    return (
        <div className="space-y-4">
            {/* 요약 카드 */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-3xl font-bold text-slate-700">{items.length}</p>
                    <p className="text-sm text-slate-500">전체 품목</p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-green-700">{items.filter(i => i.inStock).length}</p>
                    <p className="text-sm text-green-600">보유 중</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-yellow-700">{lowStockCount}</p>
                    <p className="text-sm text-yellow-600">재고 부족</p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-red-700">{outOfStockCount}</p>
                    <p className="text-sm text-red-600">품절</p>
                </div>
            </div>

            {/* 메인 체크리스트 */}
            <div className="bg-white rounded-xl border p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">🚨 긴급 출동 키트</h3>
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                        <input type="checkbox" checked={showLowStockOnly} onChange={e => setShowLowStockOnly(e.target.checked)} />
                        재고 부족만 표시
                    </label>
                </div>

                {/* 카테고리 필터 */}
                <div className="flex gap-2 mb-4">
                    {categories.map(cat => (
                        <button key={cat.id} onClick={() => setSelectedCategory(cat.id)}
                            className={`px-3 py-1.5 rounded-lg text-sm transition ${selectedCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-slate-100 hover:bg-slate-200'}`}>
                            {cat.icon} {cat.name}
                        </button>
                    ))}
                </div>

                {/* 아이템 리스트 */}
                <div className="space-y-2 max-h-80 overflow-y-auto">
                    {filteredItems.map(item => (
                        <div key={item.id} className={`flex items-center gap-3 p-3 rounded-lg transition ${item.inStock ? 'bg-slate-50 hover:bg-slate-100' : 'bg-red-50 hover:bg-red-100'}`}>
                            <input type="checkbox" checked={item.inStock} onChange={() => toggleStock(item.id)} className="w-5 h-5 rounded" />
                            <div className="flex-1">
                                <span className={`font-medium ${item.inStock ? 'text-slate-700' : 'text-red-600'}`}>{item.name}</span>
                                {item.quantity < item.minQuantity && item.inStock && <span className="ml-2 text-xs text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded">재고 부족</span>}
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 bg-slate-200 rounded hover:bg-slate-300 text-sm">-</button>
                                <span className={`w-8 text-center font-medium ${item.quantity < item.minQuantity ? 'text-red-600' : ''}`}>{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 bg-slate-200 rounded hover:bg-slate-300 text-sm">+</button>
                            </div>
                            <span className="text-sm text-slate-400 w-20 text-right">₩{item.price.toLocaleString()}</span>
                            {!item.inStock && (
                                <button onClick={() => alert(`${item.name} 구매 페이지로 이동합니다.\n예상 가격: ₩${item.price.toLocaleString()}`)}
                                    className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700">
                                    구매
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                <div className="flex gap-3 mt-4">
                    <button onClick={() => alert('체크리스트를 저장했습니다!')} className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">💾 체크리스트 저장</button>
                    <button onClick={() => {
                        const outOfStock = items.filter(i => !i.inStock);
                        if (outOfStock.length === 0) alert('모든 품목이 구비되어 있습니다!');
                        else alert(`품절 품목 (${outOfStock.length}개):\n${outOfStock.map(i => `• ${i.name} - ₩${i.price.toLocaleString()}`).join('\n')}\n\n총 예상 금액: ₩${outOfStock.reduce((s, i) => s + i.price * i.minQuantity, 0).toLocaleString()}`);
                    }} className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">🛒 일괄 구매</button>
                </div>
            </div>

            {/* 프리셋 키트 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">📋 작업별 추천 키트</h4>
                <div className="grid grid-cols-3 gap-3">
                    {presetKits.map((kit, i) => (
                        <div key={i} className="p-3 bg-slate-50 rounded-lg">
                            <p className="font-medium text-sm mb-2">{kit.name}</p>
                            <div className="space-y-1">
                                {kit.items.map((itemName, j) => {
                                    const item = items.find(i => i.name === itemName);
                                    return (
                                        <div key={j} className="flex items-center gap-2 text-xs">
                                            <span className={item?.inStock ? 'text-green-600' : 'text-red-600'}>{item?.inStock ? '✓' : '✗'}</span>
                                            <span className={item?.inStock ? 'text-slate-600' : 'text-red-600'}>{itemName}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            <button onClick={() => {
                                const missing = kit.items.filter(name => !items.find(i => i.name === name)?.inStock);
                                if (missing.length === 0) alert(`${kit.name} 준비 완료!`);
                                else alert(`부족한 품목:\n${missing.join('\n')}`);
                            }} className="w-full mt-2 py-1.5 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200">확인</button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default EmergencyKitFeature;
