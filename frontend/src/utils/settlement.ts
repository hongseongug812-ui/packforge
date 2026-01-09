// 정산 계산 유틸리티

interface Worker {
    id: string;
    name: string;
    hourlyRate: number;
    color: string;
}

interface Ticket {
    id: string;
    title: string;
    status: string;
    schedule: { start: string; end: string };
    assignedWorkerId?: string;
}

export interface WorkerSettlement {
    workerId: string;
    workerName: string;
    workerColor: string;
    hourlyRate: number;
    workedHours: number;
    totalPay: number;
    taskCount: number;
    completedTickets: Ticket[];
}

export interface MonthlySettlement {
    year: number;
    month: number;
    totalRevenue: number; // Mock 매출
    totalLaborCost: number; // 인건비 합계
    netProfit: number; // 순이익
    workerSettlements: WorkerSettlement[];
}

/**
 * 티켓 지속 시간 계산 (시간 단위)
 */
function getTicketDurationHours(ticket: Ticket): number {
    const start = new Date(ticket.schedule.start);
    const end = new Date(ticket.schedule.end);
    const durationMs = end.getTime() - start.getTime();
    return durationMs / (1000 * 60 * 60); // 밀리초 → 시간
}

/**
 * 티켓이 해당 월에 완료되었는지 확인
 */
function isTicketInMonth(ticket: Ticket, year: number, month: number): boolean {
    const ticketDate = new Date(ticket.schedule.start);
    return ticketDate.getFullYear() === year && ticketDate.getMonth() === month;
}

/**
 * 월별 정산 계산
 * @param tickets 전체 티켓 목록
 * @param workers 전체 직원 목록
 * @param year 연도
 * @param month 월 (0-indexed: 0 = 1월)
 * @returns MonthlySettlement
 */
export function calculateSettlement(
    tickets: Ticket[],
    workers: Worker[],
    year: number,
    month: number
): MonthlySettlement {
    // Done 상태이며 해당 월에 완료된 티켓만 필터링
    const doneTicketsInMonth = tickets.filter(
        t => t.status === 'Done' && isTicketInMonth(t, year, month)
    );

    // 직원별 정산 계산
    const workerSettlements: WorkerSettlement[] = workers.map(worker => {
        // 해당 직원이 완료한 티켓
        const workerTickets = doneTicketsInMonth.filter(
            t => t.assignedWorkerId === worker.id
        );

        // 총 근무 시간
        const workedHours = workerTickets.reduce(
            (sum, t) => sum + getTicketDurationHours(t),
            0
        );

        // 급여 계산: 시간 × 시급
        const totalPay = workedHours * worker.hourlyRate;

        return {
            workerId: worker.id,
            workerName: worker.name,
            workerColor: worker.color,
            hourlyRate: worker.hourlyRate,
            workedHours: Math.round(workedHours * 10) / 10, // 소수점 1자리
            totalPay: Math.round(totalPay),
            taskCount: workerTickets.length,
            completedTickets: workerTickets,
        };
    });

    // 총 인건비
    const totalLaborCost = workerSettlements.reduce(
        (sum, ws) => sum + ws.totalPay,
        0
    );

    // Mock 매출: 티켓당 고정 금액 (예: 완료된 티켓 × 50,000원)
    const revenuePerTicket = 50000;
    const totalRevenue = doneTicketsInMonth.length * revenuePerTicket;

    // 순이익
    const netProfit = totalRevenue - totalLaborCost;

    return {
        year,
        month,
        totalRevenue,
        totalLaborCost,
        netProfit,
        workerSettlements,
    };
}

/**
 * 월 표시 포맷 (예: "2026년 1월")
 */
export function formatMonth(year: number, month: number): string {
    return `${year}년 ${month + 1}월`;
}
