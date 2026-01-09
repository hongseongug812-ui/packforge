import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface BrandState {
    // Logo
    logoUrl: string | null;
    logoFile: File | null;

    // Theme
    primaryColor: string;

    // Company Info
    companyName: string;
    supportEmail: string;

    // Packs - Two-step: installed (downloaded) -> active (applied)
    installedPacks: string[];  // Downloaded packs
    activePacks: string[];     // Applied/Active packs

    // Actions
    setLogo: (url: string | null) => void;
    setPrimaryColor: (color: string) => void;
    setCompanyName: (name: string) => void;
    setSupportEmail: (email: string) => void;
    installPack: (packId: string) => void;
    uninstallPack: (packId: string) => void;
    activatePack: (packId: string) => void;
    deactivatePack: (packId: string) => void;
}

export const useBrandStore = create<BrandState>()(
    persist(
        (set, get) => ({
            // Defaults
            logoUrl: null,
            logoFile: null,
            primaryColor: '#3b82f6', // Blue
            companyName: 'PackForge',
            supportEmail: 'support@packforge.com',
            installedPacks: [],
            activePacks: [],

            // Actions
            setLogo: (url) => set({ logoUrl: url }),
            setPrimaryColor: (color) => set({ primaryColor: color }),
            setCompanyName: (name) => set({ companyName: name }),
            setSupportEmail: (email) => set({ supportEmail: email }),

            // Install = download (not yet active)
            installPack: (packId) => {
                const current = get().installedPacks;
                if (!current.includes(packId)) {
                    set({ installedPacks: [...current, packId] });
                }
            },

            // Uninstall = remove completely
            uninstallPack: (packId) => set({
                installedPacks: get().installedPacks.filter(id => id !== packId),
                activePacks: get().activePacks.filter(id => id !== packId),
            }),

            // Activate = apply the pack
            activatePack: (packId) => {
                const current = get().activePacks;
                if (!current.includes(packId)) {
                    set({ activePacks: [...current, packId] });
                }
            },

            // Deactivate = stop using but keep installed
            deactivatePack: (packId) => set({
                activePacks: get().activePacks.filter(id => id !== packId),
            }),
        }),
        {
            name: 'packforge-brand',
            partialize: (state) => ({
                logoUrl: state.logoUrl,
                primaryColor: state.primaryColor,
                companyName: state.companyName,
                supportEmail: state.supportEmail,
                installedPacks: state.installedPacks,
                activePacks: state.activePacks,
            }),
        }
    )
);

// Predefined color options
export const colorOptions = [
    { name: '블루', value: '#3b82f6' },
    { name: '그린', value: '#10b981' },
    { name: '레드', value: '#ef4444' },
    { name: '퍼플', value: '#8b5cf6' },
    { name: '오렌지', value: '#f97316' },
    { name: '핑크', value: '#ec4899' },
];
