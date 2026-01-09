import { useState } from 'react';
import { ShoppingBag, Download, Star, Play, Pause, ChevronDown, ChevronUp } from 'lucide-react';
import AdminLayout from '../../components/layout/AdminLayout';
import { useBrandStore } from '../../store/useBrandStore';
import { packDefinitions, type PackDefinition } from '../../data/packDefinitions';

// Extended pack info with rating and installs
const packStats: Record<string, { rating: number; installs: number }> = {
    'home-care': { rating: 4.8, installs: 1250 },
    'ac-repair': { rating: 4.6, installs: 890 },
    'pet-sitter': { rating: 4.9, installs: 2100 },
    'cleaning': { rating: 4.7, installs: 1580 },
    'plumbing': { rating: 4.5, installs: 670 },
    'medical': { rating: 4.9, installs: 3200 },
};

const categories = ['전체', '헬스케어', '수리', '펫케어', '청소'];

export default function MarketplacePage() {
    const { installedPacks, activePacks, installPack, uninstallPack, activatePack, deactivatePack } = useBrandStore();
    const [selectedCategory, setSelectedCategory] = useState('전체');
    const [expandedPack, setExpandedPack] = useState<string | null>(null);
    const [installing, setInstalling] = useState<string | null>(null);
    const [toast, setToast] = useState<string | null>(null);

    const filteredPacks = selectedCategory === '전체'
        ? packDefinitions
        : packDefinitions.filter(pack => pack.category === selectedCategory);

    // Install pack (download only)
    const handleInstall = async (pack: PackDefinition) => {
        setInstalling(pack.id);
        await new Promise(resolve => setTimeout(resolve, 1500));
        installPack(pack.id);
        setInstalling(null);
        setToast(`${pack.title} 설치 완료! "적용" 버튼을 눌러 활성화하세요.`);
        setTimeout(() => setToast(null), 3000);
    };

    // Uninstall pack
    const handleUninstall = (pack: PackDefinition) => {
        uninstallPack(pack.id);
        setToast(`${pack.title} 템플릿이 제거되었습니다.`);
        setTimeout(() => setToast(null), 3000);
    };

    // Apply/Activate pack
    const handleApply = (pack: PackDefinition) => {
        activatePack(pack.id);
        setToast(`${pack.title} 템플릿이 적용되었습니다!`);
        setTimeout(() => setToast(null), 3000);
    };

    // Deactivate pack
    const handleDeactivate = (pack: PackDefinition) => {
        deactivatePack(pack.id);
        setToast(`${pack.title} 템플릿이 비활성화되었습니다.`);
        setTimeout(() => setToast(null), 3000);
    };

    const toggleExpand = (packId: string) => {
        setExpandedPack(expandedPack === packId ? null : packId);
    };

    return (
        <AdminLayout title="마켓플레이스" subtitle="업종별 템플릿 패키지를 설치하세요">
            {/* Toast Notification */}
            {toast && (
                <div className="fixed bottom-6 right-6 bg-slate-800 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50 animate-fade-in">
                    <ShoppingBag className="w-5 h-5" />
                    {toast}
                </div>
            )}

            {/* Category Filter */}
            <div className="flex gap-2 mb-6">
                {categories.map(category => (
                    <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${selectedCategory === category
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                            }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Packs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPacks.map(pack => {
                    const isInstalled = installedPacks.includes(pack.id);
                    const isActive = activePacks.includes(pack.id);
                    const isInstalling = installing === pack.id;
                    const isExpanded = expandedPack === pack.id;
                    const stats = packStats[pack.id] || { rating: 4.5, installs: 500 };

                    return (
                        <div
                            key={pack.id}
                            className={`bg-white rounded-xl border shadow-sm overflow-hidden hover:shadow-md transition-shadow ${isActive ? 'border-green-400 ring-2 ring-green-100' : 'border-slate-200'
                                }`}
                        >
                            {/* Active Badge */}
                            {isActive && (
                                <div className="bg-green-500 text-white text-xs font-medium text-center py-1">
                                    ✓ 활성화됨
                                </div>
                            )}

                            {/* Header */}
                            <div className="p-6 border-b border-slate-100">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center text-3xl">
                                        {pack.icon}
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${pack.price === 'Free'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-blue-100 text-blue-700'
                                        }`}>
                                        {pack.price}
                                    </span>
                                </div>
                                <h3 className="text-lg font-semibold text-slate-800 mb-1">{pack.title}</h3>
                                <p className="text-sm text-slate-500">{pack.description}</p>
                            </div>

                            {/* Base Features */}
                            <div className="p-4 border-b border-slate-100">
                                <p className="text-xs font-medium text-slate-400 uppercase mb-2">기본 기능</p>
                                <div className="flex flex-wrap gap-2">
                                    {pack.baseFeatures.map(feature => (
                                        <span
                                            key={feature}
                                            className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded"
                                        >
                                            {feature}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Additional Features (Expandable) */}
                            <div className="border-b border-slate-100">
                                <button
                                    onClick={() => toggleExpand(pack.id)}
                                    className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                                >
                                    <span className="text-xs font-medium text-blue-600 uppercase">
                                        ✨ 추가 기능 ({pack.additionalFeatures.length}개)
                                    </span>
                                    {isExpanded ? (
                                        <ChevronUp className="w-4 h-4 text-slate-400" />
                                    ) : (
                                        <ChevronDown className="w-4 h-4 text-slate-400" />
                                    )}
                                </button>

                                {isExpanded && (
                                    <div className="px-4 pb-4 space-y-3">
                                        {pack.additionalFeatures.map(feature => (
                                            <div key={feature.id} className="flex items-start gap-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                                                <span className="text-xl">{feature.icon}</span>
                                                <div>
                                                    <p className="font-medium text-slate-800 text-sm">{feature.name}</p>
                                                    <p className="text-xs text-slate-500">{feature.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-4 text-sm text-slate-500">
                                        <span className="flex items-center gap-1">
                                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                            {stats.rating}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Download className="w-4 h-4" />
                                            {stats.installs.toLocaleString()}
                                        </span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    {!isInstalled ? (
                                        // Not installed - show install button
                                        <button
                                            onClick={() => handleInstall(pack)}
                                            disabled={isInstalling}
                                            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${isInstalling
                                                ? 'bg-slate-200 text-slate-500 cursor-wait'
                                                : 'bg-blue-600 text-white hover:bg-blue-700'
                                                }`}
                                        >
                                            {isInstalling ? (
                                                <>
                                                    <span className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                                                    설치 중...
                                                </>
                                            ) : (
                                                <>
                                                    <Download className="w-4 h-4" />
                                                    설치하기
                                                </>
                                            )}
                                        </button>
                                    ) : isActive ? (
                                        // Installed and active - show deactivate & uninstall
                                        <>
                                            <button
                                                onClick={() => handleDeactivate(pack)}
                                                className="flex-1 px-4 py-2 bg-orange-100 text-orange-700 rounded-lg font-medium hover:bg-orange-200 transition-colors flex items-center justify-center gap-2"
                                            >
                                                <Pause className="w-4 h-4" />
                                                비활성화
                                            </button>
                                            <button
                                                onClick={() => handleUninstall(pack)}
                                                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition-colors"
                                            >
                                                삭제
                                            </button>
                                        </>
                                    ) : (
                                        // Installed but not active - show apply & uninstall
                                        <>
                                            <button
                                                onClick={() => handleApply(pack)}
                                                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                                            >
                                                <Play className="w-4 h-4" />
                                                적용하기
                                            </button>
                                            <button
                                                onClick={() => handleUninstall(pack)}
                                                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-medium hover:bg-slate-200 transition-colors"
                                            >
                                                삭제
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {/* Custom Inquiry Card */}
                <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-2 border-dashed border-purple-300 overflow-hidden hover:border-purple-400 transition-colors">
                    <div className="p-6 h-full flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-purple-100 rounded-xl flex items-center justify-center text-4xl mb-4">
                            ✨
                        </div>
                        <h3 className="text-lg font-semibold text-slate-800 mb-2">맞춤 템플릿이 필요하신가요?</h3>
                        <p className="text-sm text-slate-500 mb-6">
                            귀사의 업종에 맞는 커스텀 템플릿을 제작해 드립니다.<br />
                            전문 컨설팅을 통해 최적의 솔루션을 제안합니다.
                        </p>
                        <div className="space-y-2 text-left text-sm text-slate-600 mb-6">
                            <div className="flex items-center gap-2">
                                <span className="text-purple-500">✓</span> 업종별 맞춤 폼 설계
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-purple-500">✓</span> 기존 시스템 연동
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-purple-500">✓</span> 전용 기능 개발
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-purple-500">✓</span> 1:1 기술 지원
                            </div>
                        </div>
                        <button
                            onClick={() => {
                                setToast('문의가 접수되었습니다. 담당자가 곧 연락드리겠습니다!');
                                setTimeout(() => setToast(null), 3000);
                            }}
                            className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors flex items-center gap-2"
                        >
                            📧 커스텀 문의하기
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
