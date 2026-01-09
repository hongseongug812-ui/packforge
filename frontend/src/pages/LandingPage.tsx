import { Link } from 'react-router-dom';
import { Users, Briefcase, Calculator, BarChart3, Calendar, Shield, ArrowRight } from 'lucide-react';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-slate-900 text-white">
            {/* Header */}
            <header className="border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold">PackForge</span>
                    </div>
                    <nav className="flex items-center gap-6">
                        <a href="#features" className="text-slate-400 hover:text-white transition-colors">기능</a>
                        <Link to="/pricing" className="text-slate-400 hover:text-white transition-colors">요금제</Link>
                        <Link to="/auth/login" className="text-slate-400 hover:text-white transition-colors">로그인</Link>
                        <Link
                            to="/pricing"
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            시작하기
                        </Link>
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <section className="py-24 px-6">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    {/* Left: Text Content */}
                    <div>
                        <div className="inline-block px-4 py-1 bg-blue-600/20 text-blue-400 rounded-full text-sm font-medium mb-6">
                            🚀 서비스 기업을 위한 통합 솔루션
                        </div>
                        <h1 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
                            서비스 기업을 위한
                            <br />
                            <span className="text-blue-500">올인원 운영 솔루션</span>
                        </h1>
                        <p className="text-xl text-slate-400 mb-8 leading-relaxed">
                            인사, 고객, 배정부터 정산까지.
                            <br />
                            흩어진 업무를 한 곳에서 관리하세요.
                        </p>
                        <div className="flex gap-4">
                            <Link
                                to="/pricing"
                                className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/30"
                            >
                                무료로 시작하기
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                            <a
                                href="#features"
                                className="inline-flex items-center gap-2 px-8 py-4 border border-slate-700 text-slate-300 font-semibold rounded-xl hover:bg-slate-800 transition-all"
                            >
                                기능 살펴보기
                            </a>
                        </div>
                    </div>

                    {/* Right: Dashboard Mockup */}
                    <div className="relative">
                        <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden">
                            {/* Browser Bar */}
                            <div className="bg-slate-900 px-4 py-3 flex items-center gap-2 border-b border-slate-700">
                                <div className="w-3 h-3 bg-red-500 rounded-full" />
                                <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                                <div className="w-3 h-3 bg-green-500 rounded-full" />
                                <div className="flex-1 text-center text-xs text-slate-500">
                                    packforge.app/admin/dashboard
                                </div>
                            </div>

                            {/* Dashboard Content */}
                            <div className="p-6 space-y-4">
                                {/* Stats Row */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-blue-600/20 rounded-lg p-4">
                                        <p className="text-blue-400 text-xs mb-1">총 매출</p>
                                        <p className="text-xl font-bold text-white">₩12.5M</p>
                                    </div>
                                    <div className="bg-green-600/20 rounded-lg p-4">
                                        <p className="text-green-400 text-xs mb-1">완료된 작업</p>
                                        <p className="text-xl font-bold text-white">248건</p>
                                    </div>
                                    <div className="bg-purple-600/20 rounded-lg p-4">
                                        <p className="text-purple-400 text-xs mb-1">활성 직원</p>
                                        <p className="text-xl font-bold text-white">24명</p>
                                    </div>
                                </div>

                                {/* Chart Placeholder */}
                                <div className="bg-slate-700/50 rounded-lg p-4 h-32 flex items-end gap-2">
                                    {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                                        <div
                                            key={i}
                                            className="flex-1 bg-blue-500 rounded-t"
                                            style={{ height: `${h}%` }}
                                        />
                                    ))}
                                </div>

                                {/* Table Placeholder */}
                                <div className="bg-slate-700/50 rounded-lg overflow-hidden">
                                    <div className="grid grid-cols-4 gap-2 p-3 bg-slate-800 text-xs text-slate-400">
                                        <span>직원명</span>
                                        <span>작업수</span>
                                        <span>근무시간</span>
                                        <span>급여</span>
                                    </div>
                                    {['김철수', '이영희', '박민준'].map((name, i) => (
                                        <div key={i} className="grid grid-cols-4 gap-2 p-3 text-xs text-slate-300 border-t border-slate-700">
                                            <span>{name}</span>
                                            <span>{12 + i * 3}건</span>
                                            <span>{24 + i * 8}시간</span>
                                            <span>₩{(800 + i * 200).toLocaleString()}K</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Decorative Elements */}
                        <div className="absolute -top-4 -right-4 w-24 h-24 bg-blue-600/30 rounded-full blur-3xl" />
                        <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-purple-600/20 rounded-full blur-3xl" />
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 px-6 bg-slate-800/50">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4">하나의 플랫폼, 완전한 통제</h2>
                        <p className="text-slate-400 text-lg">
                            서비스 기업 운영에 필요한 모든 기능을 제공합니다
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Feature 1: HR & Payroll */}
                        <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 hover:border-blue-600/50 transition-colors group">
                            <div className="w-14 h-14 bg-blue-600/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600/30 transition-colors">
                                <Users className="w-7 h-7 text-blue-500" />
                            </div>
                            <h3 className="text-xl font-semibold mb-3">HR & 급여 관리</h3>
                            <p className="text-slate-400 leading-relaxed">
                                직원 스케줄 관리부터 월급 자동 정산까지.
                                시급 기반 급여 계산을 자동화하세요.
                            </p>
                            <ul className="mt-4 space-y-2 text-sm text-slate-500">
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                                    직원 정보 관리
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                                    근무시간 자동 집계
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                                    월별 급여 정산
                                </li>
                            </ul>
                        </div>

                        {/* Feature 2: CRM & Contract */}
                        <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 hover:border-green-600/50 transition-colors group">
                            <div className="w-14 h-14 bg-green-600/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-600/30 transition-colors">
                                <Briefcase className="w-7 h-7 text-green-500" />
                            </div>
                            <h3 className="text-xl font-semibold mb-3">CRM & 계약 관리</h3>
                            <p className="text-slate-400 leading-relaxed">
                                고객 이력과 정기 서비스 계약을 통합 관리.
                                반복 업무를 체계적으로 관리하세요.
                            </p>
                            <ul className="mt-4 space-y-2 text-sm text-slate-500">
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                    고객 히스토리 추적
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                    정기 서비스 일정
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                    서비스 유형별 분류
                                </li>
                            </ul>
                        </div>

                        {/* Feature 3: Auto Settlement */}
                        <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 hover:border-purple-600/50 transition-colors group">
                            <div className="w-14 h-14 bg-purple-600/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-purple-600/30 transition-colors">
                                <Calculator className="w-7 h-7 text-purple-500" />
                            </div>
                            <h3 className="text-xl font-semibold mb-3">자동 정산</h3>
                            <p className="text-slate-400 leading-relaxed">
                                클릭 한 번으로 인보이스 생성과 리포트 출력.
                                정산 업무를 10배 빠르게 처리하세요.
                            </p>
                            <ul className="mt-4 space-y-2 text-sm text-slate-500">
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                                    매출/인건비 자동 계산
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                                    월별 리포트 생성
                                </li>
                                <li className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                                    직원별 급여 명세
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* Additional Features */}
            <section className="py-24 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex items-start gap-4 p-6 bg-slate-800/50 rounded-xl border border-slate-700">
                            <div className="w-12 h-12 bg-orange-600/20 rounded-lg flex items-center justify-center shrink-0">
                                <Calendar className="w-6 h-6 text-orange-500" />
                            </div>
                            <div>
                                <h4 className="font-semibold mb-2">스마트 스케줄링</h4>
                                <p className="text-slate-400 text-sm">
                                    월간 캘린더 뷰로 작업 배정을 한눈에. 드래그 앤 드롭으로 쉽게 일정을 관리하세요.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4 p-6 bg-slate-800/50 rounded-xl border border-slate-700">
                            <div className="w-12 h-12 bg-cyan-600/20 rounded-lg flex items-center justify-center shrink-0">
                                <BarChart3 className="w-6 h-6 text-cyan-500" />
                            </div>
                            <div>
                                <h4 className="font-semibold mb-2">실시간 대시보드</h4>
                                <p className="text-slate-400 text-sm">
                                    KPI와 운영 지표를 실시간으로 모니터링. 데이터 기반 의사결정을 지원합니다.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 px-6 bg-gradient-to-b from-slate-800/50 to-slate-900">
                <div className="max-w-3xl mx-auto text-center">
                    <h2 className="text-3xl font-bold mb-4">
                        지금 바로 시작하세요
                    </h2>
                    <p className="text-slate-400 text-lg mb-8">
                        복잡한 설정 없이 바로 사용 가능합니다
                    </p>
                    <Link
                        to="/admin"
                        className="inline-flex items-center gap-2 px-10 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/30"
                    >
                        무료로 시작하기
                        <ArrowRight className="w-5 h-5" />
                    </Link>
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
                        <Link to="/worker" className="text-slate-500 hover:text-slate-300 text-sm transition-colors">
                            현장직 앱 로그인 →
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
