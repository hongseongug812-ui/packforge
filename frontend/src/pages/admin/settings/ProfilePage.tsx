import { useState } from 'react';
import { Camera, Save, Check, Crown, Zap, Building2, Rocket } from 'lucide-react';
import AdminLayout from '../../../components/layout/AdminLayout';
import { useAuthStore } from '../../../store/useAuthStore';

// 구독 플랜 정의
const subscriptionPlans = [
    {
        id: 'free',
        name: 'Free',
        price: 0,
        icon: Zap,
        color: 'slate',
        bgGradient: 'from-slate-100 to-slate-200',
        description: '시작하기 좋은 무료 플랜',
        features: [
            '템플릿 팩 2개 사용',
            '월 50건 티켓 처리',
            '기본 리포트',
            '이메일 지원',
        ],
        limitations: [
            '추가 기능 제한',
            'API 연동 불가',
            '워터마크 포함',
        ],
    },
    {
        id: 'starter',
        name: 'Starter',
        price: 29000,
        icon: Rocket,
        color: 'blue',
        bgGradient: 'from-blue-500 to-blue-600',
        popular: false,
        description: '소규모 팀에 적합',
        features: [
            '템플릿 팩 4개 사용',
            '월 200건 티켓 처리',
            '기본 + 고급 리포트',
            '우선 이메일 지원',
            '일부 추가 기능',
            '워터마크 제거',
        ],
        limitations: [
            'API 연동 제한적',
        ],
    },
    {
        id: 'professional',
        name: 'Professional',
        price: 79000,
        icon: Crown,
        color: 'purple',
        bgGradient: 'from-purple-500 to-purple-600',
        popular: true,
        description: '성장하는 비즈니스를 위한 선택',
        features: [
            '모든 템플릿 팩 무제한',
            '월 1,000건 티켓 처리',
            '커스텀 리포트 생성',
            '24시간 채팅 지원',
            '모든 추가 기능 사용',
            '전체 API 연동',
            '팀 멤버 10명',
            '화이트라벨링',
        ],
        limitations: [],
    },
    {
        id: 'enterprise',
        name: 'Enterprise',
        price: 199000,
        icon: Building2,
        color: 'amber',
        bgGradient: 'from-amber-500 to-orange-500',
        description: '대규모 조직을 위한 맞춤 솔루션',
        features: [
            '모든 Pro 기능 포함',
            '무제한 티켓 처리',
            '전담 계정 매니저',
            '온프레미스 설치 옵션',
            'SLA 99.9% 보장',
            '맞춤 기능 개발',
            '무제한 팀 멤버',
            '보안 감사 리포트',
            '온보딩 교육',
        ],
        limitations: [],
    },
];

export default function ProfilePage() {
    const { user } = useAuthStore();
    const [formData, setFormData] = useState({
        name: user?.name || 'Admin User',
        email: user?.email || 'admin@company.com',
        phone: '010-1234-5678',
        department: '관리팀',
        position: '대표',
    });
    const [saved, setSaved] = useState(false);
    const [currentPlan, setCurrentPlan] = useState('free');
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setSaved(false);
    };

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handlePlanSelect = (planId: string) => {
        if (planId === currentPlan) return;
        setSelectedPlan(planId);
        setShowUpgradeModal(true);
    };

    const handleConfirmUpgrade = () => {
        if (selectedPlan) {
            setCurrentPlan(selectedPlan);
            setShowUpgradeModal(false);
            setSelectedPlan(null);
        }
    };

    const currentPlanData = subscriptionPlans.find(p => p.id === currentPlan);

    return (
        <AdminLayout title="내 프로필" subtitle="개인 정보 및 구독을 관리합니다">
            <div className="space-y-8">
                {/* Current Plan Banner */}
                <div className={`bg-gradient-to-r ${currentPlanData?.bgGradient} rounded-2xl p-6 text-white shadow-lg`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {currentPlanData && <currentPlanData.icon className="w-10 h-10" />}
                            <div>
                                <p className="text-white/80 text-sm">현재 구독 플랜</p>
                                <h2 className="text-2xl font-bold">{currentPlanData?.name}</h2>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-3xl font-bold">
                                ₩{currentPlanData?.price.toLocaleString()}
                                <span className="text-lg font-normal opacity-80">/월</span>
                            </p>
                            <p className="text-white/80 text-sm">다음 결제일: 2026년 2월 8일</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-8">
                    {/* Left Column - Profile */}
                    <div className="col-span-1 space-y-6">
                        {/* Profile Header */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                            <div className="flex flex-col items-center text-center">
                                <div className="relative mb-4">
                                    <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                                        {formData.name[0]}
                                    </div>
                                    <button className="absolute bottom-0 right-0 w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-50 shadow-sm">
                                        <Camera className="w-4 h-4" />
                                    </button>
                                </div>
                                <h2 className="text-xl font-bold text-slate-800">{formData.name}</h2>
                                <p className="text-slate-500">{formData.position} · {formData.department}</p>
                                <p className="text-sm text-slate-400 mt-1">{user?.company || 'PackForge Demo'}</p>
                            </div>
                        </div>

                        {/* Profile Form */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-slate-800 mb-4">기본 정보</h3>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">이름</label>
                                    <input type="text" name="name" value={formData.name} onChange={handleChange}
                                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">이메일</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleChange}
                                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">전화번호</label>
                                    <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
                                </div>
                                <button onClick={handleSave}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm">
                                    <Save className="w-4 h-4" />
                                    저장하기
                                </button>
                                {saved && <p className="text-green-600 text-sm text-center">✓ 저장되었습니다</p>}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Subscription Plans */}
                    <div className="col-span-2">
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800">구독 플랜</h3>
                                    <p className="text-sm text-slate-500">비즈니스에 맞는 플랜을 선택하세요</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {subscriptionPlans.map(plan => {
                                    const Icon = plan.icon;
                                    const isCurrentPlan = currentPlan === plan.id;

                                    return (
                                        <div
                                            key={plan.id}
                                            className={`relative rounded-xl border-2 p-5 transition-all ${isCurrentPlan
                                                    ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-200'
                                                    : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                                                }`}
                                        >
                                            {plan.popular && (
                                                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                                    <span className="px-3 py-1 bg-purple-600 text-white text-xs font-bold rounded-full">
                                                        인기
                                                    </span>
                                                </div>
                                            )}
                                            {isCurrentPlan && (
                                                <div className="absolute -top-3 right-4">
                                                    <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full">
                                                        현재 플랜
                                                    </span>
                                                </div>
                                            )}

                                            <div className="flex items-center gap-3 mb-3">
                                                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${plan.bgGradient} flex items-center justify-center`}>
                                                    <Icon className="w-5 h-5 text-white" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-slate-800">{plan.name}</h4>
                                                    <p className="text-xs text-slate-500">{plan.description}</p>
                                                </div>
                                            </div>

                                            <div className="mb-4">
                                                <span className="text-2xl font-bold text-slate-800">
                                                    ₩{plan.price.toLocaleString()}
                                                </span>
                                                <span className="text-slate-500 text-sm">/월</span>
                                            </div>

                                            <ul className="space-y-2 mb-4 text-sm">
                                                {plan.features.slice(0, 5).map((feature, i) => (
                                                    <li key={i} className="flex items-start gap-2">
                                                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                                        <span className="text-slate-600">{feature}</span>
                                                    </li>
                                                ))}
                                                {plan.features.length > 5 && (
                                                    <li className="text-slate-400 text-xs pl-6">
                                                        +{plan.features.length - 5}개 더 보기
                                                    </li>
                                                )}
                                            </ul>

                                            <button
                                                onClick={() => handlePlanSelect(plan.id)}
                                                disabled={isCurrentPlan}
                                                className={`w-full py-2 rounded-lg font-medium text-sm transition-colors ${isCurrentPlan
                                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                                        : plan.id === 'professional'
                                                            ? 'bg-purple-600 text-white hover:bg-purple-700'
                                                            : 'bg-slate-800 text-white hover:bg-slate-900'
                                                    }`}
                                            >
                                                {isCurrentPlan ? '현재 사용 중' : subscriptionPlans.findIndex(p => p.id === plan.id) > subscriptionPlans.findIndex(p => p.id === currentPlan) ? '업그레이드' : '다운그레이드'}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-6 p-4 bg-slate-50 rounded-lg">
                                <p className="text-sm text-slate-600">
                                    💡 <strong>팁:</strong> Professional 플랜으로 업그레이드하면 모든 템플릿 팩과 추가 기능을 무제한으로 사용할 수 있습니다.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Upgrade/Downgrade Modal */}
            {showUpgradeModal && selectedPlan && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                        <h3 className="text-xl font-bold text-slate-800 mb-2">
                            플랜 변경 확인
                        </h3>
                        <p className="text-slate-600 mb-6">
                            <strong>{currentPlanData?.name}</strong>에서{' '}
                            <strong>{subscriptionPlans.find(p => p.id === selectedPlan)?.name}</strong>
                            (으)로 변경하시겠습니까?
                        </p>

                        <div className="p-4 bg-slate-50 rounded-lg mb-6">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600">새 월 요금</span>
                                <span className="text-xl font-bold text-slate-800">
                                    ₩{subscriptionPlans.find(p => p.id === selectedPlan)?.price.toLocaleString()}/월
                                </span>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowUpgradeModal(false)}
                                className="flex-1 px-4 py-3 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleConfirmUpgrade}
                                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                            >
                                변경하기
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
