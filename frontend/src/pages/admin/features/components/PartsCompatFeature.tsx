import { useState } from 'react';

interface CompatPart {
    id: string;
    name: string;
    type: string;
    compatibleWith: string[];
    price: number;
}

const PartsCompatFeature = () => {
    const [selectedPipe, setSelectedPipe] = useState<string>('25mm-pvc');
    const [selectedPart, setSelectedPart] = useState<string>('elbow-90');
    const [isChecking, setIsChecking] = useState(false);
    const [result, setResult] = useState<{ compatible: boolean; message: string } | null>(null);

    const pipes = [
        { id: '25mm-pvc', name: '25mm PVC 파이프' },
        { id: '32mm-pvc', name: '32mm PVC 파이프' },
        { id: '25mm-copper', name: '25mm 동 파이프' },
    ];

    const parts: CompatPart[] = [
        { id: 'elbow-90', name: '90° 엘보', type: 'fitting', compatibleWith: ['25mm-pvc', '32mm-pvc'], price: 2500 },
        { id: 'elbow-45', name: '45° 엘보', type: 'fitting', compatibleWith: ['25mm-pvc', '25mm-copper'], price: 2000 },
        { id: 'tee', name: 'T자 연결관', type: 'fitting', compatibleWith: ['25mm-pvc', '32mm-pvc', '25mm-copper'], price: 3500 },
    ];

    const checkCompatibility = async () => {
        setIsChecking(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        const part = parts.find(p => p.id === selectedPart);
        const isCompatible = part?.compatibleWith.includes(selectedPipe) || false;
        setResult({
            compatible: isCompatible,
            message: isCompatible ? '✅ 호환됩니다!' : '❌ 호환되지 않습니다.'
        });
        setIsChecking(false);
    };

    return (
        <div className="space-y-4">
            <div className="bg-white rounded-xl border p-4">
                <h3 className="font-semibold mb-4">🔧 부품 호환성 확인</h3>
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">파이프 선택</label>
                        <select value={selectedPipe} onChange={e => { setSelectedPipe(e.target.value); setResult(null); }} className="w-full px-4 py-2 border rounded-lg">
                            {pipes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">부품 선택</label>
                        <select value={selectedPart} onChange={e => { setSelectedPart(e.target.value); setResult(null); }} className="w-full px-4 py-2 border rounded-lg">
                            {parts.map(p => <option key={p.id} value={p.id}>{p.name} (₩{p.price.toLocaleString()})</option>)}
                        </select>
                    </div>
                </div>
                <button onClick={checkCompatibility} disabled={isChecking} className="w-full py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50">
                    {isChecking ? '확인 중...' : '호환성 확인'}
                </button>
                {result && (
                    <div className={`mt-4 p-4 rounded-lg text-center ${result.compatible ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        <p className="text-lg font-semibold">{result.message}</p>
                    </div>
                )}
            </div>
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">📋 호환 부품 목록</h4>
                <div className="space-y-2">
                    {parts.filter(p => p.compatibleWith.includes(selectedPipe)).map(p => (
                        <div key={p.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                            <span>{p.name}</span>
                            <span className="text-sm text-slate-500">₩{p.price.toLocaleString()}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PartsCompatFeature;
