import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Ticket, Worker, TicketStatus, TicketType, WorkerRole, EmploymentType, WorkerStatus } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

// Create supabase client with safe fallback
let supabaseClient: SupabaseClient | null = null;

if (supabaseUrl && supabaseKey) {
    supabaseClient = createClient(supabaseUrl, supabaseKey);
    console.log('✅ Supabase client initialized');
} else {
    console.warn('⚠️ Missing Supabase environment variables');
}

export const supabase = supabaseClient;

// Type definitions for Supabase tables (matching SQL schema)
export interface SupabaseTicket {
    id: string;
    title: string;
    status: TicketStatus;
    type: TicketType;
    customer_name: string;
    customer_address: string;
    schedule_start: string;
    schedule_end: string;
    result_check_in_time: string | null;
    result_form_data: Record<string, unknown>;
    result_signature: string | null;
    assigned_worker_id: string | null;
    created_at: string;
    updated_at: string;
}

export interface SupabaseWorker {
    id: string;
    name: string;
    color: string;
    phone_number: string;
    email: string;
    role: WorkerRole;
    hourly_rate: number;
    employment_type: EmploymentType;
    status: WorkerStatus;
    joined_at: string;
    created_at: string;
    updated_at: string;
}

export interface SupabaseUser {
    id: string;
    email: string;
    name: string;
    company: string | null;
    role: 'owner' | 'admin' | 'staff';
    plan: 'starter' | 'growth' | 'scale';
    created_at: string;
    updated_at: string;
}

// Helper functions to transform Supabase data to app format
export function transformTicket(ticket: SupabaseTicket): Ticket {
    return {
        id: ticket.id,
        title: ticket.title,
        status: ticket.status,
        type: ticket.type,
        customer: {
            name: ticket.customer_name,
            address: ticket.customer_address,
        },
        schedule: {
            start: ticket.schedule_start,
            end: ticket.schedule_end,
        },
        result: {
            checkInTime: ticket.result_check_in_time,
            formData: ticket.result_form_data || {},
            signature: ticket.result_signature,
        },
        assignedWorkerId: ticket.assigned_worker_id || undefined,
    };
}

export function transformWorker(worker: SupabaseWorker): Worker {
    return {
        id: worker.id,
        name: worker.name,
        color: worker.color,
        phoneNumber: worker.phone_number,
        email: worker.email,
        role: worker.role,
        hourlyRate: worker.hourly_rate,
        employmentType: worker.employment_type,
        status: worker.status,
        joinedAt: worker.joined_at,
    };
}

// Helper to convert app Ticket to Supabase format
export function toSupabaseTicket(ticket: Partial<Ticket>): Partial<SupabaseTicket> {
    const result: Partial<SupabaseTicket> = {};

    if (ticket.title) result.title = ticket.title;
    if (ticket.status) result.status = ticket.status;
    if (ticket.type) result.type = ticket.type;
    if (ticket.customer) {
        result.customer_name = ticket.customer.name;
        result.customer_address = ticket.customer.address;
    }
    if (ticket.schedule) {
        result.schedule_start = ticket.schedule.start;
        result.schedule_end = ticket.schedule.end;
    }
    if (ticket.result) {
        result.result_check_in_time = ticket.result.checkInTime;
        result.result_form_data = ticket.result.formData;
        result.result_signature = ticket.result.signature;
    }
    if (ticket.assignedWorkerId !== undefined) {
        result.assigned_worker_id = ticket.assignedWorkerId || null;
    }

    return result;
}

// Helper to convert app Worker to Supabase format
export function toSupabaseWorker(worker: Partial<Worker>): Partial<SupabaseWorker> {
    const result: Partial<SupabaseWorker> = {};

    if (worker.name) result.name = worker.name;
    if (worker.color) result.color = worker.color;
    if (worker.phoneNumber) result.phone_number = worker.phoneNumber;
    if (worker.email) result.email = worker.email;
    if (worker.role) result.role = worker.role;
    if (worker.hourlyRate !== undefined) result.hourly_rate = worker.hourlyRate;
    if (worker.employmentType) result.employment_type = worker.employmentType;
    if (worker.status) result.status = worker.status;
    if (worker.joinedAt) result.joined_at = worker.joinedAt;

    return result;
}
