import { useState, useRef } from 'react';
import { Upload, Save, Palette, Building2, Mail, Image } from 'lucide-react';
import AdminLayout from '../../../components/layout/AdminLayout';
import { useBrandStore, colorOptions } from '../../../store/useBrandStore';

export default function BrandSettingsPage() {
    const {
        logoUrl,
        primaryColor,
        companyName,
        supportEmail,
        setLogo,
        setPrimaryColor,
        setCompanyName,
        setSupportEmail,
    } = useBrandStore();

    const [localCompanyName, setLocalCompanyName] = useState(companyName);
    const [localSupportEmail, setLocalSupportEmail] = useState(supportEmail);
    const [saved, setSaved] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogo(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        setCompanyName(localCompanyName);
        setSupportEmail(localSupportEmail);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <AdminLayout title="브랜드 설정" subtitle="회사 브랜드에 맞게 SaaS를 커스터마이징하세요">
            <div className="max-w-3xl space-y-6">
                {/* Logo Upload */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Image className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-800">회사 로고</h3>
                            <p className="text-sm text-slate-500">사이드바에 표시될 로고를 업로드하세요</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="w-24 h-24 bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden border-2 border-dashed border-slate-300">
                            {logoUrl ? (
                                <img src={logoUrl} alt="Company Logo" className="w-full h-full object-contain" />
                            ) : (
                                <Upload className="w-8 h-8 text-slate-400" />
                            )}
                        </div>
                        <div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleLogoUpload}
                                accept="image/*"
                                className="hidden"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                            >
                                로고 업로드
                            </button>
                            {logoUrl && (
                                <button
                                    onClick={() => setLogo(null)}
                                    className="ml-3 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
                                >
                                    삭제
                                </button>
                            )}
                            <p className="text-xs text-slate-400 mt-2">PNG, JPG, SVG (최대 2MB)</p>
                        </div>
                    </div>
                </div>

                {/* Theme Color */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Palette className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-800">테마 색상</h3>
                            <p className="text-sm text-slate-500">버튼과 강조 요소의 색상을 변경합니다</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        {colorOptions.map(color => (
                            <button
                                key={color.value}
                                onClick={() => setPrimaryColor(color.value)}
                                className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${primaryColor === color.value
                                        ? 'border-slate-800 shadow-md'
                                        : 'border-slate-200 hover:border-slate-300'
                                    }`}
                            >
                                <div
                                    className="w-6 h-6 rounded-full"
                                    style={{ backgroundColor: color.value }}
                                />
                                <span className="font-medium text-slate-700">{color.name}</span>
                            </button>
                        ))}
                    </div>

                    <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-600 mb-3">미리보기:</p>
                        <div className="flex items-center gap-3">
                            <button
                                className="px-4 py-2 text-white rounded-lg font-medium transition-colors"
                                style={{ backgroundColor: primaryColor }}
                            >
                                Primary Button
                            </button>
                            <span
                                className="px-3 py-1 rounded-full text-white text-sm font-medium"
                                style={{ backgroundColor: primaryColor }}
                            >
                                Badge
                            </span>
                        </div>
                    </div>
                </div>

                {/* Company Info */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-800">회사 정보</h3>
                            <p className="text-sm text-slate-500">기본 회사 정보를 설정합니다</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                <Building2 className="w-4 h-4 inline mr-2" />
                                회사명
                            </label>
                            <input
                                type="text"
                                value={localCompanyName}
                                onChange={(e) => setLocalCompanyName(e.target.value)}
                                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                placeholder="회사명을 입력하세요"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                <Mail className="w-4 h-4 inline mr-2" />
                                고객지원 이메일
                            </label>
                            <input
                                type="email"
                                value={localSupportEmail}
                                onChange={(e) => setLocalSupportEmail(e.target.value)}
                                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                placeholder="support@company.com"
                            />
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                    >
                        <Save className="w-4 h-4" />
                        저장하기
                    </button>
                    {saved && (
                        <span className="text-green-600 text-sm font-medium">✓ 브랜드 설정이 저장되었습니다</span>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
