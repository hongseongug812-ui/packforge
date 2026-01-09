import { useState } from 'react';
import { Bell, Lock, Globe, Palette, Save } from 'lucide-react';
import AdminLayout from '../../../components/layout/AdminLayout';
import { useSettingsStore } from '../../../store/useSettingsStore';

interface SettingSection {
    id: string;
    title: string;
    icon: React.ElementType;
}

const sections: SettingSection[] = [
    { id: 'notifications', title: '알림 설정', icon: Bell },
    { id: 'security', title: '보안', icon: Lock },
    { id: 'language', title: '언어 및 지역', icon: Globe },
    { id: 'appearance', title: '화면 설정', icon: Palette },
];

export default function SettingsPage() {
    const [activeSection, setActiveSection] = useState('notifications');
    const { theme, compactMode, setTheme, setCompactMode } = useSettingsStore();
    const [settings, setSettings] = useState({
        // Notifications
        emailNotifications: true,
        pushNotifications: true,
        ticketAlerts: true,
        settlementAlerts: true,
        // Security
        twoFactorAuth: false,
        sessionTimeout: '30',
        // Language
        language: 'ko',
        timezone: 'Asia/Seoul',
    });
    const [saved, setSaved] = useState(false);

    const handleToggle = (key: string) => {
        setSettings({ ...settings, [key]: !settings[key as keyof typeof settings] });
        setSaved(false);
    };

    const handleChange = (key: string, value: string) => {
        setSettings({ ...settings, [key]: value });
        setSaved(false);
    };

    const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
        setTheme(newTheme);
    };

    const handleCompactToggle = () => {
        setCompactMode(!compactMode);
    };

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <AdminLayout title="설정" subtitle="시스템 설정을 관리합니다">
            <div className="flex gap-6">
                {/* Settings Navigation */}
                <div className="w-64 shrink-0">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-2">
                        {sections.map(section => {
                            const Icon = section.icon;
                            return (
                                <button
                                    key={section.id}
                                    onClick={() => setActiveSection(section.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeSection === section.id
                                        ? 'bg-blue-50 text-blue-600'
                                        : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span className="font-medium">{section.title}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Settings Content */}
                <div className="flex-1">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        {activeSection === 'notifications' && (
                            <>
                                <h3 className="text-lg font-semibold text-slate-800 mb-6">알림 설정</h3>
                                <div className="space-y-4">
                                    <ToggleSetting
                                        label="이메일 알림"
                                        description="중요한 업데이트를 이메일로 받습니다"
                                        checked={settings.emailNotifications}
                                        onChange={() => handleToggle('emailNotifications')}
                                    />
                                    <ToggleSetting
                                        label="푸시 알림"
                                        description="브라우저 푸시 알림을 받습니다"
                                        checked={settings.pushNotifications}
                                        onChange={() => handleToggle('pushNotifications')}
                                    />
                                    <ToggleSetting
                                        label="티켓 알림"
                                        description="새 티켓 및 상태 변경 시 알림"
                                        checked={settings.ticketAlerts}
                                        onChange={() => handleToggle('ticketAlerts')}
                                    />
                                    <ToggleSetting
                                        label="정산 알림"
                                        description="정산 완료 및 급여 관련 알림"
                                        checked={settings.settlementAlerts}
                                        onChange={() => handleToggle('settlementAlerts')}
                                    />
                                </div>
                            </>
                        )}

                        {activeSection === 'security' && (
                            <>
                                <h3 className="text-lg font-semibold text-slate-800 mb-6">보안</h3>
                                <div className="space-y-4">
                                    <ToggleSetting
                                        label="2단계 인증"
                                        description="로그인 시 추가 인증 단계를 요구합니다"
                                        checked={settings.twoFactorAuth}
                                        onChange={() => handleToggle('twoFactorAuth')}
                                    />
                                    <div className="flex items-center justify-between py-4 border-b border-slate-100">
                                        <div>
                                            <p className="font-medium text-slate-800">세션 타임아웃</p>
                                            <p className="text-sm text-slate-500">비활성 시 자동 로그아웃 시간</p>
                                        </div>
                                        <select
                                            value={settings.sessionTimeout}
                                            onChange={(e) => handleChange('sessionTimeout', e.target.value)}
                                            className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        >
                                            <option value="15">15분</option>
                                            <option value="30">30분</option>
                                            <option value="60">1시간</option>
                                            <option value="120">2시간</option>
                                        </select>
                                    </div>
                                    <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                                        비밀번호 변경 →
                                    </button>
                                </div>
                            </>
                        )}

                        {activeSection === 'language' && (
                            <>
                                <h3 className="text-lg font-semibold text-slate-800 mb-6">언어 및 지역</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between py-4 border-b border-slate-100">
                                        <div>
                                            <p className="font-medium text-slate-800">언어</p>
                                            <p className="text-sm text-slate-500">인터페이스 언어를 선택합니다</p>
                                        </div>
                                        <select
                                            value={settings.language}
                                            onChange={(e) => handleChange('language', e.target.value)}
                                            className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        >
                                            <option value="ko">한국어</option>
                                            <option value="en">English</option>
                                            <option value="ja">日本語</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center justify-between py-4 border-b border-slate-100">
                                        <div>
                                            <p className="font-medium text-slate-800">시간대</p>
                                            <p className="text-sm text-slate-500">날짜 및 시간 표시 기준</p>
                                        </div>
                                        <select
                                            value={settings.timezone}
                                            onChange={(e) => handleChange('timezone', e.target.value)}
                                            className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        >
                                            <option value="Asia/Seoul">서울 (GMT+9)</option>
                                            <option value="Asia/Tokyo">도쿄 (GMT+9)</option>
                                            <option value="America/New_York">뉴욕 (GMT-5)</option>
                                        </select>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeSection === 'appearance' && (
                            <>
                                <h3 className="text-lg font-semibold text-slate-800 mb-6">화면 설정</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between py-4 border-b border-slate-100">
                                        <div>
                                            <p className="font-medium text-slate-800">테마</p>
                                            <p className="text-sm text-slate-500">화면 테마를 선택합니다</p>
                                        </div>
                                        <select
                                            value={theme}
                                            onChange={(e) => handleThemeChange(e.target.value as 'light' | 'dark' | 'system')}
                                            className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        >
                                            <option value="light">라이트</option>
                                            <option value="dark">다크</option>
                                            <option value="system">시스템 설정</option>
                                        </select>
                                    </div>
                                    <ToggleSetting
                                        label="컴팩트 모드"
                                        description="더 많은 정보를 화면에 표시합니다"
                                        checked={compactMode}
                                        onChange={handleCompactToggle}
                                    />
                                </div>
                            </>
                        )}

                        <div className="mt-6 pt-6 border-t border-slate-100 flex items-center gap-4">
                            <button
                                onClick={handleSave}
                                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                            >
                                <Save className="w-4 h-4" />
                                저장하기
                            </button>
                            {saved && (
                                <span className="text-green-600 text-sm font-medium">✓ 저장되었습니다</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

// Toggle Setting Component
function ToggleSetting({
    label,
    description,
    checked,
    onChange,
}: {
    label: string;
    description: string;
    checked: boolean;
    onChange: () => void;
}) {
    return (
        <div className="flex items-center justify-between py-4 border-b border-slate-100">
            <div>
                <p className="font-medium text-slate-800">{label}</p>
                <p className="text-sm text-slate-500">{description}</p>
            </div>
            <button
                onClick={onChange}
                className={`w-12 h-6 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-slate-200'
                    }`}
            >
                <div
                    className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${checked ? 'translate-x-6' : 'translate-x-0.5'
                        }`}
                />
            </button>
        </div>
    );
}
