import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
    name: string;
    email: string;
    role: 'owner' | 'admin' | 'staff';
    company: string;
    plan: 'starter' | 'growth' | 'scale';
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<boolean>;
    signup: (data: SignupData) => Promise<boolean>;
    logout: () => void;
}

interface SignupData {
    companyName: string;
    adminEmail: string;
    password: string;
    plan: string;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,

            login: async (email: string, _password: string) => {
                // Mock login - always succeeds
                await new Promise(resolve => setTimeout(resolve, 500));

                set({
                    isAuthenticated: true,
                    user: {
                        name: 'Admin User',
                        email,
                        role: 'owner',
                        company: 'PackForge Demo',
                        plan: 'growth',
                    },
                });

                return true;
            },

            signup: async (data: SignupData) => {
                // Mock signup - always succeeds
                await new Promise(resolve => setTimeout(resolve, 500));

                set({
                    isAuthenticated: true,
                    user: {
                        name: 'Admin',
                        email: data.adminEmail,
                        role: 'owner',
                        company: data.companyName,
                        plan: (data.plan || 'starter') as 'starter' | 'growth' | 'scale',
                    },
                });

                return true;
            },

            logout: () => {
                set({
                    user: null,
                    isAuthenticated: false,
                });
            },
        }),
        {
            name: 'packforge-auth',
        }
    )
);
