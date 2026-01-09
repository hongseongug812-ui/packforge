// 폼 필드 타입 정의
export type FieldType = 'text' | 'number' | 'textarea' | 'select' | 'signature';

export interface FormFieldOption {
    label: string;
    value: string;
}

export interface FormField {
    id: string;
    type: FieldType;
    label: string;
    placeholder?: string;
    required?: boolean;
    options?: FormFieldOption[]; // for select type
}

export interface FormSchema {
    id: string;
    name: string;
    fields: FormField[];
}

// Care (돌봄) 타입 폼 스키마
export const careFormSchema: FormSchema = {
    id: 'care',
    name: '돌봄 서비스 완료 폼',
    fields: [
        {
            id: 'bloodPressure',
            type: 'text',
            label: '혈압',
            placeholder: '예: 120/80',
            required: true,
        },
        {
            id: 'mealStatus',
            type: 'select',
            label: '식사 상태',
            required: true,
            options: [
                { label: '정상 식사', value: 'normal' },
                { label: '소량 식사', value: 'partial' },
                { label: '식사 거부', value: 'refused' },
                { label: '해당 없음', value: 'na' },
            ],
        },
        {
            id: 'patientCondition',
            type: 'textarea',
            label: '환자 상태',
            placeholder: '환자의 전반적인 상태를 기술해 주세요...',
            required: true,
        },
    ],
};

// Repair (수리) 타입 폼 스키마
export const repairFormSchema: FormSchema = {
    id: 'repair',
    name: '수리 서비스 완료 폼',
    fields: [
        {
            id: 'partsUsed',
            type: 'text',
            label: '사용 부품',
            placeholder: '예: 압축기, 필터',
            required: false,
        },
        {
            id: 'cost',
            type: 'number',
            label: '수리 비용 (원)',
            placeholder: '0',
            required: true,
        },
        {
            id: 'customerSignature',
            type: 'signature',
            label: '고객 서명',
            required: true,
        },
    ],
};

// 타입별 스키마 매핑
export const formSchemas: Record<string, FormSchema> = {
    Care: careFormSchema,
    Repair: repairFormSchema,
};
