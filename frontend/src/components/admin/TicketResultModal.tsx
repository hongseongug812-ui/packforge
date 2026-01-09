interface TicketResult {
    formData?: Record<string, unknown>;
    checkInTime?: string;
}

interface Ticket {
    id: string;
    title: string;
    status: string;
    type: string;
    customer: { name: string; address: string };
    schedule: { start: string; end: string };
    assignedWorkerId?: string;
    result?: TicketResult;
}

interface Worker {
    id: string;
    name: string;
    color: string;
}

interface TicketResultModalProps {
    ticket: Ticket;
    worker?: Worker;
    onClose: () => void;
}

// 필드 라벨 한글 매핑
const fieldLabels: Record<string, string> = {
    bloodPressure: '혈압',
    mealStatus: '식사 상태',
    patientCondition: '환자 상태',
    partsUsed: '사용 부품',
    cost: '수리 비용',
    customerSignature: '고객 서명',
};

// 선택 옵션 한글 매핑
const optionLabels: Record<string, string> = {
    normal: '정상 식사',
    partial: '소량 식사',
    refused: '식사 거부',
    na: '해당 없음',
};

export default function TicketResultModal({
    ticket,
    worker,
    onClose,
}: TicketResultModalProps) {
    const result = ticket.result;
    const formData = result?.formData || {};

    const isBase64Image = (value: unknown): boolean => {
        return typeof value === 'string' && value.startsWith('data:image');
    };

    const formatValue = (_key: string, value: unknown): string => {
        if (value === null || value === undefined) return '-';
        if (typeof value === 'number') return value.toLocaleString('ko-KR');
        if (typeof value === 'string') {
            // 옵션 값 변환
            if (optionLabels[value]) return optionLabels[value];
            return value;
        }
        return String(value);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="px-6 py-4 border-b bg-gray-50 flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">📋 작업 결과 확인</h3>
                        <p className="text-sm text-gray-500">{ticket.title}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                    >
                        ×
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto flex-1">
                    {/* Ticket Info */}
                    <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                        <div>
                            <label className="text-sm text-gray-500">고객명</label>
                            <p className="font-medium">{ticket.customer.name}</p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">담당자</label>
                            <p className="font-medium flex items-center gap-2">
                                {worker && (
                                    <span
                                        className="w-3 h-3 rounded-full inline-block"
                                        style={{ backgroundColor: worker.color }}
                                    />
                                )}
                                {worker?.name || '-'}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">유형</label>
                            <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${ticket.type === 'Care'
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-orange-100 text-orange-700'
                                }`}>
                                {ticket.type === 'Care' ? '돌봄' : '수리'}
                            </span>
                        </div>
                        <div>
                            <label className="text-sm text-gray-500">완료 시간</label>
                            <p className="font-medium">
                                {result?.checkInTime
                                    ? new Date(result.checkInTime).toLocaleString('ko-KR')
                                    : '-'}
                            </p>
                        </div>
                    </div>

                    {/* Form Data */}
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">📝 제출된 데이터</h4>

                    {Object.keys(formData).length === 0 ? (
                        <p className="text-gray-500 text-center py-8">제출된 데이터가 없습니다.</p>
                    ) : (
                        <div className="space-y-4">
                            {Object.entries(formData).map(([key, value]) => (
                                <div key={key} className="border-b pb-4 last:border-b-0">
                                    <label className="text-sm font-medium text-gray-600 block mb-1">
                                        {fieldLabels[key] || key}
                                    </label>

                                    {isBase64Image(value) ? (
                                        <div className="mt-2">
                                            <div className="border rounded-lg overflow-hidden bg-white inline-block">
                                                <img
                                                    src={value as string}
                                                    alt="서명"
                                                    className="max-w-full h-auto"
                                                    style={{ maxHeight: '150px' }}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-gray-900 whitespace-pre-wrap">
                                            {formatValue(key, value)}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t bg-gray-50">
                    <button
                        onClick={onClose}
                        className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        닫기
                    </button>
                </div>
            </div>
        </div>
    );
}
