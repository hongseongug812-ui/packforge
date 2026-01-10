import { useState } from 'react';

interface PartnerHospital {
    id: string;
    name: string;
    phone: string;
    distance: string;
    address: string;
    is24h: boolean;
}

const VetConnectFeature = () => {
    const [hospitals] = useState<PartnerHospital[]>([
        { id: '1', name: '해피펫 동물병원', phone: '02-1234-5678', distance: '0.5km', address: '서울시 강남구 역삼동 123', is24h: false },
        { id: '2', name: '24시 펫케어', phone: '02-9876-5432', distance: '1.2km', address: '서울시 강남구 삼성동 456', is24h: true },
        { id: '3', name: '스마트 동물병원', phone: '02-5555-1234', distance: '2.0km', address: '서울시 서초구 반포동 789', is24h: false },
    ]);

    const callHospital = (phone: string, name: string) => {
        alert(`${name}에 전화 연결 중...\n전화번호: ${phone}`);
    };

    return (
        <div className="space-y-4">
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-6 text-white">
                <h3 className="text-xl font-semibold mb-2">🏥 제휴 동물병원</h3>
                <p className="text-purple-100">가까운 동물병원에 바로 연결하세요</p>
            </div>
            <div className="space-y-3">
                {hospitals.map(h => (
                    <div key={h.id} className="bg-white rounded-xl border p-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h4 className="font-semibold">{h.name}</h4>
                                    {h.is24h && <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-full">24시</span>}
                                </div>
                                <p className="text-sm text-slate-500">{h.address}</p>
                                <p className="text-sm text-slate-400">📍 {h.distance}</p>
                            </div>
                            <button onClick={() => callHospital(h.phone, h.name)} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm">📞 전화</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default VetConnectFeature;
