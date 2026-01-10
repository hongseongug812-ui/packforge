import { useState } from 'react';

const ModelDatabaseFeature = () => {
    const [search, setSearch] = useState('');
    const models = [
        { brand: 'LG', model: '휘센 FQ18VAKWAS', year: '2023', manual: true },
        { brand: '삼성', model: '무풍 AF25RX975', year: '2022', manual: true },
        { brand: '캐리어', model: 'CSF-A101LW', year: '2023', manual: false },
        { brand: 'LG', model: '휘센 FQ13VAKWAS', year: '2022', manual: true },
    ];
    const filtered = models.filter(m => m.brand.includes(search) || m.model.includes(search));

    return (
        <div className="space-y-6">
            <input type="text" placeholder="브랜드 또는 모델명 검색..." className="w-full px-4 py-2 border rounded-lg" value={search} onChange={e => setSearch(e.target.value)} />
            <div className="grid grid-cols-2 gap-4">
                {filtered.map((m, i) => (
                    <div key={i} className="bg-white rounded-xl border p-4 hover:shadow-md cursor-pointer">
                        <p className="text-sm text-slate-500">{m.brand}</p>
                        <p className="font-semibold">{m.model}</p>
                        <p className="text-xs text-slate-400">{m.year}년형</p>
                        <div className="mt-3 flex gap-2">
                            <button className={`flex-1 py-2 text-sm rounded-lg ${m.manual ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>{m.manual ? '📄 매뉴얼' : '없음'}</button>
                            <button className="flex-1 py-2 text-sm bg-slate-100 text-slate-700 rounded-lg">🔧 부품</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ModelDatabaseFeature;
