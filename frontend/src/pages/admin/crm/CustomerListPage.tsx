import { useState } from 'react';
import {
    Building2, Phone, Mail, Calendar, FileText, Search, Plus, Filter, Star,
    MapPin, Clock, ChevronRight, X, MessageSquare, History, TrendingUp
} from 'lucide-react';
import AdminLayout from '../../../components/layout/AdminLayout';
import { useBrandStore } from '../../../store/useBrandStore';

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
    rating?: number;
    notes?: string;
}

const mockCustomers: Customer[] = [
    { id: 'c1', name: '홍길동', address: '서울시 강남구 테헤란로 123', phone: '010-1234-5678', email: 'hong@example.com', contractType: 'Monthly', visitFrequency: '주 1회', totalServices: 12, lastServiceDate: '2026-01-06', rating: 5, notes: 'VIP 고객' },
    { id: 'c2', name: '김민지', address: '서울시 송파구 올림픽로 456', phone: '010-2345-6789', email: 'kim@example.com', contractType: 'Quarterly', visitFrequency: '격주', totalServices: 8, lastServiceDate: '2026-01-05', rating: 4 },
    { id: 'c3', name: '박지성', address: '경기도 성남시 분당구 789', phone: '010-3456-7890', email: 'park@example.com', contractType: 'Annual', visitFrequency: '월 2회', totalServices: 24, lastServiceDate: '2026-01-04', rating: 5, notes: '장기 고객' },
    { id: 'c4', name: '이수현', address: '서울시 마포구 홍대입구로 321', phone: '010-4567-8901', email: 'lee@example.com', contractType: 'Monthly', visitFrequency: '주 2회', totalServices: 6, lastServiceDate: '2026-01-03', rating: 4 },
    { id: 'c5', name: '정민호', address: '인천시 연수구 송도동 654', phone: '010-5678-9012', email: 'jung@example.com', contractType: 'Annual', visitFrequency: '월 1회', totalServices: 18, lastServiceDate: '2026-01-02', rating: 5 },
    { id: 'c6', name: '최지훈', address: '서울시 서초구 반포대로 111', phone: '010-6789-0123', email: 'choi@example.com', contractType: 'Quarterly', visitFrequency: '주 1회', totalServices: 15, lastServiceDate: '2026-01-01', rating: 3 },
];

const contractStyles: Record<string, { bg: string; text: string; label: string }> = {
    Monthly: { bg: 'bg-blue-100', text: 'text-blue-700', label: '월간' },
    Quarterly: { bg: 'bg-green-100', text: 'text-green-700', label: '분기' },
    Annual: { bg: 'bg-purple-100', text: 'text-purple-700', label: '연간' },
};

// Stats Card Component
const StatCard = ({ icon: Icon, label, value, subValue, color, bgColor }: {
    icon: React.ElementType; label: string; value: string | number; subValue?: string; color: string; bgColor: string;
}) => (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
        <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${bgColor}`}>
                <Icon className={`w-7 h-7 ${color}`} />
            </div>
            <div>
                <p className="text-3xl font-bold text-slate-800">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
                {subValue && <p className="text-xs text-slate-400">{subValue}</p>}
            </div>
        </div>
    </div>
);

// Customer Card Component
const CustomerCard = ({ customer, isSelected, onClick, primaryColor }: {
    customer: Customer; isSelected: boolean; onClick: () => void; primaryColor: string;
}) => {
    const style = contractStyles[customer.contractType];
    const daysSinceService = Math.floor((Date.now() - new Date(customer.lastServiceDate).getTime()) / (1000 * 60 * 60 * 24));

    return (
        <div
            onClick={onClick}
            className={`bg-white rounded-2xl border shadow-sm p-5 cursor-pointer transition-all hover:shadow-lg group ${isSelected ? 'ring-2' : 'border-slate-200'}`}
            style={isSelected ? { borderColor: primaryColor, '--tw-ring-color': `${primaryColor}40` } as React.CSSProperties : {}}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-xl font-bold" style={{ backgroundColor: primaryColor }}>
                        {customer.name[0]}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-800 text-lg">{customer.name}</h3>
                            {customer.notes && <span className="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full">{customer.notes}</span>}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            <span className="truncate max-w-[200px]">{customer.address}</span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
                        {style.label}
                    </span>
                    {customer.rating && (
                        <div className="flex items-center justify-end gap-1 mt-2">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-3 h-3 ${i < customer.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200'}`} />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="w-4 h-4 text-slate-400" />
                    {customer.phone}
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{customer.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {customer.visitFrequency}
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <FileText className="w-4 h-4 text-slate-400" />
                    총 {customer.totalServices}회
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="w-3 h-3" />
                    마지막 서비스: {daysSinceService}일 전
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-1 transition-all" />
            </div>
        </div>
    );
};

export default function CustomerListPage() {
    const { primaryColor } = useBrandStore();
    const [customers] = useState<Customer[]>(mockCustomers);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [filter, setFilter] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'lastService' | 'totalServices'>('name');

    const filteredCustomers = customers
        .filter(c => filter === 'all' || c.contractType === filter)
        .filter(c => searchQuery === '' || c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.address.toLowerCase().includes(searchQuery.toLowerCase()))
        .sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            if (sortBy === 'lastService') return new Date(b.lastServiceDate).getTime() - new Date(a.lastServiceDate).getTime();
            return b.totalServices - a.totalServices;
        });

    const totalCustomers = customers.length;
    const monthlyCustomers = customers.filter(c => c.contractType === 'Monthly').length;
    const annualCustomers = customers.filter(c => c.contractType === 'Annual').length;
    const totalServices = customers.reduce((sum, c) => sum + c.totalServices, 0);
    const avgRating = customers.filter(c => c.rating).reduce((sum, c) => sum + (c.rating || 0), 0) / customers.filter(c => c.rating).length;

    return (
        <AdminLayout title="고객 관리" subtitle="고객 프로필 및 계약 정보를 관리하세요">
            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                <StatCard icon={Building2} label="전체 고객" value={`${totalCustomers}명`} color="text-blue-600" bgColor="bg-blue-100" subValue="활성 고객" />
                <StatCard icon={Calendar} label="월간 계약" value={`${monthlyCustomers}명`} subValue={`${Math.round((monthlyCustomers / totalCustomers) * 100)}%`} color="text-purple-600" bgColor="bg-purple-100" />
                <StatCard icon={FileText} label="총 서비스" value={`${totalServices}건`} subValue={`고객당 평균 ${Math.round(totalServices / totalCustomers)}회`} color="text-green-600" bgColor="bg-green-100" />
                <StatCard icon={Star} label="평균 평점" value={avgRating.toFixed(1)} subValue="5점 만점" color="text-yellow-600" bgColor="bg-yellow-100" />
            </div>

            {/* Toolbar */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-6">
                <div className="flex flex-wrap items-center gap-4">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="이름 또는 주소로 검색..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Contract Filter */}
                    <div className="flex gap-2">
                        {['all', 'Monthly', 'Quarterly', 'Annual'].map(type => (
                            <button
                                key={type}
                                onClick={() => setFilter(type)}
                                className={`px-4 py-2 text-sm rounded-xl font-medium transition-all ${filter === type ? 'text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                style={filter === type ? { backgroundColor: primaryColor } : {}}
                            >
                                {type === 'all' ? '전체' : contractStyles[type].label}
                            </button>
                        ))}
                    </div>

                    {/* Sort */}
                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value as any)}
                        className="px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="name">이름순</option>
                        <option value="lastService">최근 서비스순</option>
                        <option value="totalServices">서비스 횟수순</option>
                    </select>

                    {/* Add Button */}
                    <button className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all" style={{ backgroundColor: primaryColor }}>
                        <Plus className="w-5 h-5" />
                        고객 추가
                    </button>
                </div>

                <div className="mt-3 text-sm text-slate-500">
                    {filteredCustomers.length}명의 고객 표시 중
                </div>
            </div>

            {/* Customer Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredCustomers.map(customer => (
                    <CustomerCard
                        key={customer.id}
                        customer={customer}
                        isSelected={selectedCustomer?.id === customer.id}
                        onClick={() => setSelectedCustomer(customer)}
                        primaryColor={primaryColor}
                    />
                ))}
            </div>

            {filteredCustomers.length === 0 && (
                <div className="text-center py-16">
                    <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-lg font-medium text-slate-600">검색 결과가 없습니다</p>
                    <p className="text-slate-400">다른 검색어나 필터를 시도해보세요</p>
                </div>
            )}

            {/* Customer Detail Modal */}
            {selectedCustomer && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
                        {/* Modal Header */}
                        <div className="p-6 border-b" style={{ background: `linear-gradient(135deg, ${primaryColor}20, ${primaryColor}10)` }}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-md" style={{ backgroundColor: primaryColor }}>
                                        {selectedCustomer.name[0]}
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-800">{selectedCustomer.name}</h2>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${contractStyles[selectedCustomer.contractType].bg} ${contractStyles[selectedCustomer.contractType].text}`}>
                                                {contractStyles[selectedCustomer.contractType].label} 계약
                                            </span>
                                            {selectedCustomer.notes && <span className="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full">{selectedCustomer.notes}</span>}
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedCustomer(null)} className="p-2 hover:bg-white/50 rounded-lg transition-colors">
                                    <X className="w-5 h-5 text-slate-500" />
                                </button>
                            </div>
                        </div>

                        <div className="p-6">
                            {/* Rating */}
                            {selectedCustomer.rating && (
                                <div className="flex items-center gap-2 mb-4">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-5 h-5 ${i < selectedCustomer.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200'}`} />
                                    ))}
                                    <span className="text-slate-500 text-sm ml-2">고객 평점</span>
                                </div>
                            )}

                            {/* Info Grid */}
                            <div className="bg-slate-50 rounded-xl p-4 space-y-3 mb-6">
                                <div className="flex items-center gap-3">
                                    <MapPin className="w-4 h-4 text-slate-400" />
                                    <span className="text-slate-800">{selectedCustomer.address}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Phone className="w-4 h-4 text-slate-400" />
                                    <span className="text-slate-800">{selectedCustomer.phone}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Mail className="w-4 h-4 text-slate-400" />
                                    <span className="text-slate-800">{selectedCustomer.email}</span>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-4 mb-6">
                                <div className="text-center p-3 bg-blue-50 rounded-xl">
                                    <p className="text-2xl font-bold text-blue-600">{selectedCustomer.totalServices}</p>
                                    <p className="text-xs text-slate-500">총 서비스</p>
                                </div>
                                <div className="text-center p-3 bg-green-50 rounded-xl">
                                    <p className="text-2xl font-bold text-green-600">{selectedCustomer.visitFrequency}</p>
                                    <p className="text-xs text-slate-500">방문 주기</p>
                                </div>
                                <div className="text-center p-3 bg-purple-50 rounded-xl">
                                    <p className="text-2xl font-bold text-purple-600">{selectedCustomer.lastServiceDate.slice(5)}</p>
                                    <p className="text-xs text-slate-500">마지막 서비스</p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="grid grid-cols-3 gap-3">
                                <button className="flex flex-col items-center gap-1 p-3 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
                                    <History className="w-5 h-5 text-slate-600" />
                                    <span className="text-xs text-slate-600">서비스 이력</span>
                                </button>
                                <button className="flex flex-col items-center gap-1 p-3 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
                                    <MessageSquare className="w-5 h-5 text-slate-600" />
                                    <span className="text-xs text-slate-600">메시지 발송</span>
                                </button>
                                <button className="flex flex-col items-center gap-1 p-3 rounded-xl text-white transition-colors" style={{ backgroundColor: primaryColor }}>
                                    <Calendar className="w-5 h-5" />
                                    <span className="text-xs">서비스 예약</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
