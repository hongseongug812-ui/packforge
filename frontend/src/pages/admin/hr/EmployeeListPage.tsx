import { useEffect, useState } from 'react';
import AdminLayout from '../../../components/layout/AdminLayout';
import { useBrandStore } from '../../../store/useBrandStore';
import {
    Users, Search, Filter, Plus, Mail, Phone, Calendar, Briefcase,
    DollarSign, Shield, Clock, ChevronDown, MoreVertical, Edit2, Trash2,
    UserCheck, UserX, Coffee, Grid, List, Star
} from 'lucide-react';

interface Worker {
    id: string;
    name: string;
    color: string;
    phoneNumber: string;
    email: string;
    role: 'Manager' | 'Staff';
    hourlyRate: number;
    employmentType: 'Full-time' | 'Contract';
    status: 'Active' | 'Inactive' | 'OnLeave';
    joinedAt: string;
}

const API_BASE = 'http://localhost:4000';

const roleLabels = { Manager: '관리자', Staff: '직원' };
const employmentLabels = { 'Full-time': '정규직', Contract: '계약직' };
const statusLabels = { Active: '재직', Inactive: '퇴직', OnLeave: '휴직' };
const statusIcons = { Active: UserCheck, Inactive: UserX, OnLeave: Coffee };

// Stats Card Component
const StatCard = ({ icon: Icon, label, value, color, bgColor, subValue }: {
    icon: React.ElementType; label: string; value: string | number; color: string; bgColor: string; subValue?: string;
}) => (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
        <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${bgColor}`}>
                <Icon className={`w-7 h-7 ${color}`} />
            </div>
            <div>
                <p className="text-3xl font-bold text-slate-800">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
                {subValue && <p className="text-xs text-slate-400 mt-1">{subValue}</p>}
            </div>
        </div>
    </div>
);

// Employee Card Component
const EmployeeCard = ({ worker, onEdit, primaryColor }: { worker: Worker; onEdit: (w: Worker) => void; primaryColor: string }) => {
    const StatusIcon = statusIcons[worker.status];
    const joinDate = new Date(worker.joinedAt);
    const tenure = Math.floor((Date.now() - joinDate.getTime()) / (1000 * 60 * 60 * 24 * 30));

    return (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-lg transition-all group">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-md"
                        style={{ backgroundColor: worker.color }}
                    >
                        {worker.name[0]}
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 text-lg">{worker.name}</h3>
                        <div className="flex items-center gap-2">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${worker.role === 'Manager' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                {roleLabels[worker.role]}
                            </span>
                            <span className="text-xs text-slate-400">{employmentLabels[worker.employmentType]}</span>
                        </div>
                    </div>
                </div>
                <button
                    onClick={() => onEdit(worker)}
                    className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-all"
                >
                    <Edit2 className="w-4 h-4" />
                </button>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{worker.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span>{worker.phoneNumber}</span>
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-700">₩{worker.hourlyRate.toLocaleString()}/시간</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-xs text-slate-500">{tenure}개월 근무</span>
                    </div>
                </div>
                <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${worker.status === 'Active' ? 'bg-green-100 text-green-700' :
                        worker.status === 'OnLeave' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-slate-100 text-slate-600'
                    }`}>
                    <StatusIcon className="w-3 h-3" />
                    {statusLabels[worker.status]}
                </div>
            </div>
        </div>
    );
};

export default function EmployeeListPage() {
    const { primaryColor } = useBrandStore();
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
    const [editForm, setEditForm] = useState<Partial<Worker>>({});
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [roleFilter, setRoleFilter] = useState<string>('all');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    useEffect(() => { fetchWorkers(); }, []);

    const fetchWorkers = async () => {
        try {
            const res = await fetch(`${API_BASE}/api/workers`);
            const data = await res.json();
            setWorkers(data);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch workers:', err);
            setLoading(false);
        }
    };

    const handleEdit = (worker: Worker) => {
        setEditingWorker(worker);
        setEditForm({ ...worker });
    };

    const handleSave = async () => {
        if (!editingWorker) return;
        try {
            const res = await fetch(`${API_BASE}/api/workers/${editingWorker.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm),
            });
            if (res.ok) {
                setEditingWorker(null);
                fetchWorkers();
            }
        } catch (err) {
            console.error('Failed to update worker:', err);
        }
    };

    // Filtered workers
    const filteredWorkers = workers
        .filter(w => searchQuery === '' || w.name.toLowerCase().includes(searchQuery.toLowerCase()) || w.email.toLowerCase().includes(searchQuery.toLowerCase()))
        .filter(w => statusFilter === 'all' || w.status === statusFilter)
        .filter(w => roleFilter === 'all' || w.role === roleFilter);

    // Stats
    const activeCount = workers.filter(w => w.status === 'Active').length;
    const managerCount = workers.filter(w => w.role === 'Manager').length;
    const avgHourlyRate = workers.length > 0 ? Math.round(workers.reduce((sum, w) => sum + w.hourlyRate, 0) / workers.length) : 0;
    const fullTimeCount = workers.filter(w => w.employmentType === 'Full-time').length;

    if (loading) {
        return (
            <AdminLayout title="직원 관리" subtitle="HR 및 급여 관리">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="직원 관리" subtitle="팀원을 효율적으로 관리하세요">
            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <StatCard icon={Users} label="전체 직원" value={`${workers.length}명`} color="text-blue-600" bgColor="bg-blue-100" subValue={`정규직 ${fullTimeCount}명`} />
                <StatCard icon={UserCheck} label="재직자" value={`${activeCount}명`} color="text-green-600" bgColor="bg-green-100" subValue={`${Math.round((activeCount / workers.length) * 100)}% 가동률`} />
                <StatCard icon={Shield} label="관리자" value={`${managerCount}명`} color="text-purple-600" bgColor="bg-purple-100" subValue={`전체 ${workers.length - managerCount}명 관리`} />
                <StatCard icon={DollarSign} label="평균 시급" value={`₩${avgHourlyRate.toLocaleString()}`} color="text-orange-600" bgColor="bg-orange-100" subValue="시간당" />
            </div>

            {/* Toolbar */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-6">
                <div className="flex flex-wrap items-center gap-4">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="이름 또는 이메일로 검색..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="all">모든 상태</option>
                        <option value="Active">재직</option>
                        <option value="OnLeave">휴직</option>
                        <option value="Inactive">퇴직</option>
                    </select>

                    {/* Role Filter */}
                    <select
                        value={roleFilter}
                        onChange={e => setRoleFilter(e.target.value)}
                        className="px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="all">모든 역할</option>
                        <option value="Manager">관리자</option>
                        <option value="Staff">직원</option>
                    </select>

                    {/* View Toggle */}
                    <div className="flex rounded-xl border border-slate-200 overflow-hidden">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2.5 transition-colors ${viewMode === 'grid' ? 'text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                            style={viewMode === 'grid' ? { backgroundColor: primaryColor } : {}}
                        >
                            <Grid className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2.5 transition-colors ${viewMode === 'list' ? 'text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                            style={viewMode === 'list' ? { backgroundColor: primaryColor } : {}}
                        >
                            <List className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Add Button */}
                    <button
                        className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all"
                        style={{ backgroundColor: primaryColor }}
                    >
                        <Plus className="w-5 h-5" />
                        직원 추가
                    </button>
                </div>

                {/* Results Count */}
                <div className="mt-3 text-sm text-slate-500">
                    {filteredWorkers.length}명의 직원 표시 중
                </div>
            </div>

            {/* Employee Grid/List */}
            {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredWorkers.map(worker => (
                        <EmployeeCard key={worker.id} worker={worker} onEdit={handleEdit} primaryColor={primaryColor} />
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">직원</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">역할</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">연락처</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">시급</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">상태</th>
                                <th className="px-6 py-4 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredWorkers.map(worker => {
                                const StatusIcon = statusIcons[worker.status];
                                return (
                                    <tr key={worker.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold" style={{ backgroundColor: worker.color }}>
                                                    {worker.name[0]}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-slate-800">{worker.name}</p>
                                                    <p className="text-xs text-slate-500">{worker.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${worker.role === 'Manager' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                                {roleLabels[worker.role]}
                                            </span>
                                            <p className="text-xs text-slate-400 mt-1">{employmentLabels[worker.employmentType]}</p>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{worker.phoneNumber}</td>
                                        <td className="px-6 py-4 font-semibold text-slate-700">₩{worker.hourlyRate.toLocaleString()}</td>
                                        <td className="px-6 py-4">
                                            <span className={`flex items-center gap-1.5 w-fit px-2 py-1 rounded-full text-xs font-medium ${worker.status === 'Active' ? 'bg-green-100 text-green-700' :
                                                    worker.status === 'OnLeave' ? 'bg-yellow-100 text-yellow-700' :
                                                        'bg-slate-100 text-slate-600'
                                                }`}>
                                                <StatusIcon className="w-3 h-3" />
                                                {statusLabels[worker.status]}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => handleEdit(worker)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {filteredWorkers.length === 0 && (
                <div className="text-center py-16">
                    <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-lg font-medium text-slate-600">검색 결과가 없습니다</p>
                    <p className="text-slate-400">다른 검색어나 필터를 시도해보세요</p>
                </div>
            )}

            {/* Edit Modal */}
            {editingWorker && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                        {/* Modal Header */}
                        <div className="p-6 border-b" style={{ background: `linear-gradient(135deg, ${primaryColor}20, ${primaryColor}10)` }}>
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-xl font-bold" style={{ backgroundColor: editForm.color || primaryColor }}>
                                    {editForm.name?.[0] || '?'}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">직원 정보 수정</h3>
                                    <p className="text-sm text-slate-500">{editingWorker.name}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">이름</label>
                                    <input type="text" value={editForm.name || ''} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">역할</label>
                                    <select value={editForm.role || 'Staff'} onChange={e => setEditForm({ ...editForm, role: e.target.value as 'Manager' | 'Staff' })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500">
                                        <option value="Manager">관리자</option>
                                        <option value="Staff">직원</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">고용형태</label>
                                    <select value={editForm.employmentType || 'Full-time'} onChange={e => setEditForm({ ...editForm, employmentType: e.target.value as 'Full-time' | 'Contract' })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500">
                                        <option value="Full-time">정규직</option>
                                        <option value="Contract">계약직</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">시급 (원)</label>
                                    <input type="number" value={editForm.hourlyRate || 0} onChange={e => setEditForm({ ...editForm, hourlyRate: Number(e.target.value) })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">이메일</label>
                                    <input type="email" value={editForm.email || ''} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">연락처</label>
                                    <input type="text" value={editForm.phoneNumber || ''} onChange={e => setEditForm({ ...editForm, phoneNumber: e.target.value })} className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">상태</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {(['Active', 'OnLeave', 'Inactive'] as const).map(status => {
                                        const Icon = statusIcons[status];
                                        return (
                                            <button
                                                key={status}
                                                onClick={() => setEditForm({ ...editForm, status })}
                                                className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${editForm.status === status ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}
                                            >
                                                <Icon className="w-4 h-4" />
                                                <span className="text-sm font-medium">{statusLabels[status]}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 bg-slate-50 flex gap-3">
                            <button onClick={() => setEditingWorker(null)} className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-slate-700 hover:bg-white font-medium transition-colors">
                                취소
                            </button>
                            <button onClick={handleSave} className="flex-1 px-4 py-3 text-white rounded-xl font-medium transition-all hover:shadow-lg" style={{ backgroundColor: primaryColor }}>
                                저장하기
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
