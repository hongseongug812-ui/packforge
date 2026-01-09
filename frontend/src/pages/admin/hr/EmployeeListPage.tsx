import { useEffect, useState } from 'react';
import AdminLayout from '../../../components/layout/AdminLayout';
import {
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    useReactTable,
} from '@tanstack/react-table';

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

const columnHelper = createColumnHelper<Worker>();

const roleLabels = { Manager: '관리자', Staff: '직원' };
const employmentLabels = { 'Full-time': '정규직', Contract: '계약직' };
const statusLabels = { Active: '재직', Inactive: '퇴직', OnLeave: '휴직' };
const statusColors = {
    Active: 'bg-green-100 text-green-800',
    Inactive: 'bg-gray-100 text-gray-800',
    OnLeave: 'bg-yellow-100 text-yellow-800',
};

export default function EmployeeListPage() {
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
    const [editForm, setEditForm] = useState<Partial<Worker>>({});

    useEffect(() => {
        fetchWorkers();
    }, []);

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

    const columns = [
        columnHelper.accessor('name', {
            header: '이름',
            cell: info => (
                <div className="flex items-center gap-2">
                    <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: info.row.original.color }}
                    />
                    <span className="font-medium">{info.getValue()}</span>
                </div>
            ),
        }),
        columnHelper.accessor('role', {
            header: '역할',
            cell: info => (
                <span className={`px-2 py-1 text-xs rounded-full ${info.getValue() === 'Manager' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                    {roleLabels[info.getValue()]}
                </span>
            ),
        }),
        columnHelper.accessor('employmentType', {
            header: '고용형태',
            cell: info => employmentLabels[info.getValue()],
        }),
        columnHelper.accessor('hourlyRate', {
            header: '시급',
            cell: info => `₩${info.getValue().toLocaleString()}`,
        }),
        columnHelper.accessor('status', {
            header: '상태',
            cell: info => (
                <span className={`px-2 py-1 text-xs rounded-full ${statusColors[info.getValue()]}`}>
                    {statusLabels[info.getValue()]}
                </span>
            ),
        }),
        columnHelper.accessor('email', {
            header: '이메일',
        }),
        columnHelper.accessor('phoneNumber', {
            header: '연락처',
        }),
        columnHelper.display({
            id: 'actions',
            header: '',
            cell: ({ row }) => (
                <button
                    onClick={() => handleEdit(row.original)}
                    className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                    수정
                </button>
            ),
        }),
    ];

    const table = useReactTable({
        data: workers,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    if (loading) {
        return (
            <AdminLayout title="직원 관리" subtitle="HR 및 급여 관리">
                <div className="flex items-center justify-center h-64">
                    <div className="text-lg text-gray-600">Loading...</div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="👥 직원 관리" subtitle="HR 및 급여 관리">
            <div>
                {/* Stats */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <p className="text-sm text-gray-500">전체 직원</p>
                        <p className="text-2xl font-bold text-gray-900">{workers.length}명</p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <p className="text-sm text-gray-500">재직자</p>
                        <p className="text-2xl font-bold text-green-600">
                            {workers.filter(w => w.status === 'Active').length}명
                        </p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <p className="text-sm text-gray-500">관리자</p>
                        <p className="text-2xl font-bold text-purple-600">
                            {workers.filter(w => w.role === 'Manager').length}명
                        </p>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border p-4">
                        <p className="text-sm text-gray-500">평균 시급</p>
                        <p className="text-2xl font-bold text-gray-900">
                            ₩{Math.round(workers.reduce((sum, w) => sum + w.hourlyRate, 0) / workers.length).toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            {table.getHeaderGroups().map(headerGroup => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map(header => (
                                        <th
                                            key={header.id}
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(header.column.columnDef.header, header.getContext())}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {table.getRowModel().rows.map(row => (
                                <tr key={row.id} className="hover:bg-gray-50">
                                    {row.getVisibleCells().map(cell => (
                                        <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Edit Dialog */}
            {editingWorker && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">직원 정보 수정</h3>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">이름</label>
                                    <input
                                        type="text"
                                        value={editForm.name || ''}
                                        onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">역할</label>
                                    <select
                                        value={editForm.role || 'Staff'}
                                        onChange={e => setEditForm({ ...editForm, role: e.target.value as 'Manager' | 'Staff' })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Manager">관리자</option>
                                        <option value="Staff">직원</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">고용형태</label>
                                    <select
                                        value={editForm.employmentType || 'Full-time'}
                                        onChange={e => setEditForm({ ...editForm, employmentType: e.target.value as 'Full-time' | 'Contract' })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Full-time">정규직</option>
                                        <option value="Contract">계약직</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">시급 (원)</label>
                                    <input
                                        type="number"
                                        value={editForm.hourlyRate || 0}
                                        onChange={e => setEditForm({ ...editForm, hourlyRate: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">이메일</label>
                                    <input
                                        type="email"
                                        value={editForm.email || ''}
                                        onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">연락처</label>
                                    <input
                                        type="text"
                                        value={editForm.phoneNumber || ''}
                                        onChange={e => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">상태</label>
                                <select
                                    value={editForm.status || 'Active'}
                                    onChange={e => setEditForm({ ...editForm, status: e.target.value as 'Active' | 'Inactive' | 'OnLeave' })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="Active">재직</option>
                                    <option value="OnLeave">휴직</option>
                                    <option value="Inactive">퇴직</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setEditingWorker(null)}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleSave}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                저장
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
