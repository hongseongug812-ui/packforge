import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Notification {
    id: string;
    type: 'info' | 'success' | 'warning' | 'inquiry';
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
}

interface NotificationState {
    notifications: Notification[];
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    removeNotification: (id: string) => void;
    clearAll: () => void;
    unreadCount: () => number;
}

export const useNotificationStore = create<NotificationState>()(
    persist(
        (set, get) => ({
            notifications: [],

            addNotification: (notification) => {
                const newNotification: Notification = {
                    ...notification,
                    id: Date.now().toString(),
                    timestamp: new Date().toISOString(),
                    read: false,
                };
                set(state => ({
                    notifications: [newNotification, ...state.notifications].slice(0, 50) // Keep max 50
                }));
            },

            markAsRead: (id) => {
                set(state => ({
                    notifications: state.notifications.map(n =>
                        n.id === id ? { ...n, read: true } : n
                    )
                }));
            },

            markAllAsRead: () => {
                set(state => ({
                    notifications: state.notifications.map(n => ({ ...n, read: true }))
                }));
            },

            removeNotification: (id) => {
                set(state => ({
                    notifications: state.notifications.filter(n => n.id !== id)
                }));
            },

            clearAll: () => {
                set({ notifications: [] });
            },

            unreadCount: () => {
                return get().notifications.filter(n => !n.read).length;
            },
        }),
        { name: 'packforge-notifications' }
    )
);
