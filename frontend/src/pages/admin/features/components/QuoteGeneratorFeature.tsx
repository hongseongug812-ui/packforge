import { useState } from 'react';
import { generateQuotePDF } from '../../../../lib/pdfUtils';

const QuoteGeneratorFeature = () => {
    const [items, setItems] = useState([{ name: '압축기 교체', price: 250000 }]);
    const [labor, setLabor] = useState(2);
    const laborRate = 40000;
    const travelFee = 30000;

    const addItem = () => setItems([...items, { name: '', price: 0 }]);
    const updateItem = (i: number, field: string, value: string | number) => {
        const updated = [...items];
        (updated[i] as Record<string, string | number>)[field] = value;
        setItems(updated);
    };
    const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
    const total = items.reduce((sum, i) => sum + i.price, 0) + (labor * laborRate) + travelFee;

    const generatePDF = () => {
        generateQuotePDF({
            items,
            laborHours: labor,
            laborRate,
            travelFee,
            customerName: 'Customer',
            date: new Date().toLocaleDateString('ko-KR'),
        });
    };

    return (
        <div className="bg-white rounded-xl border p-6 space-y-4">
            <h3 className="text-lg font-semibold">🧾 견적서 자동 생성</h3>
            <div className="space-y-2">
                <p className="text-sm font-medium text-slate-700">부품 항목</p>
                {items.map((item, i) => (
                    <div key={i} className="flex gap-2">
                        <input type="text" placeholder="항목명" className="flex-1 px-3 py-2 border rounded-lg" value={item.name} onChange={e => updateItem(i, 'name', e.target.value)} />
                        <input type="number" placeholder="금액" className="w-32 px-3 py-2 border rounded-lg" value={item.price} onChange={e => updateItem(i, 'price', parseInt(e.target.value) || 0)} />
                        <button onClick={() => removeItem(i)} className="px-3 py-2 text-red-600">✕</button>
                    </div>
                ))}
                <button onClick={addItem} className="text-blue-600 text-sm">+ 항목 추가</button>
            </div>
            <div><label className="text-sm font-medium">작업 시간</label><input type="number" className="w-full px-3 py-2 border rounded-lg mt-1" value={labor} onChange={e => setLabor(parseInt(e.target.value) || 0)} /> 시간</div>
            <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between"><span>부품비</span><span>₩{items.reduce((s, i) => s + i.price, 0).toLocaleString()}</span></div>
                <div className="flex justify-between"><span>인건비 ({labor}시간)</span><span>₩{(labor * laborRate).toLocaleString()}</span></div>
                <div className="flex justify-between"><span>출장비</span><span>₩{travelFee.toLocaleString()}</span></div>
                <hr /><div className="flex justify-between text-lg font-bold"><span>총액</span><span className="text-blue-600">₩{total.toLocaleString()}</span></div>
            </div>
            <button onClick={generatePDF} className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">PDF 견적서 생성</button>
        </div>
    );
};

export default QuoteGeneratorFeature;
