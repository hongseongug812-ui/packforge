import { useState } from 'react';

// Lab Results Feature - 검사 결과 연동
interface LabTest {
    id: string;
    name: string;
    category: 'blood' | 'urine' | 'imaging' | 'other';
    date: string;
    status: 'complete' | 'pending' | 'processing';
    result?: 'normal' | 'abnormal' | 'critical';
    items?: { name: string; value: string; unit: string; range: string; status: 'normal' | 'high' | 'low' }[];
}

const LabResultsFeature = () => {
    const [selectedTest, setSelectedTest] = useState<LabTest | null>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [patientName] = useState('김환자');
    const [tests, setTests] = useState<LabTest[]>([
        {
            id: '1', name: '혈액 검사 (CBC)', category: 'blood', date: '2024-01-06', status: 'complete', result: 'normal',
            items: [
                { name: '백혈구 (WBC)', value: '7.2', unit: '×10³/μL', range: '4.0-10.0', status: 'normal' },
                { name: '적혈구 (RBC)', value: '4.8', unit: '×10⁶/μL', range: '4.0-5.5', status: 'normal' },
                { name: '혈색소 (Hgb)', value: '14.5', unit: 'g/dL', range: '12.0-16.0', status: 'normal' },
                { name: '헤마토크리트 (Hct)', value: '42', unit: '%', range: '36-46', status: 'normal' },
                { name: '혈소판 (PLT)', value: '250', unit: '×10³/μL', range: '150-400', status: 'normal' },
            ]
        },
        {
            id: '2', name: '혈액화학 검사', category: 'blood', date: '2024-01-06', status: 'complete', result: 'abnormal',
            items: [
                { name: '공복 혈당', value: '115', unit: 'mg/dL', range: '70-100', status: 'high' },
                { name: '총 콜레스테롤', value: '220', unit: 'mg/dL', range: '< 200', status: 'high' },
                { name: 'HDL 콜레스테롤', value: '55', unit: 'mg/dL', range: '> 40', status: 'normal' },
                { name: 'LDL 콜레스테롤', value: '140', unit: 'mg/dL', range: '< 130', status: 'high' },
                { name: '중성지방', value: '150', unit: 'mg/dL', range: '< 150', status: 'normal' },
                { name: 'AST (GOT)', value: '28', unit: 'U/L', range: '0-40', status: 'normal' },
                { name: 'ALT (GPT)', value: '32', unit: 'U/L', range: '0-40', status: 'normal' },
            ]
        },
        {
            id: '3', name: '소변 검사', category: 'urine', date: '2024-01-06', status: 'complete', result: 'normal',
            items: [
                { name: '요단백', value: '음성', unit: '', range: '음성', status: 'normal' },
                { name: '요당', value: '음성', unit: '', range: '음성', status: 'normal' },
                { name: '요잠혈', value: '음성', unit: '', range: '음성', status: 'normal' },
                { name: 'pH', value: '6.0', unit: '', range: '5.0-8.0', status: 'normal' },
            ]
        },
        { id: '4', name: 'X-ray (흉부)', category: 'imaging', date: '2024-01-08', status: 'pending' },
        { id: '5', name: 'CT 스캔', category: 'imaging', date: '2024-01-09', status: 'processing' },
    ]);

    const categories = { blood: '🩸 혈액', urine: '🧪 소변', imaging: '📷 영상', other: '📋 기타' };
    const statusColors = { complete: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700', processing: 'bg-blue-100 text-blue-700' };
    const statusLabels = { complete: '완료', pending: '대기 중', processing: '진행 중' };
    const resultColors = { normal: 'text-green-600', abnormal: 'text-orange-600', critical: 'text-red-600' };

    const viewDetail = (test: LabTest) => {
        setSelectedTest(test);
        setShowDetailModal(true);
    };

    const shareWithPatient = (test: LabTest) => {
        alert(`[${test.name}] 검사 결과를 ${patientName} 님에게 공유했습니다.\n\n카카오톡/SMS로 알림이 발송됩니다.`);
    };

    const refreshResults = () => {
        setTests(tests.map(t => t.status === 'pending' ? { ...t, status: 'processing' as const } : t));
        setTimeout(() => {
            setTests(prev => prev.map(t => t.id === '4' ? {
                ...t,
                status: 'complete' as const,
                result: 'normal' as const,
                items: [{ name: '흉부 X-ray', value: '정상', unit: '', range: '이상 소견 없음', status: 'normal' as const }]
            } : t));
        }, 1500);
        alert('검사 결과를 새로고침합니다...');
    };

    return (
        <div className="space-y-4">
            {/* 요약 */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-3xl font-bold text-slate-700">{tests.length}</p>
                    <p className="text-sm text-slate-500">전체 검사</p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-green-700">{tests.filter(t => t.status === 'complete').length}</p>
                    <p className="text-sm text-green-600">완료</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-yellow-700">{tests.filter(t => t.status === 'pending').length}</p>
                    <p className="text-sm text-yellow-600">대기 중</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-blue-700">{tests.filter(t => t.status === 'processing').length}</p>
                    <p className="text-sm text-blue-600">진행 중</p>
                </div>
            </div>

            {/* 검사 목록 */}
            <div className="bg-white rounded-xl border p-6 space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">🔬 검사 결과 연동</h3>
                    <span className="text-sm text-slate-500">환자: {patientName}</span>
                </div>

                <div className="space-y-3">
                    {tests.map(test => (
                        <div key={test.id} className="p-4 bg-slate-50 rounded-lg flex items-center justify-between hover:bg-slate-100 transition">
                            <div className="flex items-center gap-4">
                                <span className="text-2xl">{categories[test.category].split(' ')[0]}</span>
                                <div>
                                    <p className="font-medium">{test.name}</p>
                                    <p className="text-sm text-slate-500">{test.date}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {test.result && (
                                    <span className={`text-sm font-medium ${resultColors[test.result]}`}>
                                        {test.result === 'normal' ? '정상' : test.result === 'abnormal' ? '이상' : '위험'}
                                    </span>
                                )}
                                <span className={`px-3 py-1 rounded-full text-sm ${statusColors[test.status]}`}>
                                    {statusLabels[test.status]}
                                </span>
                                {test.status === 'complete' && (
                                    <>
                                        <button onClick={() => viewDetail(test)} className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded">보기</button>
                                        <button onClick={() => shareWithPatient(test)} className="px-3 py-1 text-sm text-green-600 hover:bg-green-50 rounded">공유</button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <button onClick={refreshResults} className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">🔄 결과 새로고침</button>
            </div>

            {/* 상세 결과 모달 */}
            {showDetailModal && selectedTest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-[600px] max-h-[80vh] overflow-y-auto space-y-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <h4 className="font-semibold text-lg">{selectedTest.name}</h4>
                                <p className="text-sm text-slate-500">검사일: {selectedTest.date} | 환자: {patientName}</p>
                            </div>
                            <button onClick={() => setShowDetailModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>

                        {selectedTest.items && (
                            <table className="w-full text-sm">
                                <thead className="bg-slate-100">
                                    <tr>
                                        <th className="p-2 text-left">검사 항목</th>
                                        <th className="p-2 text-center">결과</th>
                                        <th className="p-2 text-center">단위</th>
                                        <th className="p-2 text-center">참고치</th>
                                        <th className="p-2 text-center">상태</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedTest.items.map((item, i) => (
                                        <tr key={i} className="border-t">
                                            <td className="p-2">{item.name}</td>
                                            <td className={`p-2 text-center font-medium ${item.status === 'high' ? 'text-red-600' : item.status === 'low' ? 'text-blue-600' : ''}`}>
                                                {item.value}
                                                {item.status === 'high' && ' ↑'}
                                                {item.status === 'low' && ' ↓'}
                                            </td>
                                            <td className="p-2 text-center text-slate-500">{item.unit}</td>
                                            <td className="p-2 text-center text-slate-500">{item.range}</td>
                                            <td className="p-2 text-center">
                                                <span className={`px-2 py-0.5 rounded text-xs ${item.status === 'normal' ? 'bg-green-100 text-green-700' : item.status === 'high' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                                                    {item.status === 'normal' ? '정상' : item.status === 'high' ? '높음' : '낮음'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        <div className="flex gap-3">
                            <button onClick={() => { alert('PDF 다운로드'); setShowDetailModal(false); }} className="flex-1 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700">📄 PDF 다운로드</button>
                            <button onClick={() => { shareWithPatient(selectedTest); setShowDetailModal(false); }} className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">📤 환자에게 공유</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LabResultsFeature;
