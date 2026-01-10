import { useState } from 'react';

interface PipeIssue {
    id: string;
    x: number;
    y: number;
    type: 'leak' | 'corrosion' | 'blockage' | 'damage';
    description: string;
    severity: 'low' | 'medium' | 'high';
    status: 'open' | 'in-progress' | 'resolved';
}

const PipeDiagramFeature = () => {
    const [selectedFloor, setSelectedFloor] = useState('1F');
    const [zoomLevel, setZoomLevel] = useState(100);
    const [issues, setIssues] = useState<PipeIssue[]>([
        { id: '1', x: 30, y: 40, type: 'leak', description: '누수 발생', severity: 'high', status: 'open' },
        { id: '2', x: 60, y: 70, type: 'corrosion', description: '배관 부식', severity: 'medium', status: 'in-progress' },
    ]);
    const [selectedIssue, setSelectedIssue] = useState<PipeIssue | null>(null);

    const floors = ['B1', '1F', '2F', '3F'];
    const issueColors = { leak: 'bg-blue-500', corrosion: 'bg-orange-500', blockage: 'bg-red-500', damage: 'bg-purple-500' };
    const severityColors = { low: 'bg-green-100 text-green-700', medium: 'bg-yellow-100 text-yellow-700', high: 'bg-red-100 text-red-700' };

    const updateIssueStatus = (id: string, status: PipeIssue['status']) => {
        setIssues(issues.map(i => i.id === id ? { ...i, status } : i));
        setSelectedIssue(null);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <div className="flex gap-2">
                    {floors.map(f => (
                        <button key={f} onClick={() => setSelectedFloor(f)} className={`px-4 py-2 rounded-lg ${selectedFloor === f ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>{f}</button>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setZoomLevel(z => Math.max(50, z - 25))}>➖</button>
                    <span className="text-sm">{zoomLevel}%</span>
                    <button onClick={() => setZoomLevel(z => Math.min(200, z + 25))}>➕</button>
                </div>
            </div>
            <div className="bg-white rounded-xl border p-4" style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top left' }}>
                <div className="relative h-64 bg-slate-100 rounded-lg">
                    <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                        📐 {selectedFloor} 배관 도면
                    </div>
                    {issues.map(issue => (
                        <div key={issue.id} onClick={() => setSelectedIssue(issue)} className={`absolute w-6 h-6 rounded-full ${issueColors[issue.type]} cursor-pointer animate-pulse`} style={{ left: `${issue.x}%`, top: `${issue.y}%` }} title={issue.description} />
                    ))}
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                {issues.map(issue => (
                    <div key={issue.id} onClick={() => setSelectedIssue(issue)} className="bg-white rounded-xl border p-4 cursor-pointer hover:shadow-md">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-semibold">{issue.description}</p>
                                <p className="text-sm text-slate-500">{issue.type}</p>
                            </div>
                            <span className={`px-2 py-1 rounded text-xs ${severityColors[issue.severity]}`}>{issue.severity}</span>
                        </div>
                    </div>
                ))}
            </div>
            {selectedIssue && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedIssue(null)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold mb-4">{selectedIssue.description}</h3>
                        <p className="text-sm text-slate-500 mb-4">유형: {selectedIssue.type} | 심각도: {selectedIssue.severity}</p>
                        <div className="flex gap-2">
                            <button onClick={() => updateIssueStatus(selectedIssue.id, 'in-progress')} className="flex-1 py-2 bg-yellow-500 text-white rounded-lg">진행 중</button>
                            <button onClick={() => updateIssueStatus(selectedIssue.id, 'resolved')} className="flex-1 py-2 bg-green-600 text-white rounded-lg">해결</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PipeDiagramFeature;
