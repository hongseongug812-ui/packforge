import { useState } from 'react';

// Water Pressure Calculator Feature - 수압 계산기
const WaterCalculatorFeature = () => {
    const [pipeLength, setPipeLength] = useState(10);
    const [pipeDiameter, setPipeDiameter] = useState(25);
    const [pipeMaterial, setPipeMaterial] = useState('pvc');
    const [flowRate, setFlowRate] = useState(20);
    const [elevation, setElevation] = useState(0);
    const [fittings, setFittings] = useState({ elbow90: 2, elbow45: 0, tee: 1, valve: 1 });
    const [isCalculating, setIsCalculating] = useState(false);
    const [result, setResult] = useState<{ pressureLoss: number; velocity: number; status: 'normal' | 'warning' | 'danger'; details: { label: string; value: number; unit: string }[] } | null>(null);
    const [history, setHistory] = useState<{ id: string; loss: number; date: string; params: string }[]>([
        { id: '1', loss: 0.35, date: '2024-01-08 14:30', params: '10m, 25mm PVC' },
        { id: '2', loss: 0.72, date: '2024-01-07 10:15', params: '25m, 20mm 동관' },
    ]);

    const materials = [
        { id: 'pvc', name: 'PVC', coefficient: 150 },
        { id: 'cpvc', name: 'CPVC (온수용)', coefficient: 150 },
        { id: 'pe', name: 'PE (폴리에틸렌)', coefficient: 140 },
        { id: 'copper', name: '동관', coefficient: 130 },
        { id: 'steel', name: '스테인리스', coefficient: 120 },
        { id: 'galvanized', name: '아연도금 강관', coefficient: 100 },
    ];

    const fittingEquivalentLength = { elbow90: 1.5, elbow45: 0.8, tee: 2.0, valve: 0.5 };

    const calculate = () => {
        setIsCalculating(true);
        setTimeout(() => {
            const material = materials.find(m => m.id === pipeMaterial) || materials[0];
            const C = material.coefficient;
            const D = pipeDiameter / 1000;
            const Q = flowRate / 60000;
            const area = Math.PI * Math.pow(D / 2, 2);
            const velocity = Q / area;

            const fittingLength = Object.entries(fittings).reduce((sum, [type, count]) => {
                const equiv = fittingEquivalentLength[type as keyof typeof fittingEquivalentLength] || 0;
                return sum + (equiv * pipeDiameter / 1000 * 30 * count);
            }, 0);

            const totalLength = pipeLength + fittingLength;
            const frictionLoss = 10.67 * totalLength * Math.pow(Q, 1.852) / (Math.pow(C, 1.852) * Math.pow(D, 4.87));
            const elevationLoss = elevation * 0.098;
            const totalLoss = (frictionLoss * 0.098) + elevationLoss;

            let status: 'normal' | 'warning' | 'danger' = 'normal';
            if (totalLoss > 1.5 || velocity > 2.5) status = 'danger';
            else if (totalLoss > 0.8 || velocity > 2.0) status = 'warning';

            setResult({
                pressureLoss: Math.round(totalLoss * 1000) / 1000,
                velocity: Math.round(velocity * 100) / 100,
                status,
                details: [
                    { label: '마찰 손실', value: Math.round(frictionLoss * 0.098 * 1000) / 1000, unit: 'bar' },
                    { label: '고도차 손실', value: Math.round(elevationLoss * 1000) / 1000, unit: 'bar' },
                    { label: '피팅 등가 길이', value: Math.round(fittingLength * 100) / 100, unit: 'm' },
                    { label: '총 배관 길이', value: Math.round(totalLength * 100) / 100, unit: 'm' },
                ]
            });

            setHistory([
                { id: Date.now().toString(), loss: Math.round(totalLoss * 1000) / 1000, date: new Date().toLocaleString('ko-KR'), params: `${pipeLength}m, ${pipeDiameter}mm ${material.name}` },
                ...history.slice(0, 9)
            ]);

            setIsCalculating(false);
        }, 600);
    };

    const getStatusColor = (status: 'normal' | 'warning' | 'danger') => {
        switch (status) {
            case 'normal': return { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' };
            case 'warning': return { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' };
            case 'danger': return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
        }
    };

    return (
        <div className="space-y-4">
            <div className="bg-white rounded-xl border p-6 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">💧 수압 계산기</h3>

                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">배관 길이 (m)</label>
                        <input type="number" className="w-full px-4 py-2 border rounded-lg" value={pipeLength} onChange={e => setPipeLength(Number(e.target.value))} min={1} max={1000} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">배관 직경 (mm)</label>
                        <select className="w-full px-4 py-2 border rounded-lg" value={pipeDiameter} onChange={e => setPipeDiameter(Number(e.target.value))}>
                            {[15, 20, 25, 32, 40, 50, 65, 80, 100].map(d => <option key={d} value={d}>{d}mm</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">배관 재질</label>
                        <select className="w-full px-4 py-2 border rounded-lg" value={pipeMaterial} onChange={e => setPipeMaterial(e.target.value)}>
                            {materials.map(m => <option key={m.id} value={m.id}>{m.name} (C={m.coefficient})</option>)}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">유량 (L/min)</label>
                        <input type="number" className="w-full px-4 py-2 border rounded-lg" value={flowRate} onChange={e => setFlowRate(Number(e.target.value))} min={1} max={500} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">고도차 (m)</label>
                        <input type="number" className="w-full px-4 py-2 border rounded-lg" value={elevation} onChange={e => setElevation(Number(e.target.value))} min={0} max={100} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">피팅 개수</label>
                    <div className="grid grid-cols-4 gap-3">
                        {[
                            { key: 'elbow90', label: '엘보 90°', icon: '↱' },
                            { key: 'elbow45', label: '엘보 45°', icon: '↗' },
                            { key: 'tee', label: '티 (T)', icon: '┬' },
                            { key: 'valve', label: '밸브', icon: '✕' },
                        ].map(f => (
                            <div key={f.key} className="p-2 bg-slate-50 rounded-lg text-center">
                                <span className="text-lg">{f.icon}</span>
                                <p className="text-xs text-slate-500">{f.label}</p>
                                <input type="number" className="w-full mt-1 px-2 py-1 border rounded text-center text-sm"
                                    value={fittings[f.key as keyof typeof fittings]} min={0} max={20}
                                    onChange={e => setFittings({ ...fittings, [f.key]: Number(e.target.value) })} />
                            </div>
                        ))}
                    </div>
                </div>

                <button onClick={calculate} disabled={isCalculating} className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">
                    {isCalculating ? <><span className="animate-spin">⏳</span> 계산 중...</> : '🔢 수압 계산하기'}
                </button>
            </div>

            {result && (
                <div className={`p-6 rounded-xl border ${getStatusColor(result.status).bg} ${getStatusColor(result.status).border}`}>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="text-center">
                            <p className="text-sm text-slate-600">예상 수압 손실</p>
                            <p className={`text-4xl font-bold mt-2 ${getStatusColor(result.status).text}`}>{result.pressureLoss} bar</p>
                            <p className={`text-sm mt-1 ${getStatusColor(result.status).text}`}>
                                {result.status === 'normal' ? '✅ 정상 범위' : result.status === 'warning' ? '⚠️ 주의 필요' : '❌ 위험 수준'}
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-sm text-slate-600">유속</p>
                            <p className={`text-4xl font-bold mt-2 ${result.velocity > 2.5 ? 'text-red-700' : result.velocity > 2.0 ? 'text-yellow-700' : 'text-green-700'}`}>{result.velocity} m/s</p>
                            <p className="text-sm mt-1 text-slate-500">권장: 0.5 ~ 2.0 m/s</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-4 gap-3 mt-4">
                        {result.details.map((d, i) => (
                            <div key={i} className="p-2 bg-white/50 rounded-lg text-center">
                                <p className="text-xs text-slate-500">{d.label}</p>
                                <p className="font-semibold">{d.value} {d.unit}</p>
                            </div>
                        ))}
                    </div>

                    {result.status !== 'normal' && (
                        <div className="mt-4 p-3 bg-white rounded-lg">
                            <p className="text-sm font-medium">💡 권장 사항</p>
                            <ul className="text-sm text-slate-600 mt-1 space-y-1">
                                {result.pressureLoss > 0.8 && <li>• 더 큰 직경의 배관을 고려해보세요</li>}
                                {result.velocity > 2.0 && <li>• 유량을 줄이거나 배관 직경을 늘려주세요</li>}
                                {fittings.elbow90 > 3 && <li>• 엘보 개수를 줄이면 손실을 낮출 수 있습니다</li>}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">🕐 계산 이력</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                    {history.map(h => (
                        <div key={h.id} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-1 rounded text-sm font-medium ${h.loss < 0.5 ? 'bg-green-100 text-green-700' : h.loss < 1.0 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                    {h.loss} bar
                                </span>
                                <span className="text-sm text-slate-600">{h.params}</span>
                            </div>
                            <span className="text-xs text-slate-400">{h.date}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default WaterCalculatorFeature;
