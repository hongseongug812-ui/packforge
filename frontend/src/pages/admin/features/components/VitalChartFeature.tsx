import { useState } from 'react';

const VitalChartFeature = () => {
    const [data] = useState([
        { date: '01/03', bp: 120, temp: 36.5, pulse: 72 },
        { date: '01/04', bp: 125, temp: 36.7, pulse: 75 },
        { date: '01/05', bp: 140, temp: 37.2, pulse: 82 },
        { date: '01/06', bp: 118, temp: 36.4, pulse: 70 },
        { date: '01/07', bp: 122, temp: 36.6, pulse: 73 },
        { date: '01/08', bp: 120, temp: 36.5, pulse: 72 },
    ]);
    const maxBp = Math.max(...data.map(d => d.bp));

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border p-4 text-center"><p className="text-sm text-slate-500">평균 혈압</p><p className="text-2xl font-bold text-slate-800">{Math.round(data.reduce((s, d) => s + d.bp, 0) / data.length)}<span className="text-sm font-normal"> mmHg</span></p></div>
                <div className="bg-white rounded-xl border p-4 text-center"><p className="text-sm text-slate-500">평균 체온</p><p className="text-2xl font-bold text-slate-800">{(data.reduce((s, d) => s + d.temp, 0) / data.length).toFixed(1)}<span className="text-sm font-normal"> °C</span></p></div>
                <div className="bg-white rounded-xl border p-4 text-center"><p className="text-sm text-slate-500">평균 맥박</p><p className="text-2xl font-bold text-slate-800">{Math.round(data.reduce((s, d) => s + d.pulse, 0) / data.length)}<span className="text-sm font-normal"> bpm</span></p></div>
            </div>
            <div className="bg-white rounded-xl border p-6">
                <h3 className="text-lg font-semibold mb-4">📈 혈압 추이 (최근 7일)</h3>
                <div className="flex items-end gap-4 h-48">
                    {data.map((d, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center">
                            <div className="w-full bg-blue-500 rounded-t" style={{ height: `${(d.bp / maxBp) * 100}%` }}></div>
                            <p className="text-xs mt-2 text-slate-500">{d.date}</p>
                            <p className="text-xs font-medium">{d.bp}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VitalChartFeature;
