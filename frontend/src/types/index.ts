// 티켓 상태
export type TicketStatus = 'Unassigned' | 'Assigned' | 'InProgress' | 'Completed' | 'Done';

// 티켓 유형
export type TicketType = 'Care' | 'Repair';

// 고객 정보
export interface Customer {
    name: string;
    address: string;
    phone?: string;
}

// 일정
export interface Schedule {
    start: string; // ISO string for JSON serialization
    end: string;
}

// 작업 결과
export interface TicketResult {
    checkInTime: string | null;
    formData: Record<string, unknown>;
    signature: string | null;
    note?: string;
    status?: 'success' | 'partial' | 'failed';
    completedAt?: string;
}

// 티켓
export interface Ticket {
    id: string;
    title: string;
    status: TicketStatus;
    type: TicketType;
    customer: Customer;
    schedule: Schedule;
    result: TicketResult;
    assignedWorkerId?: string;
    description?: string;
}

// 직원 역할
export type WorkerRole = 'Manager' | 'Staff';

// 고용 형태
export type EmploymentType = 'Full-time' | 'Contract';

// 직원 상태
export type WorkerStatus = 'Active' | 'Inactive' | 'OnLeave';

// 직원
export interface Worker {
    id: string;
    name: string;
    color: string; // 캘린더 표시용 HEX 색상
    phoneNumber: string;
    email: string;
    role: WorkerRole;
    hourlyRate: number;
    employmentType: EmploymentType;
    status: WorkerStatus;
    joinedAt: string; // ISO string
}
