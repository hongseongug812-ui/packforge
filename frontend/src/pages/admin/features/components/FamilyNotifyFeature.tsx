import { useState } from 'react';

// Modal Component
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-[500px] max-w-[90vw]">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>
                {children}
            </div>
        </div>
    );
};

const FamilyNotifyFeature = () => {
    const [guardians, setGuardians] = useState([
        { id: '1', name: '김철수', relation: '아들', phone: '010-1234-5678', email: 'son@example.com', sms: true, emailEnabled: true, lastNotified: null as string | null },
        { id: '2', name: '김영미', relation: '딸', phone: '010-9876-5432', email: 'daughter@example.com', sms: true, emailEnabled: false, lastNotified: null as string | null },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSendingModal, setIsSendingModal] = useState(false);
    const [sendingTo, setSendingTo] = useState<string | null>(null);
    const [sendingStatus, setSendingStatus] = useState<'sending' | 'success' | 'idle'>('idle');
    const [notificationMessage, setNotificationMessage] = useState('케어 서비스가 완료되었습니다. 어머니 건강 상태 양호합니다.');
    const [newGuardian, setNewGuardian] = useState({ name: '', relation: '', phone: '', email: '' });

    const handleAdd = () => {
        if (!newGuardian.name || !newGuardian.phone) return;
        setGuardians([...guardians, {
            id: Date.now().toString(),
            ...newGuardian,
            sms: true,
            emailEnabled: false,
            lastNotified: null
        }]);
        setIsModalOpen(false);
        setNewGuardian({ name: '', relation: '', phone: '', email: '' });
    };

    const toggleSetting = (id: string, field: 'sms' | 'emailEnabled') => {
        setGuardians(guardians.map(g => g.id === id ? { ...g, [field]: !g[field] } : g));
    };

    const deleteGuardian = (id: string) => {
        if (confirm('이 보호자를 삭제하시겠습니까?')) {
            setGuardians(guardians.filter(g => g.id !== id));
        }
    };

    const sendNotification = async (guardian: typeof guardians[0]) => {
        setSendingTo(guardian.id);
        setIsSendingModal(true);
        setSendingStatus('sending');

        await new Promise(resolve => setTimeout(resolve, 2000));

        const now = new Date().toLocaleString('ko-KR');
        setGuardians(guardians.map(g =>
            g.id === guardian.id ? { ...g, lastNotified: now } : g
        ));

        setSendingStatus('success');

        setTimeout(() => {
            setIsSendingModal(false);
            setSendingTo(null);
            setSendingStatus('idle');
        }, 1500);
    };

    const sendToAll = async () => {
        for (const guardian of guardians) {
            await sendNotification(guardian);
        }
    };

    const currentGuardian = guardians.find(g => g.id === sendingTo);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">👨‍👩‍👧 보호자 알림 설정</h3>
                <div className="flex gap-2">
                    <button onClick={sendToAll} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">📤 전체 발송</button>
                    <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">+ 보호자 추가</button>
                </div>
            </div>

            <div className="bg-white rounded-xl border p-4">
                <label className="block text-sm font-medium mb-2">📝 알림 메시지 템플릿</label>
                <textarea
                    value={notificationMessage}
                    onChange={(e) => setNotificationMessage(e.target.value)}
                    className="w-full px-4 py-3 border rounded-lg resize-none"
                    rows={2}
                    placeholder="보호자에게 전송할 메시지를 입력하세요..."
                />
            </div>

            <div className="bg-white rounded-xl border p-4 space-y-4">
                {guardians.map(g => (
                    <div key={g.id} className="p-4 bg-slate-50 rounded-lg">
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <p className="font-medium">{g.name} <span className="text-slate-500">({g.relation})</span></p>
                                <p className="text-sm text-slate-500">📱 {g.phone}</p>
                                {g.email && <p className="text-sm text-slate-500">✉️ {g.email}</p>}
                                {g.lastNotified && (
                                    <p className="text-xs text-green-600 mt-1">✓ 마지막 전송: {g.lastNotified}</p>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => sendNotification(g)} className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">알림 전송</button>
                                <button onClick={() => deleteGuardian(g.id)} className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg" title="삭제">🗑️</button>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={g.sms} onChange={() => toggleSetting(g.id, 'sms')} className="rounded w-4 h-4" />
                                <span className="text-sm">SMS</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={g.emailEnabled} onChange={() => toggleSetting(g.id, 'emailEnabled')} className="rounded w-4 h-4" />
                                <span className="text-sm">이메일</span>
                            </label>
                        </div>
                    </div>
                ))}
                {guardians.length === 0 && (
                    <div className="text-center py-8 text-slate-400">등록된 보호자가 없습니다. 보호자를 추가해주세요.</div>
                )}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="보호자 추가">
                <div className="space-y-4">
                    <input type="text" placeholder="이름" className="w-full px-4 py-2 border rounded-lg" value={newGuardian.name} onChange={e => setNewGuardian({ ...newGuardian, name: e.target.value })} />
                    <input type="text" placeholder="관계 (예: 아들, 딸, 배우자)" className="w-full px-4 py-2 border rounded-lg" value={newGuardian.relation} onChange={e => setNewGuardian({ ...newGuardian, relation: e.target.value })} />
                    <input type="text" placeholder="전화번호" className="w-full px-4 py-2 border rounded-lg" value={newGuardian.phone} onChange={e => setNewGuardian({ ...newGuardian, phone: e.target.value })} />
                    <input type="email" placeholder="이메일 (선택)" className="w-full px-4 py-2 border rounded-lg" value={newGuardian.email} onChange={e => setNewGuardian({ ...newGuardian, email: e.target.value })} />
                    <div className="flex gap-2">
                        <button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg hover:bg-slate-50">취소</button>
                        <button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">추가</button>
                    </div>
                </div>
            </Modal>

            {isSendingModal && currentGuardian && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-8 w-full max-w-sm mx-4 text-center">
                        {sendingStatus === 'sending' ? (
                            <>
                                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <h3 className="text-lg font-semibold mb-2">알림 전송 중...</h3>
                                <p className="text-slate-500">{currentGuardian.name}님에게 전송 중</p>
                                <div className="mt-4 space-y-2 text-sm text-slate-600">
                                    {currentGuardian.sms && <p>📱 SMS: {currentGuardian.phone}</p>}
                                    {currentGuardian.emailEnabled && <p>✉️ 이메일: {currentGuardian.email}</p>}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">✓</div>
                                <h3 className="text-lg font-semibold text-green-600 mb-2">전송 완료!</h3>
                                <p className="text-slate-500">{currentGuardian.name}님에게 알림을 전송했습니다.</p>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default FamilyNotifyFeature;
