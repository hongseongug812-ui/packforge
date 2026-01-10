import { useState } from 'react';
import VideoConferenceModal from '../../../../components/admin/VideoConferenceModal';

const TelemedicineFeature = () => {
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
    const callHistory = [
        { d: '2024-01-07', p: '김철수', t: '15분' },
        { d: '2024-01-05', p: '박영희', t: '20분' },
    ];

    return (
        <div className="space-y-4">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-8 text-white text-center">
                <div className="text-6xl mb-4">📹</div>
                <h3 className="text-xl font-semibold mb-2">원격 진료 연결</h3>
                <p className="text-blue-100 mb-6">화상 진료를 시작하려면 아래 버튼을 클릭하세요</p>
                <button
                    onClick={() => setIsVideoModalOpen(true)}
                    className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                >
                    화상 진료 시작
                </button>
            </div>
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-medium mb-3">📋 최근 원격 진료</h4>
                {callHistory.map(r => (
                    <div key={r.d} className="p-3 bg-slate-50 rounded-lg mb-2 flex justify-between items-center">
                        <div>
                            <span className="font-medium">{r.p}</span>
                            <span className="text-sm text-slate-500 ml-2">{r.d} • {r.t}</span>
                        </div>
                        <button
                            onClick={() => alert(`${r.p}님의 진료 기록을 봅니다`)}
                            className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded"
                        >
                            기록 보기
                        </button>
                    </div>
                ))}
            </div>
            <VideoConferenceModal
                isOpen={isVideoModalOpen}
                onClose={() => setIsVideoModalOpen(false)}
                participantName="홍길동 의사"
            />
        </div>
    );
};

export default TelemedicineFeature;
