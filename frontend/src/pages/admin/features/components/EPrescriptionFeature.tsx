import { useState } from 'react';

// E-Prescription Feature - 전자처방전
interface Medication {
    id: string;
    name: string;
    genericName: string;
    dosage: string;
    unit: string;
    category: string;
}

interface PrescribedMed {
    medication: Medication;
    quantity: number;
    frequency: string;
    duration: number;
    instructions: string;
}

const EPrescriptionFeature = () => {
    const [patientName, setPatientName] = useState('');
    const [patientBirthDate, setPatientBirthDate] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [doctorName] = useState('홍길동 의사');
    const [licenseNo] = useState('의사면허 12345');
    const [selectedPharmacy, setSelectedPharmacy] = useState('');
    const [prescribedMeds, setPrescribedMeds] = useState<PrescribedMed[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showMedSearch, setShowMedSearch] = useState(false);

    const [history, setHistory] = useState<{ id: string; patient: string; date: string; meds: number; status: 'sent' | 'pending' | 'picked' }[]>([
        { id: 'RX-001', patient: '김환자', date: '2024-01-08', meds: 3, status: 'picked' },
        { id: 'RX-002', patient: '이환자', date: '2024-01-08', meds: 2, status: 'sent' },
        { id: 'RX-003', patient: '박환자', date: '2024-01-07', meds: 4, status: 'pending' },
    ]);

    const medications: Medication[] = [
        { id: '1', name: '타이레놀 정', genericName: '아세트아미노펜', dosage: '500mg', unit: '정', category: '해열진통제' },
        { id: '2', name: '아목시실린 캡슐', genericName: '아목시실린', dosage: '500mg', unit: '캡슐', category: '항생제' },
        { id: '3', name: '오메프라졸 캡슐', genericName: '오메프라졸', dosage: '20mg', unit: '캡슐', category: '위장약' },
        { id: '4', name: '로수바스타틴 정', genericName: '로수바스타틴', dosage: '10mg', unit: '정', category: '고지혈증' },
        { id: '5', name: '메트포르민 정', genericName: '메트포르민', dosage: '500mg', unit: '정', category: '당뇨약' },
        { id: '6', name: '암로디핀 정', genericName: '암로디핀', dosage: '5mg', unit: '정', category: '혈압약' },
        { id: '7', name: '클라리스로마이신 정', genericName: '클라리스로마이신', dosage: '250mg', unit: '정', category: '항생제' },
        { id: '8', name: '이부프로펜 정', genericName: '이부프로펜', dosage: '400mg', unit: '정', category: '해열진통제' },
    ];

    const [pharmacies, setPharmacies] = useState([
        { id: '1', name: '건강약국', address: '서울시 강남구 테헤란로 123', phone: '02-1234-5678' },
        { id: '2', name: '행복약국', address: '서울시 강남구 역삼동 456', phone: '02-2345-6789' },
        { id: '3', name: '미소약국', address: '서울시 서초구 서초동 789', phone: '02-3456-7890' },
    ]);
    const [showAddPharmacy, setShowAddPharmacy] = useState(false);
    const [newPharmacy, setNewPharmacy] = useState({ name: '', address: '', phone: '' });

    const addPharmacy = () => {
        if (!newPharmacy.name || !newPharmacy.address) {
            alert('약국명과 주소를 입력해주세요.');
            return;
        }
        const newId = Date.now().toString();
        setPharmacies([...pharmacies, { id: newId, ...newPharmacy }]);
        setSelectedPharmacy(newId);
        setNewPharmacy({ name: '', address: '', phone: '' });
        setShowAddPharmacy(false);
    };

    const frequencies = ['1일 1회', '1일 2회', '1일 3회', '식전', '식후', '취침 전', '필요시'];

    const filteredMeds = medications.filter(m =>
        m.name.includes(searchTerm) || m.genericName.includes(searchTerm) || m.category.includes(searchTerm)
    );

    const addMedication = (med: Medication) => {
        if (!prescribedMeds.find(p => p.medication.id === med.id)) {
            setPrescribedMeds([...prescribedMeds, {
                medication: med,
                quantity: 1,
                frequency: '1일 3회',
                duration: 7,
                instructions: '식후 30분'
            }]);
        }
        setShowMedSearch(false);
        setSearchTerm('');
    };

    const removeMedication = (medId: string) => {
        setPrescribedMeds(prescribedMeds.filter(p => p.medication.id !== medId));
    };

    const updateMed = (medId: string, field: keyof PrescribedMed, value: string | number) => {
        setPrescribedMeds(prescribedMeds.map(p =>
            p.medication.id === medId ? { ...p, [field]: value } : p
        ));
    };

    const sendPrescription = () => {
        if (!patientName || prescribedMeds.length === 0 || !selectedPharmacy) {
            alert('환자명, 처방 의약품, 약국을 모두 입력해주세요.');
            return;
        }
        const pharmacy = pharmacies.find(p => p.id === selectedPharmacy);
        const newId = `RX-${String(history.length + 1).padStart(3, '0')}`;
        setHistory([
            { id: newId, patient: patientName, date: new Date().toISOString().split('T')[0], meds: prescribedMeds.length, status: 'sent' },
            ...history
        ]);
        alert(`처방전 [${newId}]을 ${pharmacy?.name}에 전송했습니다!\n\n환자: ${patientName}\n의약품: ${prescribedMeds.length}종\n약국: ${pharmacy?.name} (${pharmacy?.phone})`);
        setPatientName('');
        setPatientBirthDate('');
        setDiagnosis('');
        setPrescribedMeds([]);
        setSelectedPharmacy('');
    };

    return (
        <div className="space-y-4">
            {/* 처방전 작성 */}
            <div className="bg-white rounded-xl border p-6 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">📝 전자처방전 발행</h3>

                {/* 환자 정보 */}
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">환자명 *</label>
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="환자명 입력" value={patientName} onChange={e => setPatientName(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">생년월일</label>
                        <input type="date" className="w-full px-4 py-2 border rounded-lg" value={patientBirthDate} onChange={e => setPatientBirthDate(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">진단명</label>
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="진단명 입력" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} />
                    </div>
                </div>

                {/* 처방의 정보 */}
                <div className="grid grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg">
                    <div className="text-sm"><span className="text-slate-500">처방의:</span> <span className="font-medium">{doctorName}</span></div>
                    <div className="text-sm"><span className="text-slate-500">면허번호:</span> <span className="font-medium">{licenseNo}</span></div>
                </div>

                {/* 의약품 검색 */}
                <div>
                    <label className="block text-sm font-medium mb-1">처방 의약품 *</label>
                    <div className="relative">
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="💊 의약품명 검색..."
                            value={searchTerm}
                            onChange={e => { setSearchTerm(e.target.value); setShowMedSearch(true); }}
                            onFocus={() => setShowMedSearch(true)} />
                        {showMedSearch && searchTerm && (
                            <div className="absolute top-full left-0 right-0 bg-white border rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto mt-1">
                                {filteredMeds.length > 0 ? filteredMeds.map(med => (
                                    <button key={med.id} onClick={() => addMedication(med)} className="w-full p-3 text-left hover:bg-blue-50 flex justify-between items-center">
                                        <div>
                                            <p className="font-medium">{med.name}</p>
                                            <p className="text-xs text-slate-500">{med.genericName} {med.dosage} | {med.category}</p>
                                        </div>
                                        <span className="text-blue-600 text-sm">+ 추가</span>
                                    </button>
                                )) : <p className="p-3 text-slate-500 text-sm">검색 결과 없음</p>}
                            </div>
                        )}
                    </div>
                </div>

                {/* 처방 목록 */}
                {prescribedMeds.length > 0 && (
                    <div className="border rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-100">
                                <tr>
                                    <th className="p-2 text-left">의약품명</th>
                                    <th className="p-2 text-center w-24">수량</th>
                                    <th className="p-2 text-center w-28">복용법</th>
                                    <th className="p-2 text-center w-20">일수</th>
                                    <th className="p-2 text-left">지시사항</th>
                                    <th className="p-2 w-10"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {prescribedMeds.map(p => (
                                    <tr key={p.medication.id} className="border-t">
                                        <td className="p-2">
                                            <p className="font-medium">{p.medication.name}</p>
                                            <p className="text-xs text-slate-500">{p.medication.dosage}</p>
                                        </td>
                                        <td className="p-2 text-center">
                                            <input type="number" className="w-16 px-2 py-1 border rounded text-center" min={1} value={p.quantity} onChange={e => updateMed(p.medication.id, 'quantity', Number(e.target.value))} />
                                        </td>
                                        <td className="p-2 text-center">
                                            <select className="w-24 px-2 py-1 border rounded" value={p.frequency} onChange={e => updateMed(p.medication.id, 'frequency', e.target.value)}>
                                                {frequencies.map(f => <option key={f} value={f}>{f}</option>)}
                                            </select>
                                        </td>
                                        <td className="p-2 text-center">
                                            <input type="number" className="w-14 px-2 py-1 border rounded text-center" min={1} value={p.duration} onChange={e => updateMed(p.medication.id, 'duration', Number(e.target.value))} />일
                                        </td>
                                        <td className="p-2">
                                            <input type="text" className="w-full px-2 py-1 border rounded text-sm" placeholder="지시사항" value={p.instructions} onChange={e => updateMed(p.medication.id, 'instructions', e.target.value)} />
                                        </td>
                                        <td className="p-2">
                                            <button onClick={() => removeMedication(p.medication.id)} className="text-red-500 hover:text-red-700">✕</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* 약국 선택 */}
                <div>
                    <label className="block text-sm font-medium mb-1">수령 약국 *</label>
                    <div className="flex gap-2">
                        <select className="flex-1 px-4 py-2 border rounded-lg" value={selectedPharmacy} onChange={e => setSelectedPharmacy(e.target.value)}>
                            <option value="">약국 선택...</option>
                            {pharmacies.map(p => <option key={p.id} value={p.id}>{p.name} - {p.address}</option>)}
                        </select>
                        <button onClick={() => setShowAddPharmacy(true)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm whitespace-nowrap">+ 약국 추가</button>
                    </div>
                </div>

                {/* 약국 추가 모달 */}
                {showAddPharmacy && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-xl p-6 w-[400px] space-y-4">
                            <div className="flex justify-between items-center">
                                <h4 className="font-semibold">🏥 새 약국 추가</h4>
                                <button onClick={() => setShowAddPharmacy(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">약국명 *</label>
                                <input type="text" className="w-full px-3 py-2 border rounded-lg" placeholder="예: 우리약국" value={newPharmacy.name} onChange={e => setNewPharmacy({ ...newPharmacy, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">주소 *</label>
                                <input type="text" className="w-full px-3 py-2 border rounded-lg" placeholder="예: 서울시 강남구 테헤란로 123" value={newPharmacy.address} onChange={e => setNewPharmacy({ ...newPharmacy, address: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">전화번호</label>
                                <input type="text" className="w-full px-3 py-2 border rounded-lg" placeholder="예: 02-1234-5678" value={newPharmacy.phone} onChange={e => setNewPharmacy({ ...newPharmacy, phone: e.target.value })} />
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setShowAddPharmacy(false)} className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg">취소</button>
                                <button onClick={addPharmacy} className="flex-1 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg">추가</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* 액션 버튼 */}
                <div className="flex gap-4">
                    <button onClick={() => alert(`처방전 미리보기\n\n환자: ${patientName}\n의약품: ${prescribedMeds.map(p => p.medication.name).join(', ')}\n처방의: ${doctorName}`)} className="flex-1 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700">🖨️ 미리보기/인쇄</button>
                    <button onClick={() => alert('처방전을 저장했습니다!')} className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">💾 저장</button>
                    <button onClick={sendPrescription} className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">📤 약국 전송</button>
                </div>
            </div>

            {/* 처방 이력 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">📋 최근 처방 이력</h4>
                <div className="space-y-2">
                    {history.map(h => (
                        <div key={h.id} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className="font-mono text-sm text-slate-500">{h.id}</span>
                                <span className="font-medium">{h.patient}</span>
                                <span className="text-sm text-slate-500">({h.meds}종)</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-1 rounded text-xs ${h.status === 'picked' ? 'bg-green-100 text-green-700' : h.status === 'sent' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {h.status === 'picked' ? '수령 완료' : h.status === 'sent' ? '전송 완료' : '대기 중'}
                                </span>
                                <span className="text-xs text-slate-400">{h.date}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default EPrescriptionFeature;
