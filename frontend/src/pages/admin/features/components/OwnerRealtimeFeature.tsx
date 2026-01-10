import { useState } from 'react';

const OwnerRealtimeFeature = () => {
    const [selectedPet, setSelectedPet] = useState('코코');
    const [customMessage, setCustomMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const pets = ['코코', '뽀삐', '초코'];

    const sendNotification = async (message: string) => {
        setIsSending(true);
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsSending(false);
        alert(`알림 전송 완료!\n\n반려견: ${selectedPet}\n메시지: ${message}`);
    };

    const quickMessages = [
        { icon: '🍖', text: '식사 완료' },
        { icon: '💊', text: '약 투여 완료' },
        { icon: '🚶', text: '산책 중' },
        { icon: '😴', text: '낮잠 중' },
    ];

    return (
        <div className="space-y-4">
            <div className="bg-white rounded-xl border p-4">
                <h3 className="font-semibold mb-3">🐕 반려견 선택</h3>
                <div className="flex gap-2">
                    {pets.map(pet => (
                        <button key={pet} onClick={() => setSelectedPet(pet)} className={`px-4 py-2 rounded-lg ${selectedPet === pet ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>{pet}</button>
                    ))}
                </div>
            </div>
            <div className="bg-white rounded-xl border p-4">
                <h3 className="font-semibold mb-3">⚡ 빠른 알림</h3>
                <div className="grid grid-cols-2 gap-2">
                    {quickMessages.map(msg => (
                        <button key={msg.text} onClick={() => sendNotification(`${selectedPet}: ${msg.text}`)} disabled={isSending} className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 disabled:opacity-50">
                            <span className="text-2xl">{msg.icon}</span>
                            <p className="text-sm mt-1">{msg.text}</p>
                        </button>
                    ))}
                </div>
            </div>
            <div className="bg-white rounded-xl border p-4">
                <h3 className="font-semibold mb-3">✍️ 커스텀 메시지</h3>
                <textarea className="w-full px-4 py-2 border rounded-lg" rows={3} placeholder="보호자에게 전달할 메시지를 입력하세요..." value={customMessage} onChange={e => setCustomMessage(e.target.value)} />
                <button onClick={() => { sendNotification(customMessage); setCustomMessage(''); }} disabled={isSending || !customMessage} className="w-full mt-2 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50">
                    {isSending ? '전송 중...' : '📤 전송'}
                </button>
            </div>
        </div>
    );
};

export default OwnerRealtimeFeature;
