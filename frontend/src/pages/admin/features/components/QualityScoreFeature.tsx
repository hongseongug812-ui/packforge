import { useState } from 'react';
import { generateReportPDF } from '../../../../lib/pdfUtils';

const QualityScoreFeature = () => {
    const [score] = useState(92);
    const [completedTasks] = useState(24);
    const [satisfaction] = useState(4.8);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleDownloadReport = async () => {
        setIsGenerating(true);
        try {
            console.log('📊 Starting quality score report generation...');
            generateReportPDF({
                title: 'Quality Score Report',
                sections: [
                    {
                        heading: 'Summary',
                        content: `Average Quality Score: ${score} (Excellent)\nCompleted Tasks: ${completedTasks}\nCustomer Satisfaction: ${satisfaction}/5.0`
                    },
                    {
                        heading: 'Details',
                        content: 'This month performance is above average. Keep up the good work!'
                    }
                ]
            });
            console.log('✅ Report generated!');
        } catch (error) {
            console.error('❌ Report generation failed:', error);
            alert('리포트 생성에 실패했습니다: ' + (error as Error).message);
        } finally {
            setIsGenerating(false);
        }
    };

    const getScoreGrade = (s: number) => {
        if (s >= 90) return { grade: '우수', color: 'from-green-400 to-emerald-500' };
        if (s >= 70) return { grade: '양호', color: 'from-blue-400 to-blue-500' };
        if (s >= 50) return { grade: '보통', color: 'from-yellow-400 to-yellow-500' };
        return { grade: '미흡', color: 'from-red-400 to-red-500' };
    };

    const { grade, color } = getScoreGrade(score);

    return (
        <div className="space-y-4">
            {/* Main Score Display */}
            <div className={`bg-gradient-to-br ${color} rounded-xl p-8 text-white text-center`}>
                <p className="text-sm opacity-80">평균 품질 점수</p>
                <p className="text-6xl font-bold mt-2">{score}</p>
                <p className="text-sm mt-1">⭐ {grade}</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-sm text-slate-500">이번 달 완료</p>
                    <p className="text-2xl font-bold">{completedTasks}건</p>
                </div>
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-sm text-slate-500">고객 만족도</p>
                    <p className="text-2xl font-bold">{satisfaction}/5.0</p>
                </div>
            </div>

            {/* Download Button */}
            <button
                onClick={() => handleDownloadReport()}
                disabled={isGenerating}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
                {isGenerating ? (
                    <>
                        <span className="animate-spin">⏳</span>
                        생성 중...
                    </>
                ) : (
                    <>📊 상세 리포트 다운로드</>
                )}
            </button>
        </div>
    );
};

export default QualityScoreFeature;
