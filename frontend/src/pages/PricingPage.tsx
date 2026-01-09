import { Link } from 'react-router-dom';
import { Check, Shield, Star, Zap } from 'lucide-react';

interface PlanFeature {
    text: string;
    included: boolean;
}

interface Plan {
    name: string;
    nameKo: string;
    price: string;
    priceNote: string;
    users: string;
    features: PlanFeature[];
    highlighted: boolean;
    buttonText: string;
    icon: typeof Star;
    planKey: string;
}

const plans: Plan[] = [
    {
        name: 'Starter',
        nameKo: '스타터',
        price: '₩99,000',
        priceNote: '월',
        users: '최대 5명',
        features: [
            { text: '기본 대시보드', included: true },
            { text: '직원 관리 (5명)', included: true },
            { text: '티켓 관리', included: true },
            { text: '기본 리포트', included: true },
            { text: '이메일 지원', included: true },
            { text: 'PDF 브랜딩', included: false },
            { text: '자동 검증', included: false },
            { text: 'SSO 연동', included: false },
        ],
        highlighted: false,
        buttonText: '시작하기',
        icon: Star,
        planKey: 'starter',
    },
    {
        name: 'Growth',
        nameKo: '그로스',
        price: '₩199,000',
        priceNote: '월',
        users: '최대 15명',
        features: [
            { text: '기본 대시보드', included: true },
            { text: '직원 관리 (15명)', included: true },
            { text: '티켓 관리', included: true },
            { text: '고급 리포트', included: true },
            { text: '우선 지원', included: true },
            { text: 'PDF 브랜딩', included: true },
            { text: '자동 검증', included: true },
            { text: 'SSO 연동', included: false },
        ],
        highlighted: true,
        buttonText: '가장 인기',
        icon: Zap,
        planKey: 'growth',
    },
    {
        name: 'Scale',
        nameKo: '엔터프라이즈',
        price: '문의',
        priceNote: '',
        users: '30명 이상',
        features: [
            { text: '기본 대시보드', included: true },
            { text: '무제한 직원', included: true },
            { text: '티켓 관리', included: true },
            { text: '맞춤 리포트', included: true },
            { text: '전담 매니저', included: true },
            { text: 'PDF 브랜딩', included: true },
            { text: '자동 검증', included: true },
            { text: 'SSO 연동', included: true },
        ],
        highlighted: false,
        buttonText: '문의하기',
        icon: Shield,
        planKey: 'scale',
    },
];

export default function PricingPage() {
    return (
        <div className="min-h-screen bg-slate-900 text-white">
            {/* Header */}
            <header className="border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold">PackForge</span>
                    </Link>
                    <nav className="flex items-center gap-6">
                        <Link to="/" className="text-slate-400 hover:text-white transition-colors">
                            홈
                        </Link>
                        <Link
                            to="/admin"
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            시작하기
                        </Link>
                    </nav>
                </div>
            </header>

            {/* Hero */}
            <section className="py-16 px-6 text-center">
                <div className="inline-block px-4 py-1 bg-blue-600/20 text-blue-400 rounded-full text-sm font-medium mb-6">
                    💰 심플한 요금제
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold mb-4">
                    비즈니스 규모에 맞는 플랜을 선택하세요
                </h1>
                <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                    모든 플랜에 14일 무료 체험 기간이 포함됩니다. 언제든지 취소 가능합니다.
                </p>
            </section>

            {/* Pricing Cards */}
            <section className="pb-24 px-6">
                <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
                    {plans.map(plan => {
                        const Icon = plan.icon;
                        return (
                            <div
                                key={plan.planKey}
                                className={`relative rounded-2xl p-8 border ${plan.highlighted
                                        ? 'bg-gradient-to-b from-blue-600/20 to-slate-800 border-blue-500'
                                        : 'bg-slate-800 border-slate-700'
                                    }`}
                            >
                                {/* Best Value Badge */}
                                {plan.highlighted && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-blue-600 text-white text-sm font-medium rounded-full">
                                        Best Value
                                    </div>
                                )}

                                {/* Plan Header */}
                                <div className="text-center mb-8">
                                    <div
                                        className={`w-14 h-14 mx-auto rounded-xl flex items-center justify-center mb-4 ${plan.highlighted ? 'bg-blue-600' : 'bg-slate-700'
                                            }`}
                                    >
                                        <Icon className="w-7 h-7 text-white" />
                                    </div>
                                    <h3 className="text-sm text-slate-400 mb-1">{plan.name}</h3>
                                    <p className="text-2xl font-bold text-white">{plan.nameKo}</p>
                                </div>

                                {/* Price */}
                                <div className="text-center mb-6">
                                    <div className="flex items-baseline justify-center gap-1">
                                        <span className="text-4xl font-bold text-white">{plan.price}</span>
                                        {plan.priceNote && (
                                            <span className="text-slate-400">/{plan.priceNote}</span>
                                        )}
                                    </div>
                                    <p className="text-slate-500 mt-2">{plan.users}</p>
                                </div>

                                {/* Features */}
                                <ul className="space-y-3 mb-8">
                                    {plan.features.map((feature, i) => (
                                        <li
                                            key={i}
                                            className={`flex items-center gap-3 text-sm ${feature.included ? 'text-slate-300' : 'text-slate-600'
                                                }`}
                                        >
                                            <div
                                                className={`w-5 h-5 rounded-full flex items-center justify-center ${feature.included
                                                        ? plan.highlighted
                                                            ? 'bg-blue-600/30 text-blue-400'
                                                            : 'bg-green-600/30 text-green-400'
                                                        : 'bg-slate-700 text-slate-600'
                                                    }`}
                                            >
                                                <Check className="w-3 h-3" />
                                            </div>
                                            <span className={!feature.included ? 'line-through' : ''}>
                                                {feature.text}
                                            </span>
                                        </li>
                                    ))}
                                </ul>

                                {/* CTA Button */}
                                <Link
                                    to={`/auth/signup?plan=${plan.planKey}`}
                                    className={`block w-full py-3 px-4 text-center font-semibold rounded-xl transition-all ${plan.highlighted
                                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/30'
                                            : 'bg-slate-700 text-white hover:bg-slate-600'
                                        }`}
                                >
                                    {plan.buttonText}
                                </Link>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-16 px-6 bg-slate-800/50 border-t border-slate-700">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-2xl font-bold text-center mb-8">자주 묻는 질문</h2>
                    <div className="space-y-4">
                        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                            <h4 className="font-semibold mb-2">플랜을 변경할 수 있나요?</h4>
                            <p className="text-slate-400 text-sm">
                                네, 언제든지 상위 플랜으로 업그레이드하거나 하위 플랜으로 다운그레이드할 수 있습니다.
                                변경 사항은 다음 결제일부터 적용됩니다.
                            </p>
                        </div>
                        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                            <h4 className="font-semibold mb-2">취소 정책은 어떻게 되나요?</h4>
                            <p className="text-slate-400 text-sm">
                                언제든지 취소할 수 있으며, 남은 구독 기간 동안 서비스를 계속 이용할 수 있습니다.
                                위약금이나 추가 비용은 없습니다.
                            </p>
                        </div>
                        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                            <h4 className="font-semibold mb-2">엔터프라이즈 플랜은 무엇이 다른가요?</h4>
                            <p className="text-slate-400 text-sm">
                                무제한 사용자, SSO 연동, 맞춤 기능 개발, 전담 고객 성공 매니저가 포함됩니다.
                                자세한 내용은 영업팀에 문의해주세요.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-800 py-8 px-6">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Shield className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-slate-400">© 2026 PackForge. All rights reserved.</span>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link to="/" className="text-slate-500 hover:text-slate-300 text-sm transition-colors">
                            홈으로 돌아가기
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
