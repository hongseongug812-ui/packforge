import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
    // Appearance
    theme: 'light' | 'dark' | 'system';
    compactMode: boolean;
    // Notifications
    emailNotifications: boolean;
    pushNotifications: boolean;
    ticketAlerts: boolean;
    settlementAlerts: boolean;
    // Language
    language: 'ko' | 'en' | 'ja';
    timezone: string;
    // Security
    sessionTimeout: string;
    // Actions
    setTheme: (theme: 'light' | 'dark' | 'system') => void;
    setCompactMode: (compact: boolean) => void;
    updateSettings: (settings: Partial<SettingsState>) => void;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            // Defaults
            theme: 'light',
            compactMode: false,
            emailNotifications: true,
            pushNotifications: true,
            ticketAlerts: true,
            settlementAlerts: true,
            language: 'ko',
            timezone: 'Asia/Seoul',
            sessionTimeout: '30',

            // Actions
            setTheme: (theme) => set({ theme }),
            setCompactMode: (compactMode) => set({ compactMode }),
            updateSettings: (settings) => set(settings),
        }),
        {
            name: 'packforge-settings',
        }
    )
);

// Apply theme to document
export function applyTheme(theme: 'light' | 'dark' | 'system') {
    const root = document.documentElement;

    if (theme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.classList.toggle('dark', prefersDark);
    } else {
        root.classList.toggle('dark', theme === 'dark');
    }
}

// Apply compact mode
export function applyCompactMode(compact: boolean) {
    document.documentElement.classList.toggle('compact', compact);
}
