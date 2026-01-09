import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Shield, ArrowRight, Building2, Mail, Lock } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

const planLabels: Record<string, string> = {
    starter: '스타터 플랜',
    growth: '그로스 플랜',
    scale: '엔터프라이즈 플랜',
};

export default function SignupPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const selectedPlan = searchParams.get('plan') || 'starter';

    const { signup } = useAuthStore();

    const [companyName, setCompanyName] = useState('');
    const [adminEmail, setAdminEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!companyName || !adminEmail || !password) {
            setError('모든 필드를 입력해주세요.');
            return;
        }

        setLoading(true);

        try {
            const success = await signup({
                companyName,
                adminEmail,
                password,
                plan: selectedPlan,
            });

            if (success) {
                navigate('/admin');
            }
        } catch {
            setError('회원가입에 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Testimonial */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 to-blue-900 p-12 flex-col justify-between">
                <div>
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-white">PackForge</span>
                    </Link>
                </div>

                <div className="max-w-md">
                    <blockquote className="text-2xl font-medium text-white leading-relaxed mb-8">
                        "PackForge 덕분에 직원 관리와 정산 업무 시간이 70% 줄었습니다.
                        이제 진짜 중요한 일에 집중할 수 있게 되었어요."
                    </blockquote>
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                            김
                        </div>
                        <div>
                            <p className="text-white font-medium">김성준</p>
                            <p className="text-blue-300 text-sm">클린홈 서비스 대표</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-8 text-center">
                    <div>
                        <p className="text-3xl font-bold text-white">500+</p>
                        <p className="text-blue-300 text-sm">활성 기업</p>
                    </div>
                    <div>
                        <p className="text-3xl font-bold text-white">10K+</p>
                        <p className="text-blue-300 text-sm">관리 직원</p>
                    </div>
                    <div>
                        <p className="text-3xl font-bold text-white">99.9%</p>
                        <p className="text-blue-300 text-sm">가동률</p>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="lg:hidden mb-8">
                        <Link to="/" className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                                <Shield className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold text-gray-900">PackForge</span>
                        </Link>
                    </div>

                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">계정 만들기</h1>
                        <p className="text-gray-500">
                            14일 무료 체험으로 시작하세요. 신용카드가 필요하지 않습니다.
                        </p>
                    </div>

                    {/* Selected Plan Badge */}
                    <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <p className="text-sm text-blue-600 font-medium">선택한 플랜</p>
                        <p className="text-lg font-bold text-blue-900">
                            {planLabels[selectedPlan] || '스타터 플랜'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                회사명 *
                            </label>
                            <div className="relative">
                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={companyName}
                                    onChange={e => setCompanyName(e.target.value)}
                                    placeholder="예: 클린홈 서비스"
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                관리자 이메일 *
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="email"
                                    value={adminEmail}
                                    onChange={e => setAdminEmail(e.target.value)}
                                    placeholder="admin@company.com"
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                비밀번호 *
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="8자 이상 입력하세요"
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? '처리 중...' : '계정 만들기'}
                            {!loading && <ArrowRight className="w-5 h-5" />}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-gray-500 text-sm">
                        이미 계정이 있으신가요?{' '}
                        <Link to="/auth/login" className="text-blue-600 font-medium hover:underline">
                            로그인
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
