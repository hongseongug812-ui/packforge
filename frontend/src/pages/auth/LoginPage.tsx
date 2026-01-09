import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, ArrowRight, Mail, Lock } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuthStore();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('이메일과 비밀번호를 입력해주세요.');
            return;
        }

        setLoading(true);

        try {
            const success = await login(email, password);

            if (success) {
                navigate('/admin');
            }
        } catch {
            setError('로그인에 실패했습니다.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Product Image */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 to-blue-900 p-12 flex-col justify-between">
                <div>
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-white">PackForge</span>
                    </Link>
                </div>

                <div className="flex-1 flex items-center justify-center">
                    {/* Dashboard Preview */}
                    <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden w-full max-w-lg">
                        <div className="bg-slate-900 px-4 py-3 flex items-center gap-2 border-b border-slate-700">
                            <div className="w-3 h-3 bg-red-500 rounded-full" />
                            <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                            <div className="w-3 h-3 bg-green-500 rounded-full" />
                            <div className="flex-1 text-center text-xs text-slate-500">
                                packforge.app/admin
                            </div>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-blue-600/20 rounded-lg p-4">
                                    <p className="text-blue-400 text-xs mb-1">매출</p>
                                    <p className="text-lg font-bold text-white">₩12.5M</p>
                                </div>
                                <div className="bg-green-600/20 rounded-lg p-4">
                                    <p className="text-green-400 text-xs mb-1">완료</p>
                                    <p className="text-lg font-bold text-white">248건</p>
                                </div>
                                <div className="bg-purple-600/20 rounded-lg p-4">
                                    <p className="text-purple-400 text-xs mb-1">직원</p>
                                    <p className="text-lg font-bold text-white">24명</p>
                                </div>
                            </div>
                            <div className="bg-slate-700/50 rounded-lg p-4 h-24 flex items-end gap-2">
                                {[50, 75, 35, 90, 60, 80, 45].map((h, i) => (
                                    <div
                                        key={i}
                                        className="flex-1 bg-blue-500 rounded-t"
                                        style={{ height: `${h}%` }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-center text-blue-300 text-sm">
                    서비스 기업을 위한 올인원 운영 솔루션
                </p>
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
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">다시 오셨군요!</h1>
                        <p className="text-gray-500">
                            계정에 로그인하여 대시보드에 접속하세요.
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
                                이메일
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="admin@company.com"
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    비밀번호
                                </label>
                                <a href="#" className="text-sm text-blue-600 hover:underline">
                                    비밀번호 찾기
                                </a>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? '로그인 중...' : '로그인'}
                            {!loading && <ArrowRight className="w-5 h-5" />}
                        </button>
                    </form>

                    {/* Demo Account Hint */}
                    <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <p className="text-sm text-gray-600">
                            <strong>테스트 계정:</strong> 아무 이메일/비밀번호로 로그인하세요.
                            Mock 데이터로 테스트됩니다.
                        </p>
                    </div>

                    <p className="mt-8 text-center text-gray-500 text-sm">
                        계정이 없으신가요?{' '}
                        <Link to="/auth/signup" className="text-blue-600 font-medium hover:underline">
                            무료로 시작하기
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
