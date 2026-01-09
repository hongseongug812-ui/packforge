import { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import type { FormField, FormSchema } from '../../_mock/schemas';

interface DynamicFormRendererProps {
    schema: FormSchema;
    onSubmit: (data: Record<string, unknown>) => void;
    initialData?: Record<string, unknown>;
}

export default function DynamicFormRenderer({
    schema,
    onSubmit,
    initialData = {},
}: DynamicFormRendererProps) {
    const [formData, setFormData] = useState<Record<string, unknown>>(initialData);
    const signatureRefs = useRef<Record<string, SignatureCanvas | null>>({});

    const handleChange = (fieldId: string, value: unknown) => {
        setFormData(prev => ({ ...prev, [fieldId]: value }));
    };

    const handleClearSignature = (fieldId: string) => {
        const ref = signatureRefs.current[fieldId];
        if (ref) {
            ref.clear();
            setFormData(prev => ({ ...prev, [fieldId]: null }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // 서명 필드 데이터 수집
        schema.fields.forEach(field => {
            if (field.type === 'signature') {
                const ref = signatureRefs.current[field.id];
                if (ref && !ref.isEmpty()) {
                    formData[field.id] = ref.toDataURL();
                }
            }
        });

        onSubmit(formData);
    };

    const renderField = (field: FormField) => {
        const baseInputClass =
            'w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors';

        switch (field.type) {
            case 'text':
                return (
                    <input
                        type="text"
                        id={field.id}
                        value={(formData[field.id] as string) || ''}
                        onChange={e => handleChange(field.id, e.target.value)}
                        placeholder={field.placeholder}
                        required={field.required}
                        className={baseInputClass}
                    />
                );

            case 'number':
                return (
                    <input
                        type="number"
                        id={field.id}
                        value={(formData[field.id] as number) || ''}
                        onChange={e => handleChange(field.id, e.target.value ? Number(e.target.value) : '')}
                        placeholder={field.placeholder}
                        required={field.required}
                        className={baseInputClass}
                    />
                );

            case 'textarea':
                return (
                    <textarea
                        id={field.id}
                        value={(formData[field.id] as string) || ''}
                        onChange={e => handleChange(field.id, e.target.value)}
                        placeholder={field.placeholder}
                        required={field.required}
                        rows={4}
                        className={`${baseInputClass} resize-none`}
                    />
                );

            case 'select':
                return (
                    <select
                        id={field.id}
                        value={(formData[field.id] as string) || ''}
                        onChange={e => handleChange(field.id, e.target.value)}
                        required={field.required}
                        className={baseInputClass}
                    >
                        <option value="">선택하세요</option>
                        {field.options?.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                );

            case 'signature':
                return (
                    <div className="space-y-2">
                        <div className="border-2 border-dashed border-gray-300 rounded-lg bg-white overflow-hidden">
                            <SignatureCanvas
                                ref={ref => {
                                    signatureRefs.current[field.id] = ref;
                                }}
                                canvasProps={{
                                    width: 500,
                                    height: 200,
                                    className: 'signature-canvas w-full',
                                    style: { width: '100%', height: '200px' },
                                }}
                                backgroundColor="white"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => handleClearSignature(field.id)}
                            className="px-4 py-1 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                            🗑️ 지우기
                        </button>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">
                {schema.name}
            </h3>

            {schema.fields.map(field => (
                <div key={field.id} className="space-y-2">
                    <label
                        htmlFor={field.id}
                        className="block text-sm font-medium text-gray-700"
                    >
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    {renderField(field)}
                </div>
            ))}

            <div className="pt-4 border-t">
                <button
                    type="submit"
                    className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                    ✅ 제출하기
                </button>
            </div>
        </form>
    );
}
