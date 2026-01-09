import { create } from 'zustand';
import type { Ticket, Worker } from '../types';
import { supabase, transformTicket, transformWorker, toSupabaseTicket, toSupabaseWorker } from '../lib/supabase';
import type { SupabaseTicket, SupabaseWorker } from '../lib/supabase';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

interface AppState {
    tickets: Ticket[];
    workers: Worker[];
    isLoading: boolean;
    error: string | null;
    useSupabase: boolean;

    fetchTickets: () => Promise<void>;
    fetchWorkers: () => Promise<void>;
    addTicket: (ticket: Omit<Ticket, 'id' | 'result'>) => Promise<void>;
    updateTicket: (id: string, updates: Partial<Ticket>) => Promise<void>;
    assignTicket: (ticketId: string, workerId: string | null) => Promise<void>;
    completeTicket: (ticketId: string, result: Ticket['result']) => Promise<void>;
    deleteTicket: (id: string) => Promise<void>;
    addWorker: (worker: Omit<Worker, 'id'>) => Promise<void>;
    deleteWorker: (id: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
    tickets: [],
    workers: [],
    isLoading: false,
    error: null,
    useSupabase: !!supabase, // Enable if Supabase client exists

    fetchTickets: async () => {
        set({ isLoading: true, error: null });

        if (get().useSupabase && supabase) {
            try {
                const { data, error } = await supabase
                    .from('tickets')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (error) throw error;

                const tickets = (data as SupabaseTicket[]).map(transformTicket);
                set({ tickets, isLoading: false });
                console.log('✅ Fetched', tickets.length, 'tickets from Supabase');
                return;
            } catch (err) {
                console.warn('Supabase failed, falling back to API:', err);
            }
        }

        // Fallback to API
        try {
            const res = await fetch(`${API_BASE_URL}/api/tickets`);
            const data = await res.json();
            set({ tickets: data, isLoading: false });
        } catch (err) {
            set({ error: 'Failed to fetch tickets', isLoading: false });
            console.error(err);
        }
    },

    fetchWorkers: async () => {
        set({ isLoading: true, error: null });

        if (get().useSupabase && supabase) {
            try {
                const { data, error } = await supabase
                    .from('workers')
                    .select('*')
                    .order('name', { ascending: true });

                if (error) throw error;

                const workers = (data as SupabaseWorker[]).map(transformWorker);
                set({ workers, isLoading: false });
                console.log('✅ Fetched', workers.length, 'workers from Supabase');
                return;
            } catch (err) {
                console.warn('Supabase failed, falling back to API:', err);
            }
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/workers`);
            const data = await res.json();
            set({ workers: data, isLoading: false });
        } catch (err) {
            set({ error: 'Failed to fetch workers', isLoading: false });
            console.error(err);
        }
    },

    addTicket: async (ticket) => {
        if (get().useSupabase && supabase) {
            try {
                const supabaseData = {
                    title: ticket.title,
                    status: ticket.status,
                    type: ticket.type,
                    customer_name: ticket.customer.name,
                    customer_address: ticket.customer.address,
                    schedule_start: ticket.schedule.start,
                    schedule_end: ticket.schedule.end,
                    assigned_worker_id: ticket.assignedWorkerId || null,
                };

                const { data, error } = await supabase
                    .from('tickets')
                    .insert(supabaseData)
                    .select()
                    .single();

                if (error) throw error;

                const newTicket = transformTicket(data as SupabaseTicket);
                set({ tickets: [newTicket, ...get().tickets] });
                console.log('✅ Added ticket:', newTicket.id);
                return;
            } catch (err) {
                console.error('Supabase insert failed:', err);
            }
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/tickets`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(ticket),
            });
            const newTicket = await res.json();
            set({ tickets: [...get().tickets, newTicket] });
        } catch (err) {
            set({ error: 'Failed to add ticket' });
            console.error(err);
        }
    },

    updateTicket: async (id, updates) => {
        if (get().useSupabase && supabase) {
            try {
                const supabaseUpdates = toSupabaseTicket(updates);

                const { data, error } = await supabase
                    .from('tickets')
                    .update(supabaseUpdates)
                    .eq('id', id)
                    .select()
                    .single();

                if (error) throw error;

                const updated = transformTicket(data as SupabaseTicket);
                set({ tickets: get().tickets.map(t => t.id === id ? updated : t) });
                console.log('✅ Updated ticket:', id);
                return;
            } catch (err) {
                console.error('Supabase update failed:', err);
            }
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/tickets/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            const updated = await res.json();
            set({ tickets: get().tickets.map(t => t.id === id ? updated : t) });
        } catch (err) {
            set({ error: 'Failed to update ticket' });
            console.error(err);
        }
    },

    assignTicket: async (ticketId, workerId) => {
        if (get().useSupabase && supabase) {
            try {
                const { data, error } = await supabase
                    .from('tickets')
                    .update({
                        assigned_worker_id: workerId,
                        status: workerId ? 'Assigned' : 'Unassigned',
                    })
                    .eq('id', ticketId)
                    .select()
                    .single();

                if (error) throw error;

                const updated = transformTicket(data as SupabaseTicket);
                set({ tickets: get().tickets.map(t => t.id === ticketId ? updated : t) });
                console.log('✅ Assigned ticket:', ticketId);
                return;
            } catch (err) {
                console.error('Supabase assign failed:', err);
            }
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/tickets/${ticketId}/assign`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ workerId }),
            });
            const updated = await res.json();
            set({ tickets: get().tickets.map(t => t.id === ticketId ? updated : t) });
        } catch (err) {
            set({ error: 'Failed to assign ticket' });
            console.error(err);
        }
    },

    completeTicket: async (ticketId, result) => {
        if (get().useSupabase && supabase) {
            try {
                const { data, error } = await supabase
                    .from('tickets')
                    .update({
                        status: 'Done',
                        result_check_in_time: result.checkInTime,
                        result_form_data: result.formData,
                        result_signature: result.signature,
                    })
                    .eq('id', ticketId)
                    .select()
                    .single();

                if (error) throw error;

                const updated = transformTicket(data as SupabaseTicket);
                set({ tickets: get().tickets.map(t => t.id === ticketId ? updated : t) });
                console.log('✅ Completed ticket:', ticketId);
                return;
            } catch (err) {
                console.error('Supabase complete failed:', err);
            }
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/tickets/${ticketId}/complete`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(result),
            });
            const updated = await res.json();
            set({ tickets: get().tickets.map(t => t.id === ticketId ? updated : t) });
        } catch (err) {
            set({ error: 'Failed to complete ticket' });
            console.error(err);
        }
    },

    deleteTicket: async (id) => {
        if (get().useSupabase && supabase) {
            try {
                const { error } = await supabase.from('tickets').delete().eq('id', id);
                if (error) throw error;

                set({ tickets: get().tickets.filter(t => t.id !== id) });
                console.log('✅ Deleted ticket:', id);
                return;
            } catch (err) {
                console.error('Supabase delete failed:', err);
            }
        }

        try {
            await fetch(`${API_BASE_URL}/api/tickets/${id}`, { method: 'DELETE' });
            set({ tickets: get().tickets.filter(t => t.id !== id) });
        } catch (err) {
            set({ error: 'Failed to delete ticket' });
            console.error(err);
        }
    },

    addWorker: async (worker) => {
        if (get().useSupabase && supabase) {
            try {
                const supabaseData = toSupabaseWorker(worker);

                const { data, error } = await supabase
                    .from('workers')
                    .insert(supabaseData)
                    .select()
                    .single();

                if (error) throw error;

                const newWorker = transformWorker(data as SupabaseWorker);
                set({ workers: [...get().workers, newWorker] });
                console.log('✅ Added worker:', newWorker.id);
                return;
            } catch (err) {
                console.error('Supabase insert failed:', err);
            }
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/workers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(worker),
            });
            const newWorker = await res.json();
            set({ workers: [...get().workers, newWorker] });
        } catch (err) {
            set({ error: 'Failed to add worker' });
            console.error(err);
        }
    },

    deleteWorker: async (id) => {
        if (get().useSupabase && supabase) {
            try {
                const { error } = await supabase.from('workers').delete().eq('id', id);
                if (error) throw error;

                set({ workers: get().workers.filter(w => w.id !== id) });
                console.log('✅ Deleted worker:', id);
                return;
            } catch (err) {
                console.error('Supabase delete failed:', err);
            }
        }

        try {
            await fetch(`${API_BASE_URL}/api/workers/${id}`, { method: 'DELETE' });
            set({ workers: get().workers.filter(w => w.id !== id) });
        } catch (err) {
            set({ error: 'Failed to delete worker' });
            console.error(err);
        }
    },
}));
