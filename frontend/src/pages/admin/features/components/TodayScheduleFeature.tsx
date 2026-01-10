import { useState } from 'react';
import {
    Calendar, Clock, Check, Users, Eye, Search, Filter,
    ChevronRight, Play, CheckCircle, Timer, User
} from 'lucide-react';
import { useBrandStore } from '../../../../store/useBrandStore';
import { useAppStore } from '../../../../store/useAppStore';

interface Employee {
    id: string;
    name: string;
    email: string;
    role: string;
    enabled: boolean;
}

const mockEmployees: Employee[] = [
    { id: '1', name: '김철수', email: 'kim@example.com', role: '기술자', enabled: true },
    { id: '2', name: '이영희', email: 'lee@example.com', role: '케어 담당', enabled: true },
    { id: '3', name: '박민수', email: 'park@example.com', role: '기술자', enabled: false },
    { id: '4', name: '최지현', email: 'choi@example.com', role: '케어 담당', enabled: true },
];

export default function TodayScheduleFeature() {
    const { primaryColor } = useBrandStore();
    const [employees, setEmployees] = useState(mockEmployees);
    const [search, setSearch] = useState('');

    const filteredEmployees = employees.filter(e =>
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.email.toLowerCase().includes(search.toLowerCase())
    );

    const toggleEmployee = (id: string) => {
        setEmployees(prev => prev.map(e =>
            e.id === id ? { ...e, enabled: !e.enabled } : e
        ));
    };

    const enabledCount = employees.filter(e => e.enabled).length;

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                            <Users className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">전체 직원</p>
                            <p className="text-xl font-bold text-slate-800">{employees.length}명</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">활성화</p>
                            <p className="text-xl font-bold text-green-600">{enabledCount}명</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                            <Timer className="w-5 h-5 text-slate-600" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">비활성화</p>
                            <p className="text-xl font-bold text-slate-600">{employees.length - enabledCount}명</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Description */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                        <p className="font-medium text-blue-800">오늘의 일정 기능</p>
                        <p className="text-sm text-blue-600 mt-1">
                            활성화된 직원은 자신에게 배정된 오늘의 작업을 타임라인 형태로 확인할 수 있습니다.
                            현재 진행 중인 작업이 강조되며, 상세 정보 확인 및 네비게이션 연동이 가능합니다.
                        </p>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="직원 이름 또는 이메일 검색..."
                    className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Employee List */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">직원별 기능 활성화</h3>
                    <button
                        onClick={() => setEmployees(prev => prev.map(e => ({ ...e, enabled: true })))}
                        className="text-sm px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                        style={{ color: primaryColor }}
                    >
                        전체 활성화
                    </button>
                </div>
                <div className="divide-y divide-slate-100">
                    {filteredEmployees.map(employee => (
                        <div
                            key={employee.id}
                            className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                                    <User className="w-5 h-5 text-slate-500" />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-800">{employee.name}</p>
                                    <p className="text-sm text-slate-500">{employee.email} · {employee.role}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => toggleEmployee(employee.id)}
                                className={`relative w-14 h-7 rounded-full transition-colors ${employee.enabled ? '' : 'bg-slate-200'
                                    }`}
                                style={{ backgroundColor: employee.enabled ? primaryColor : undefined }}
                            >
                                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${employee.enabled ? 'right-1' : 'left-1'
                                    }`} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
