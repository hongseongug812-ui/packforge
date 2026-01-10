import { useState } from 'react';
import {
    ShoppingBag, Download, Star, Play, Pause, ChevronDown, ChevronUp, Search,
    Package, TrendingUp, Users, Sparkles, Check, X, Eye, Zap
} from 'lucide-react';
import AdminLayout from '../../components/layout/AdminLayout';
import { useBrandStore } from '../../store/useBrandStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { useAuthStore } from '../../store/useAuthStore';
import { packDefinitions, type PackDefinition } from '../../data/packDefinitions';

const packStats: Record<string, { rating: number; installs: number; reviews: number }> = {
    'home-care': { rating: 4.8, installs: 1250, reviews: 89 },
    'ac-repair': { rating: 4.6, installs: 890, reviews: 56 },
    'pet-sitter': { rating: 4.9, installs: 2100, reviews: 156 },
    'cleaning': { rating: 4.7, installs: 1580, reviews: 102 },
    'plumbing': { rating: 4.5, installs: 670, reviews: 43 },
    'medical': { rating: 4.9, installs: 3200, reviews: 234 },
};

const categories = ['전체', '헬스케어', '수리', '펫케어', '청소'];

// Pack Card Component
const PackCard = ({
    pack, isInstalled, isActive, isInstalling, isExpanded,
    onInstall, onUninstall, onApply, onDeactivate, onToggleExpand, primaryColor
}: {
    pack: PackDefinition;
    isInstalled: boolean;
    isActive: boolean;
    isInstalling: boolean;
    isExpanded: boolean;
    onInstall: () => void;
    onUninstall: () => void;
    onApply: () => void;
    onDeactivate: () => void;
    onToggleExpand: () => void;
    primaryColor: string;
}) => {
    const stats = packStats[pack.id] || { rating: 4.5, installs: 500, reviews: 30 };

    return (
        <div className={`bg-white rounded-2xl border-2 shadow-sm overflow-hidden transition-all hover:shadow-lg group ${isActive ? 'border-green-400' : 'border-slate-100 hover:border-slate-200'
            }`}>
            {/* Status Badge */}
            {isActive && (
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold text-center py-2 flex items-center justify-center gap-1">
                    <Check className="w-3 h-3" /> 활성화됨
                </div>
            )}
            {isInstalled && !isActive && (
                <div className="bg-slate-100 text-slate-600 text-xs font-medium text-center py-2">
                    설치됨 (비활성)
                </div>
            )}

            {/* Header */}
            <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-sm" style={{ background: `linear-gradient(135deg, ${primaryColor}20, ${primaryColor}10)` }}>
                        {pack.icon}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${pack.price === 'Free' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                            {pack.price}
                        </span>
                        <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-3 h-3 ${i < Math.floor(stats.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200'}`} />
                            ))}
                            <span className="text-xs text-slate-500 ml-1">{stats.rating}</span>
                        </div>
                    </div>
                </div>

                <h3 className="text-xl font-bold text-slate-800 mb-2">{pack.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{pack.description}</p>

                {/* Stats */}
                <div className="flex items-center gap-4 mt-4 text-sm text-slate-400">
                    <span className="flex items-center gap-1">
                        <Download className="w-4 h-4" /> {stats.installs.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" /> {stats.reviews}개 리뷰
                    </span>
                </div>
            </div>

            {/* Base Features */}
            <div className="px-6 pb-4">
                <p className="text-xs font-bold text-slate-400 uppercase mb-3">기본 기능</p>
                <div className="flex flex-wrap gap-2">
                    {pack.baseFeatures.slice(0, 4).map(feature => (
                        <span key={feature} className="px-3 py-1.5 bg-slate-100 text-slate-600 text-xs rounded-lg font-medium">
                            {feature}
                        </span>
                    ))}
                    {pack.baseFeatures.length > 4 && (
                        <span className="px-3 py-1.5 bg-slate-100 text-slate-400 text-xs rounded-lg">
                            +{pack.baseFeatures.length - 4}
                        </span>
                    )}
                </div>
            </div>

            {/* Additional Features Toggle */}
            <div className="border-t border-slate-100">
                <button
                    onClick={onToggleExpand}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                >
                    <span className="text-sm font-semibold flex items-center gap-2" style={{ color: primaryColor }}>
                        <Sparkles className="w-4 h-4" />
                        추가 기능 ({pack.additionalFeatures.length}개)
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>

                {isExpanded && (
                    <div className="px-4 pb-4 space-y-2">
                        {pack.additionalFeatures.map(feature => (
                            <div key={feature.id} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: `linear-gradient(135deg, ${primaryColor}10, ${primaryColor}05)` }}>
                                <span className="text-2xl">{feature.icon}</span>
                                <div>
                                    <p className="font-semibold text-slate-800 text-sm">{feature.name}</p>
                                    <p className="text-xs text-slate-500">{feature.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            <div className="p-4 bg-slate-50 border-t border-slate-100">
                <div className="flex gap-2">
                    {!isInstalled ? (
                        <button
                            onClick={onInstall}
                            disabled={isInstalling}
                            className={`flex-1 px-4 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${isInstalling ? 'bg-slate-200 text-slate-500' : 'text-white shadow-md hover:shadow-lg'
                                }`}
                            style={!isInstalling ? { backgroundColor: primaryColor } : {}}
                        >
                            {isInstalling ? (
                                <><span className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" /> 설치 중...</>
                            ) : (
                                <><Download className="w-4 h-4" /> 설치하기</>
                            )}
                        </button>
                    ) : isActive ? (
                        <>
                            <button onClick={onDeactivate} className="flex-1 px-4 py-3 bg-orange-100 text-orange-700 rounded-xl font-semibold hover:bg-orange-200 transition-colors flex items-center justify-center gap-2">
                                <Pause className="w-4 h-4" /> 비활성화
                            </button>
                            <button onClick={onUninstall} className="px-4 py-3 bg-red-100 text-red-600 rounded-xl font-semibold hover:bg-red-200 transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={onApply} className="flex-1 px-4 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-colors flex items-center justify-center gap-2 shadow-md">
                                <Play className="w-4 h-4" /> 적용하기
                            </button>
                            <button onClick={onUninstall} className="px-4 py-3 bg-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-300 transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default function MarketplacePage() {
    const { primaryColor, installedPacks, activePacks, installPack, uninstallPack, activatePack, deactivatePack } = useBrandStore();
    const { user } = useAuthStore();
    const [selectedCategory, setSelectedCategory] = useState('전체');
    const [expandedPack, setExpandedPack] = useState<string | null>(null);
    const [installing, setInstalling] = useState<string | null>(null);
    const [toast, setToast] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredPacks = packDefinitions
        .filter(pack => selectedCategory === '전체' || pack.category === selectedCategory)
        .filter(pack => searchQuery === '' || pack.title.toLowerCase().includes(searchQuery.toLowerCase()) || pack.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const showToast = (message: string) => {
        setToast(message);
        setTimeout(() => setToast(null), 3000);
    };

    const handleInstall = async (pack: PackDefinition) => {
        setInstalling(pack.id);
        await new Promise(resolve => setTimeout(resolve, 1500));
        installPack(pack.id);
        setInstalling(null);
        showToast(`${pack.title} 설치 완료! "적용" 버튼을 눌러 활성화하세요.`);
    };

    const handleUninstall = (pack: PackDefinition) => { uninstallPack(pack.id); showToast(`${pack.title} 제거됨`); };
    const handleApply = (pack: PackDefinition) => { activatePack(pack.id); showToast(`${pack.title} 활성화됨!`); };
    const handleDeactivate = (pack: PackDefinition) => { deactivatePack(pack.id); showToast(`${pack.title} 비활성화됨`); };

    // Stats
    const totalPacks = packDefinitions.length;
    const totalInstalls = Object.values(packStats).reduce((sum, s) => sum + s.installs, 0);
    const avgRating = (Object.values(packStats).reduce((sum, s) => sum + s.rating, 0) / Object.keys(packStats).length).toFixed(1);

    return (
        <AdminLayout title="마켓플레이스" subtitle="업종별 템플릿 패키지를 설치하세요">
            {/* Toast */}
            {toast && (
                <div className="fixed bottom-6 right-6 bg-slate-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50">
                    <ShoppingBag className="w-5 h-5" />
                    {toast}
                </div>
            )}

            {/* Hero Banner */}
            <div className="relative overflow-hidden rounded-2xl p-8 mb-8 text-white" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
                <div className="absolute inset-0 bg-grid-white/10" />
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                <div className="relative z-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-3xl font-bold mb-2">🚀 템플릿 마켓플레이스</h2>
                            <p className="text-white/80 max-w-xl">업종에 맞는 템플릿을 설치하고 바로 사용하세요. 고객 관리, 일정 관리, 정산까지 모든 기능이 준비되어 있습니다.</p>
                        </div>
                        <div className="hidden lg:flex gap-6">
                            <div className="text-center">
                                <p className="text-3xl font-bold">{totalPacks}</p>
                                <p className="text-white/70 text-sm">템플릿</p>
                            </div>
                            <div className="text-center">
                                <p className="text-3xl font-bold">{(totalInstalls / 1000).toFixed(1)}K</p>
                                <p className="text-white/70 text-sm">설치 수</p>
                            </div>
                            <div className="text-center">
                                <p className="text-3xl font-bold">⭐ {avgRating}</p>
                                <p className="text-white/70 text-sm">평균 평점</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-6">
                <div className="flex flex-wrap items-center gap-4">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="템플릿 검색..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Category Filter */}
                    <div className="flex gap-2">
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`px-4 py-2.5 rounded-xl font-medium transition-all ${selectedCategory === category ? 'text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                style={selectedCategory === category ? { backgroundColor: primaryColor } : {}}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
                    <span>{filteredPacks.length}개 템플릿</span>
                    <span className="flex items-center gap-4">
                        <span className="flex items-center gap-1"><Package className="w-4 h-4" /> 설치됨: {installedPacks.length}</span>
                        <span className="flex items-center gap-1 text-green-600"><Zap className="w-4 h-4" /> 활성화: {activePacks.length}</span>
                    </span>
                </div>
            </div>

            {/* Packs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPacks.map(pack => (
                    <PackCard
                        key={pack.id}
                        pack={pack}
                        isInstalled={installedPacks.includes(pack.id)}
                        isActive={activePacks.includes(pack.id)}
                        isInstalling={installing === pack.id}
                        isExpanded={expandedPack === pack.id}
                        onInstall={() => handleInstall(pack)}
                        onUninstall={() => handleUninstall(pack)}
                        onApply={() => handleApply(pack)}
                        onDeactivate={() => handleDeactivate(pack)}
                        onToggleExpand={() => setExpandedPack(expandedPack === pack.id ? null : pack.id)}
                        primaryColor={primaryColor}
                    />
                ))}

                {/* Custom Inquiry Card */}
                <div className="bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 rounded-2xl border-2 border-dashed border-purple-300 overflow-hidden hover:border-purple-400 transition-all hover:shadow-lg">
                    <div className="p-8 h-full flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center text-5xl mb-6 shadow-sm">
                            ✨
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">맞춤 템플릿</h3>
                        <p className="text-sm text-slate-500 mb-6">
                            귀사의 업종에 맞는 커스텀 템플릿을<br />제작해 드립니다.
                        </p>
                        <div className="space-y-2 text-left text-sm text-slate-600 mb-6">
                            {['업종별 맞춤 폼 설계', '기존 시스템 연동', '전용 기능 개발', '1:1 기술 지원'].map(item => (
                                <div key={item} className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-purple-500" />
                                    {item}
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={() => {
                                showToast('문의가 접수되었습니다. 담당자가 곧 연락드리겠습니다!');
                                useNotificationStore.getState().addNotification({
                                    type: 'inquiry',
                                    title: '📧 맞춤 템플릿 문의',
                                    message: `${user?.name || '고객'}님(${user?.email || '이메일 없음'})이 커스텀 템플릿 제작을 문의했습니다. 확인 후 연락해 주세요.`,
                                });
                            }}
                            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-md hover:shadow-lg"
                        >
                            📧 커스텀 문의하기
                        </button>
                    </div>
                </div>
            </div>

            {filteredPacks.length === 0 && (
                <div className="text-center py-16">
                    <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-lg font-medium text-slate-600">검색 결과가 없습니다</p>
                    <p className="text-slate-400">다른 검색어나 카테고리를 시도해보세요</p>
                </div>
            )}
        </AdminLayout>
    );
}
