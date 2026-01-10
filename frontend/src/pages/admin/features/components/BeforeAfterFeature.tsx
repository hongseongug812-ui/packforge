import { useState } from 'react';
import { generateReportPDF } from '../../../../lib/pdfUtils';

const BeforeAfterFeature = () => {
    const [beforeImage] = useState<string | null>('🏚️');
    const [afterImage] = useState<string | null>('🏠');
    const [sliderPosition, setSliderPosition] = useState(50);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerateReport = async () => {
        setIsGenerating(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        generateReportPDF({
            title: 'Before & After Comparison Report',
            sections: [
                { heading: 'Summary', content: 'Cleaning service completed successfully.' },
                { heading: 'Details', content: 'Before and after comparison shows excellent results.' }
            ]
        });
        setIsGenerating(false);
    };

    return (
        <div className="space-y-4">
            <div className="bg-white rounded-xl border p-6">
                <h3 className="text-lg font-semibold mb-4">📸 Before & After 비교</h3>
                <div className="relative h-64 bg-slate-100 rounded-lg overflow-hidden">
                    <div className="absolute inset-0 flex">
                        <div className="flex-1 flex items-center justify-center text-6xl" style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}>
                            {beforeImage}
                            <span className="absolute top-2 left-2 px-2 py-1 bg-red-500 text-white text-xs rounded">BEFORE</span>
                        </div>
                        <div className="flex-1 flex items-center justify-center text-6xl" style={{ clipPath: `inset(0 0 0 ${sliderPosition}%)` }}>
                            {afterImage}
                            <span className="absolute top-2 right-2 px-2 py-1 bg-green-500 text-white text-xs rounded">AFTER</span>
                        </div>
                    </div>
                </div>
                <input type="range" min="0" max="100" value={sliderPosition} onChange={e => setSliderPosition(Number(e.target.value))} className="w-full mt-4" />
            </div>
            <button onClick={handleGenerateReport} disabled={isGenerating} className="w-full py-3 bg-blue-600 text-white rounded-lg disabled:opacity-50">
                {isGenerating ? '생성 중...' : '📄 리포트 생성'}
            </button>
        </div>
    );
};

export default BeforeAfterFeature;
