import { useEffect, useState } from 'react';
import { Building2, Phone, Mail, Calendar, FileText } from 'lucide-react';
import AdminLayout from '../../../components/layout/AdminLayout';

interface Customer {
    id: string;
    name: string;
    address: string;
    phone: string;
    email: string;
    contractType: 'Monthly' | 'Quarterly' | 'Annual';
    visitFrequency: string;
    totalServices: number;
    lastServiceDate: string;
}

// Mock customer data
const mockCustomers: Customer[] = [
    {
        id: 'c1',
        name: '홍길동',
        address: '서울시 강남구 테헤란로 123',
        phone: '010-1234-5678',
        email: 'hong@example.com',
        contractType: 'Monthly',
        visitFrequency: '주 1회',
        totalServices: 12,
        lastServiceDate: '2026-01-06',
    },
    {
        id: 'c2',
        name: '김민지',
        address: '서울시 송파구 올림픽로 456',
        phone: '010-2345-6789',
        email: 'kim@example.com',
        contractType: 'Quarterly',
        visitFrequency: '격주',
        totalServices: 8,
        lastServiceDate: '2026-01-05',
    },
    {
        id: 'c3',
        name: '박지성',
        address: '경기도 성남시 분당구 789',
        phone: '010-3456-7890',
        email: 'park@example.com',
        contractType: 'Annual',
        visitFrequency: '월 2회',
        totalServices: 24,
        lastServiceDate: '2026-01-04',
    },
    {
        id: 'c4',
        name: '이수현',
        address: '서울시 마포구 홍대입구로 321',
        phone: '010-4567-8901',
        email: 'lee@example.com',
        contractType: 'Monthly',
        visitFrequency: '주 2회',
        totalServices: 6,
        lastServiceDate: '2026-01-03',
    },
    {
        id: 'c5',
        name: '정민호',
        address: '인천시 연수구 송도동 654',
        phone: '010-5678-9012',
        email: 'jung@example.com',
        contractType: 'Annual',
        visitFrequency: '월 1회',
        totalServices: 18,
        lastServiceDate: '2026-01-02',
    },
];

const contractBadgeStyles: Record<string, string> = {
    Monthly: 'bg-blue-100 text-blue-700',
    Quarterly: 'bg-green-100 text-green-700',
    Annual: 'bg-purple-100 text-purple-700',
};

const contractLabels: Record<string, string> = {
    Monthly: '월간',
    Quarterly: '분기',
    Annual: '연간',
};

export default function CustomerListPage() {
    const [customers] = useState<Customer[]>(mockCustomers);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [filter, setFilter] = useState<string>('all');

    const filteredCustomers = filter === 'all'
        ? customers
        : customers.filter(c => c.contractType === filter);

    // Stats
    const totalCustomers = customers.length;
    const monthlyCustomers = customers.filter(c => c.contractType === 'Monthly').length;
    const annualCustomers = customers.filter(c => c.contractType === 'Annual').length;

    return (
        <AdminLayout title="고객 관리" subtitle="고객 프로필 및 계약 정보를 관리합니다">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                    <p className="text-sm text-slate-500">전체 고객</p>
                    <p className="text-2xl font-bold text-slate-800">{totalCustomers}명</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                    <p className="text-sm text-slate-500">월간 계약</p>
                    <p className="text-2xl font-bold text-blue-600">{monthlyCustomers}명</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                    <p className="text-sm text-slate-500">연간 계약</p>
                    <p className="text-2xl font-bold text-purple-600">{annualCustomers}명</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                    <p className="text-sm text-slate-500">이번 달 서비스</p>
                    <p className="text-2xl font-bold text-green-600">32건</p>
                </div>
            </div>

            {/* Filter */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-6">
                <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-500">계약 유형:</span>
                    <div className="flex gap-2">
                        {['all', 'Monthly', 'Quarterly', 'Annual'].map(type => (
                            <button
                                key={type}
                                onClick={() => setFilter(type)}
                                className={`px-4 py-2 text-sm rounded-lg transition-colors ${filter === type
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                {type === 'all' ? '전체' : contractLabels[type]}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Customer List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredCustomers.map(customer => (
                    <div
                        key={customer.id}
                        onClick={() => setSelectedCustomer(customer)}
                        className={`bg-white rounded-xl border shadow-sm p-6 cursor-pointer transition-all hover:shadow-md ${selectedCustomer?.id === customer.id
                                ? 'border-blue-500 ring-2 ring-blue-100'
                                : 'border-slate-200'
                            }`}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                                    <Building2 className="w-6 h-6 text-slate-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-800">{customer.name}</h3>
                                    <p className="text-sm text-slate-500">{customer.address}</p>
                                </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${contractBadgeStyles[customer.contractType]}`}>
                                {contractLabels[customer.contractType]}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center gap-2 text-slate-600">
                                <Phone className="w-4 h-4 text-slate-400" />
                                {customer.phone}
                            </div>
                            <div className="flex items-center gap-2 text-slate-600">
                                <Mail className="w-4 h-4 text-slate-400" />
                                {customer.email}
                            </div>
                            <div className="flex items-center gap-2 text-slate-600">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                {customer.visitFrequency}
                            </div>
                            <div className="flex items-center gap-2 text-slate-600">
                                <FileText className="w-4 h-4 text-slate-400" />
                                총 {customer.totalServices}회 서비스
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Customer Detail Modal (Inline for simplicity) */}
            {selectedCustomer && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-slate-800">고객 상세 정보</h2>
                            <button
                                onClick={() => setSelectedCustomer(null)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                                    <Building2 className="w-8 h-8 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800">{selectedCustomer.name}</h3>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${contractBadgeStyles[selectedCustomer.contractType]}`}>
                                        {contractLabels[selectedCustomer.contractType]} 계약
                                    </span>
                                </div>
                            </div>

                            <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-slate-500">주소</span>
                                    <span className="text-slate-800">{selectedCustomer.address}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">연락처</span>
                                    <span className="text-slate-800">{selectedCustomer.phone}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">이메일</span>
                                    <span className="text-slate-800">{selectedCustomer.email}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">방문 주기</span>
                                    <span className="text-slate-800">{selectedCustomer.visitFrequency}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">총 서비스</span>
                                    <span className="text-slate-800">{selectedCustomer.totalServices}회</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">마지막 서비스</span>
                                    <span className="text-slate-800">{selectedCustomer.lastServiceDate}</span>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setSelectedCustomer(null)}
                                    className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-lg font-medium hover:bg-slate-200 transition-colors"
                                >
                                    닫기
                                </button>
                                <button className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                                    서비스 예약
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
