import type { FormSchema } from '../_mock/schemas';

// Pack definitions with form schemas and unique features
export interface PackFeature {
    id: string;
    name: string;
    description: string;
    icon: string;
}

export interface PackDefinition {
    id: string;
    title: string;
    icon: string;
    description: string;
    category: string;
    price: string;
    ticketType: string;
    formSchema: FormSchema;
    // Basic features included in all packs
    baseFeatures: string[];
    // Unique additional features for each pack
    additionalFeatures: PackFeature[];
}

// Helper to create options in the correct format
const opt = (value: string, label?: string): { label: string; value: string } => ({
    label: label || value,
    value: value.toLowerCase().replace(/\s+/g, '_'),
});

export const packDefinitions: PackDefinition[] = [
    {
        id: 'home-care',
        title: 'Home Care Pack',
        icon: '🏠',
        description: '가정 방문 케어 서비스를 위한 완벽한 템플릿 세트',
        category: '헬스케어',
        price: 'Free',
        ticketType: 'HomeCare',
        baseFeatures: ['체크리스트 템플릿', '서명 폼', '건강 보고서'],
        additionalFeatures: [
            { id: 'patient-history', name: '환자 히스토리', description: '과거 방문 기록 및 건강 추이 자동 추적', icon: '📋' },
            { id: 'medication-alert', name: '약물 알림', description: '복약 시간 알림 및 약물 상호작용 경고', icon: '💊' },
            { id: 'family-notify', name: '보호자 알림', description: '케어 완료 시 가족에게 자동 SMS/이메일 발송', icon: '👨‍👩‍👧' },
            { id: 'vital-chart', name: '바이탈 차트', description: '혈압/체온/맥박 추이 시각화 대시보드', icon: '📈' },
        ],
        formSchema: {
            id: 'home-care-schema',
            name: 'Home Care 체크리스트',
            fields: [
                { id: 'patient_name', label: '환자명', type: 'text', required: true },
                { id: 'visit_purpose', label: '방문 목적', type: 'select', required: true, options: [opt('정기 케어'), opt('응급 방문'), opt('상담')] },
                { id: 'vital_bp', label: '혈압 (mmHg)', type: 'text', required: true },
                { id: 'vital_temp', label: '체온 (°C)', type: 'number', required: true },
                { id: 'care_notes', label: '케어 내용', type: 'textarea', required: true },
                { id: 'next_visit', label: '다음 방문 일정', type: 'text', required: false },
                { id: 'guardian_signature', label: '보호자 서명', type: 'signature', required: true },
            ],
        },
    },
    {
        id: 'ac-repair',
        title: 'AC Repair Pack',
        icon: '❄️',
        description: '에어컨 설치 및 수리 서비스 전용 템플릿',
        category: '수리',
        price: 'Free',
        ticketType: 'ACRepair',
        baseFeatures: ['장비 점검 폼', '부품 목록', '견적서'],
        additionalFeatures: [
            { id: 'parts-inventory', name: '부품 재고 관리', description: '실시간 부품 재고 확인 및 자동 발주 알림', icon: '📦' },
            { id: 'quote-generator', name: '견적서 자동 생성', description: '부품비+인건비 자동 계산 PDF 견적서', icon: '🧾' },
            { id: 'warranty-tracker', name: 'A/S 보증 추적', description: '설치일 기준 보증 기간 자동 관리', icon: '🛡️' },
            { id: 'model-database', name: '모델 DB', description: '에어컨 모델별 매뉴얼/부품 정보 검색', icon: '🔍' },
        ],
        formSchema: {
            id: 'ac-repair-schema',
            name: 'AC 수리 점검표',
            fields: [
                { id: 'ac_model', label: '에어컨 모델', type: 'text', required: true },
                { id: 'issue_type', label: '문제 유형', type: 'select', required: true, options: [opt('냉방 불량'), opt('소음'), opt('누수'), opt('전원 이상'), opt('기타')] },
                { id: 'parts_used', label: '사용 부품', type: 'textarea', required: false },
                { id: 'repair_details', label: '수리 내용', type: 'textarea', required: true },
                { id: 'gas_refill', label: '가스 충전량 (g)', type: 'number', required: false },
                { id: 'test_result', label: '테스트 결과', type: 'select', required: true, options: [opt('정상'), opt('추가 점검 필요'), opt('부품 교체 예정')] },
                { id: 'customer_signature', label: '고객 서명', type: 'signature', required: true },
            ],
        },
    },
    {
        id: 'pet-sitter',
        title: 'Pet Sitter Pack',
        icon: '🐕',
        description: '반려동물 돌봄 서비스를 위한 맞춤 템플릿',
        category: '펫케어',
        price: 'Free',
        ticketType: 'PetSitter',
        baseFeatures: ['펫 프로필', '일일 리포트', '건강 체크'],
        additionalFeatures: [
            { id: 'pet-gallery', name: '펫 갤러리', description: '돌봄 중 사진/영상 자동 앨범 생성 및 공유', icon: '📸' },
            { id: 'walk-gps', name: '산책 GPS 트래킹', description: '산책 경로 실시간 추적 및 거리/시간 기록', icon: '🗺️' },
            { id: 'owner-realtime', name: '실시간 알림', description: '급여/산책/특이사항 보호자 실시간 푸시 알림', icon: '🔔' },
            { id: 'vet-connect', name: '수의사 연결', description: '응급 상황 시 제휴 동물병원 1:1 연결', icon: '🏥' },
        ],
        formSchema: {
            id: 'pet-sitter-schema',
            name: '펫 돌봄 리포트',
            fields: [
                { id: 'pet_name', label: '반려동물 이름', type: 'text', required: true },
                { id: 'pet_type', label: '종류', type: 'select', required: true, options: [opt('강아지'), opt('고양이'), opt('새'), opt('기타')] },
                { id: 'feeding', label: '급여 완료', type: 'select', required: true, options: [opt('완료'), opt('일부'), opt('거부')] },
                { id: 'walk_minutes', label: '산책 시간 (분)', type: 'number', required: false },
                { id: 'health_status', label: '건강 상태', type: 'select', required: true, options: [opt('양호'), opt('주의'), opt('이상')] },
                { id: 'activity_note', label: '활동 내용', type: 'textarea', required: true },
                { id: 'photo_note', label: '사진 메모', type: 'text', required: false },
                { id: 'owner_signature', label: '보호자 확인', type: 'signature', required: true },
            ],
        },
    },
    {
        id: 'cleaning',
        title: 'Cleaning Pro Pack',
        icon: '🧹',
        description: '청소 서비스 전문가를 위한 올인원 패키지',
        category: '청소',
        price: 'Free',
        ticketType: 'Cleaning',
        baseFeatures: ['청소 체크리스트', '전후 사진', '고객 피드백'],
        additionalFeatures: [
            { id: 'before-after', name: '전후 사진 비교', description: '슬라이더로 청소 전후 사진 비교 리포트', icon: '🖼️' },
            { id: 'recurring-schedule', name: '정기 청소 스케줄', description: '주간/격주/월간 반복 일정 자동 생성', icon: '🔄' },
            { id: 'supply-tracker', name: '용품 재고 관리', description: '청소 용품 사용량 추적 및 재구매 알림', icon: '🧴' },
            { id: 'quality-score', name: '품질 점수', description: 'AI 기반 청소 품질 자동 평가 시스템', icon: '⭐' },
        ],
        formSchema: {
            id: 'cleaning-schema',
            name: '청소 완료 체크리스트',
            fields: [
                { id: 'area_type', label: '청소 구역', type: 'select', required: true, options: [opt('거실'), opt('주방'), opt('화장실'), opt('침실'), opt('전체')] },
                { id: 'cleaning_items', label: '청소 항목', type: 'textarea', required: true },
                { id: 'special_request', label: '특별 요청 처리', type: 'textarea', required: false },
                { id: 'before_photo', label: '청소 전 상태 메모', type: 'text', required: false },
                { id: 'after_photo', label: '청소 후 상태 메모', type: 'text', required: false },
                { id: 'satisfaction', label: '만족도', type: 'select', required: true, options: [opt('매우 만족'), opt('만족'), opt('보통'), opt('불만족')] },
                { id: 'customer_signature', label: '고객 서명', type: 'signature', required: true },
            ],
        },
    },
    {
        id: 'plumbing',
        title: 'Plumbing Pack',
        icon: '🔧',
        description: '배관 수리 및 설치 서비스 템플릿',
        category: '수리',
        price: 'Free',
        ticketType: 'Plumbing',
        baseFeatures: ['파이프 점검', '견적 계산기', '보증서'],
        additionalFeatures: [
            { id: 'pipe-diagram', name: '배관 도면 뷰어', description: '건물 배관도 AR 오버레이 및 문제점 표시', icon: '📐' },
            { id: 'parts-compat', name: '부품 호환성 체크', description: '기존 배관 규격과 부품 호환성 자동 확인', icon: '🔩' },
            { id: 'water-calculator', name: '수압 계산기', description: '배관 길이/직경 기반 수압 손실 자동 계산', icon: '💧' },
            { id: 'emergency-kit', name: '긴급 출동 키트', description: '긴급 수리용 필수 부품 체크리스트', icon: '🚨' },
        ],
        formSchema: {
            id: 'plumbing-schema',
            name: '배관 수리 보고서',
            fields: [
                { id: 'issue_location', label: '문제 위치', type: 'select', required: true, options: [opt('주방'), opt('화장실'), opt('세탁실'), opt('외부'), opt('기타')] },
                { id: 'issue_type', label: '문제 유형', type: 'select', required: true, options: [opt('누수'), opt('막힘'), opt('교체'), opt('신규 설치')] },
                { id: 'parts_list', label: '사용 부품 목록', type: 'textarea', required: true },
                { id: 'labor_hours', label: '작업 시간 (시간)', type: 'number', required: true },
                { id: 'repair_note', label: '수리 내용', type: 'textarea', required: true },
                { id: 'warranty', label: '보증 기간', type: 'select', required: true, options: [opt('없음'), opt('1개월'), opt('3개월'), opt('6개월'), opt('1년')] },
                { id: 'customer_signature', label: '고객 서명', type: 'signature', required: true },
            ],
        },
    },
    {
        id: 'medical',
        title: 'Medical Visit Pack',
        icon: '⚕️',
        description: '의료 가정 방문 서비스 전용 템플릿',
        category: '헬스케어',
        price: 'Free',
        ticketType: 'Medical',
        baseFeatures: ['진료 기록', '처방전', 'HIPAA 동의서'],
        additionalFeatures: [
            { id: 'e-prescription', name: '전자처방전', description: '의약품 처방 후 약국 직접 전송 시스템', icon: '📝' },
            { id: 'insurance-link', name: '보험 연동', description: '실시간 건강보험 청구 및 본인부담금 계산', icon: '🏦' },
            { id: 'telemedicine', name: '원격 진료 연결', description: '화상 진료 연동 및 기록 통합 관리', icon: '📹' },
            { id: 'lab-results', name: '검사 결과 연동', description: '병원 검사 결과 자동 수신 및 환자 공유', icon: '🔬' },
        ],
        formSchema: {
            id: 'medical-schema',
            name: '의료 방문 기록',
            fields: [
                { id: 'patient_id', label: '환자 ID', type: 'text', required: true },
                { id: 'visit_type', label: '방문 유형', type: 'select', required: true, options: [opt('정기 진료'), opt('응급'), opt('처방'), opt('검진')] },
                { id: 'symptoms', label: '증상', type: 'textarea', required: true },
                { id: 'diagnosis', label: '진단', type: 'textarea', required: true },
                { id: 'prescription', label: '처방', type: 'textarea', required: false },
                { id: 'vital_signs', label: '활력 징후', type: 'text', required: true },
                { id: 'follow_up', label: '후속 조치', type: 'textarea', required: false },
                { id: 'consent_signature', label: '동의 서명', type: 'signature', required: true },
            ],
        },
    },
    {
        id: 'worker-tools',
        title: 'Worker Tools Pack',
        icon: '👷',
        description: '직원 업무 관리를 위한 필수 도구 모음',
        category: '직원관리',
        price: 'Free',
        ticketType: 'WorkerTools',
        baseFeatures: ['기본 출근부', '작업 목록', '알림'],
        additionalFeatures: [
            { id: 'today-schedule', name: '오늘의 일정', description: '직원이 오늘 배정된 작업을 타임라인 형태로 확인', icon: '📅' },
            { id: 'timesheet', name: '출퇴근 관리', description: '출근/퇴근 기록 및 근무시간 자동 계산', icon: '⏰' },
            { id: 'my-salary', name: '급여 확인', description: '이번 달 예상 급여 및 성과급 확인', icon: '💰' },
            { id: 'leave-request', name: '휴가 신청', description: '연차/병가/반차 신청 및 잔여 휴가 확인', icon: '🏖️' },
        ],
        formSchema: {
            id: 'worker-tools-schema',
            name: '직원 도구 설정',
            fields: [
                { id: 'enable_schedule', label: '일정 확인 허용', type: 'select', required: true, options: [opt('허용'), opt('비허용')] },
                { id: 'enable_timesheet', label: '출퇴근 기능 허용', type: 'select', required: true, options: [opt('허용'), opt('비허용')] },
                { id: 'enable_salary', label: '급여 확인 허용', type: 'select', required: true, options: [opt('허용'), opt('비허용')] },
                { id: 'enable_leave', label: '휴가 신청 허용', type: 'select', required: true, options: [opt('허용'), opt('비허용')] },
            ],
        },
    },
];


// Helper to get pack by ID
export const getPackById = (id: string): PackDefinition | undefined => {
    return packDefinitions.find(p => p.id === id);
};

// Helper to get installed pack definitions
export const getInstalledPacks = (installedPackIds: string[]): PackDefinition[] => {
    return packDefinitions.filter(p => installedPackIds.includes(p.id));
};

// Get available ticket types based on installed packs
export const getAvailableTicketTypes = (installedPackIds: string[]): { value: string; label: string; icon: string }[] => {
    const packs = getInstalledPacks(installedPackIds);
    return packs.map(p => ({
        value: p.ticketType,
        label: p.title.replace(' Pack', ''),
        icon: p.icon,
    }));
};

// Get form schema for ticket type
export const getFormSchemaByTicketType = (ticketType: string): FormSchema | undefined => {
    const pack = packDefinitions.find(p => p.ticketType === ticketType);
    return pack?.formSchema;
};
