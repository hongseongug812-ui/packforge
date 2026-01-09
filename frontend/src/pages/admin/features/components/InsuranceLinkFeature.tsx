import { useState } from 'react';
import { generateReportPDF, generateReceiptPDF } from '../../../../lib/pdfUtils';

// Insurance Link Feature - 보험 청구
interface ServiceItem {
    id: string;
    name: string;
    code: string;
    price: number;
    coverageRate: number;
}

const InsuranceLinkFeature = () => {
    const [patientName, setPatientName] = useState('');
    const [insuranceNo, setInsuranceNo] = useState('');
    const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
    const [services, setServices] = useState<ServiceItem[]>([
        { id: '1', name: '초진 진찰료', code: 'AA100', price: 20000, coverageRate: 70 },
        { id: '2', name: '혈액 검사', code: 'D1000', price: 45000, coverageRate: 70 },
        { id: '3', name: 'X-ray 촬영', code: 'G2100', price: 35000, coverageRate: 70 },
    ]);
    const [newServiceName, setNewServiceName] = useState('');
    const [newServicePrice, setNewServicePrice] = useState(0);

    const [claims, setClaims] = useState<{ id: string; patient: string; date: string; total: number; status: 'approved' | 'pending' | 'rejected'; claimDate: string }[]>([
        { id: 'CLM-001', patient: '김환자', date: '2024-01-08', total: 150000, status: 'approved', claimDate: '2024-01-08' },
        { id: 'CLM-002', patient: '이환자', date: '2024-01-07', total: 85000, status: 'pending', claimDate: '2024-01-07' },
        { id: 'CLM-003', patient: '박환자', date: '2024-01-05', total: 220000, status: 'rejected', claimDate: '2024-01-05' },
    ]);

    const commonServices = [
        { name: '재진 진찰료', code: 'AA200', price: 15000, coverageRate: 70 },
        { name: '주사료', code: 'K1000', price: 8000, coverageRate: 70 },
        { name: '투약료', code: 'K2000', price: 5000, coverageRate: 70 },
        { name: 'CT 촬영', code: 'G3100', price: 150000, coverageRate: 70 },
        { name: 'MRI 촬영', code: 'G4100', price: 350000, coverageRate: 70 },
        { name: '초음파 검사', code: 'E1000', price: 50000, coverageRate: 70 },
    ];

    const totalAmount = services.reduce((sum, s) => sum + s.price, 0);
    const insuranceCover = services.reduce((sum, s) => sum + Math.round(s.price * s.coverageRate / 100), 0);
    const selfPay = totalAmount - insuranceCover;

    const addService = (service?: { name: string; code: string; price: number; coverageRate: number }) => {
        if (service) {
            setServices([...services, { ...service, id: Date.now().toString() }]);
        } else if (newServiceName && newServicePrice > 0) {
            setServices([...services, { id: Date.now().toString(), name: newServiceName, code: 'CUST', price: newServicePrice, coverageRate: 70 }]);
            setNewServiceName('');
            setNewServicePrice(0);
        }
    };

    const removeService = (id: string) => {
        setServices(services.filter(s => s.id !== id));
    };

    const submitClaim = () => {
        if (!patientName || services.length === 0) {
            alert('환자명과 진료 항목을 입력해주세요.');
            return;
        }
        const newClaim = {
            id: `CLM-${String(claims.length + 1).padStart(3, '0')}`,
            patient: patientName,
            date: visitDate,
            total: totalAmount,
            status: 'pending' as const,
            claimDate: new Date().toISOString().split('T')[0]
        };
        setClaims([newClaim, ...claims]);
        alert(`청구서 [${newClaim.id}] 전송 완료!\n\n환자: ${patientName}\n총액: ₩${totalAmount.toLocaleString()}\n본인부담금: ₩${selfPay.toLocaleString()}`);
        setPatientName('');
        setInsuranceNo('');
        setServices([]);
    };

    return (
        <div className="space-y-4">
            {/* 비용 요약 */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-sm text-slate-500">진료비 총액</p>
                    <p className="text-3xl font-bold text-slate-700">₩{totalAmount.toLocaleString()}</p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                    <p className="text-sm text-green-600">건강보험 부담</p>
                    <p className="text-3xl font-bold text-green-700">₩{insuranceCover.toLocaleString()}</p>
                    <p className="text-xs text-green-500 mt-1">{totalAmount > 0 ? Math.round(insuranceCover / totalAmount * 100) : 0}% 적용</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                    <p className="text-sm text-blue-600">본인부담금</p>
                    <p className="text-3xl font-bold text-blue-700">₩{selfPay.toLocaleString()}</p>
                </div>
            </div>

            {/* 청구서 작성 */}
            <div className="bg-white rounded-xl border p-6 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">🏦 보험 청구서 작성</h3>

                {/* 환자 정보 */}
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">환자명 *</label>
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="환자명" value={patientName} onChange={e => setPatientName(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">건강보험번호</label>
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="12345678" value={insuranceNo} onChange={e => setInsuranceNo(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">진료일</label>
                        <input type="date" className="w-full px-4 py-2 border rounded-lg" value={visitDate} onChange={e => setVisitDate(e.target.value)} />
                    </div>
                </div>

                {/* 자주 사용하는 항목 */}
                <div>
                    <label className="block text-sm font-medium mb-2">빠른 추가</label>
                    <div className="flex flex-wrap gap-2">
                        {commonServices.map((s, i) => (
                            <button key={i} onClick={() => addService(s)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm">
                                + {s.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 진료 항목 */}
                <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-100">
                            <tr>
                                <th className="p-2 text-left">항목명</th>
                                <th className="p-2 text-center w-24">코드</th>
                                <th className="p-2 text-right w-28">금액</th>
                                <th className="p-2 text-center w-20">보험</th>
                                <th className="p-2 text-right w-28">보험부담</th>
                                <th className="p-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {services.map(s => (
                                <tr key={s.id} className="border-t">
                                    <td className="p-2">{s.name}</td>
                                    <td className="p-2 text-center font-mono text-xs">{s.code}</td>
                                    <td className="p-2 text-right">₩{s.price.toLocaleString()}</td>
                                    <td className="p-2 text-center">{s.coverageRate}%</td>
                                    <td className="p-2 text-right text-green-600">₩{Math.round(s.price * s.coverageRate / 100).toLocaleString()}</td>
                                    <td className="p-2"><button onClick={() => removeService(s.id)} className="text-red-500 hover:text-red-700">✕</button></td>
                                </tr>
                            ))}
                            {services.length === 0 && (
                                <tr><td colSpan={6} className="p-4 text-center text-slate-400">진료 항목을 추가하세요</td></tr>
                            )}
                        </tbody>
                        <tfoot className="bg-slate-50 font-medium">
                            <tr className="border-t">
                                <td colSpan={2} className="p-2">합계</td>
                                <td className="p-2 text-right">₩{totalAmount.toLocaleString()}</td>
                                <td></td>
                                <td className="p-2 text-right text-green-600">₩{insuranceCover.toLocaleString()}</td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* 커스텀 항목 추가 */}
                <div className="flex gap-2">
                    <input type="text" className="flex-1 px-3 py-2 border rounded-lg text-sm" placeholder="항목명" value={newServiceName} onChange={e => setNewServiceName(e.target.value)} />
                    <input type="number" className="w-32 px-3 py-2 border rounded-lg text-sm" placeholder="금액" value={newServicePrice || ''} onChange={e => setNewServicePrice(Number(e.target.value))} />
                    <button onClick={() => addService()} className="px-4 py-2 bg-slate-600 text-white rounded-lg text-sm hover:bg-slate-700">추가</button>
                </div>

                {/* 액션 버튼 */}
                <div className="flex gap-4">
                    <button onClick={() => {
                        generateReportPDF({
                            title: '보험 청구서',
                            sections: [
                                { heading: '환자 정보', content: `환자명: ${patientName}\n보험번호: ${insuranceNo}\n진료일: ${visitDate}` },
                                { heading: '진료 내역', content: services.map(s => `${s.name}: ₩${s.price.toLocaleString()}`).join('\n') },
                                { heading: '비용 요약', content: `총액: ₩${totalAmount.toLocaleString()}\n보험부담: ₩${insuranceCover.toLocaleString()}\n본인부담: ₩${selfPay.toLocaleString()}` }
                            ]
                        });
                    }} className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">📤 청구서 전송</button>
                    <button onClick={() => {
                        generateReceiptPDF({
                            totalAmount,
                            insuranceCover,
                            selfPay,
                            items: services.map(s => ({ name: s.name, price: s.price }))
                        });
                    }} className="flex-1 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700">🖨️ 영수증 출력</button>
                    <button onClick={submitClaim} className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">✅ 청구 제출</button>
                </div>
            </div>

            {/* 청구 이력 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">📋 청구 이력</h4>
                <div className="space-y-2">
                    {claims.map(c => (
                        <div key={c.id} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className="font-mono text-sm text-slate-500">{c.id}</span>
                                <span className="font-medium">{c.patient}</span>
                                <span className="text-sm text-slate-500">₩{c.total.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-1 rounded text-xs ${c.status === 'approved' ? 'bg-green-100 text-green-700' : c.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                    {c.status === 'approved' ? '승인' : c.status === 'pending' ? '심사 중' : '반려'}
                                </span>
                                <span className="text-xs text-slate-400">{c.claimDate}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default InsuranceLinkFeature;
