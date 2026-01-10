import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getPackById } from '../../../data/packDefinitions';
import { useBrandStore } from '../../../store/useBrandStore';
import { generateQuotePDF, generateReceiptPDF, generateReportPDF } from '../../../lib/pdfUtils';
import VideoConferenceModal from '../../../components/admin/VideoConferenceModal';
import { MapContainer, TileLayer, Polyline, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Import extracted feature components (MSA)
import {
    PatientHistoryFeature,
    MedicationAlertFeature,
    QuoteGeneratorFeature,
    FamilyNotifyFeature,
    WaterCalculatorFeature,
    EmergencyKitFeature,
    EPrescriptionFeature,
    InsuranceLinkFeature,
    LabResultsFeature,
    PartsInventoryFeature,
    VitalChartFeature,
    WarrantyTrackerFeature,
    ModelDatabaseFeature,
    TelemedicineFeature,
    PetGalleryFeature,
    WalkGpsFeature,
    OwnerRealtimeFeature,
    VetConnectFeature,
    BeforeAfterFeature,
    RecurringScheduleFeature,
    SupplyTrackerFeature,
    QualityScoreFeature,
    PipeDiagramFeature,
    PartsCompatFeature,
} from './components';




// Types
interface PatientRecord {
    id: string;
    date: string;
    name: string;
    purpose: string;
    bp: string;
    temp: number;
    status: string;
}

interface MedicationAlert {
    id: string;
    time: string;
    med: string;
    patient: string;
    completed: boolean;
}

interface Part {
    id: string;
    name: string;
    model: string;
    stock: number;
    price: number;
    purchaseUrl?: string;
}

// Shared Modal Component
const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-semibold mb-4">{title}</h3>
                {children}
            </div>
        </div>
    );
};

// PatientHistoryFeature is now imported from ./components

// MedicationAlertFeature is now imported from ./components

const _PartsInventoryFeature_INLINE = () => {
    const [parts, setParts] = useState<Part[]>([
        { id: '1', name: '압축기', model: 'LG 전모델', stock: 5, price: 250000, purchaseUrl: 'https://www.coupang.com/np/search?q=에어컨+압축기' },
        { id: '2', name: '냉매 R410A', model: '범용', stock: 12, price: 80000, purchaseUrl: 'https://www.coupang.com/np/search?q=냉매+R410A' },
        { id: '3', name: '필터', model: '삼성 2020+', stock: 2, price: 15000, purchaseUrl: 'https://www.coupang.com/np/search?q=에어컨+필터' },
        { id: '4', name: '팬 모터', model: '범용', stock: 0, price: 120000, purchaseUrl: 'https://www.coupang.com/np/search?q=에어컨+팬모터' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
    const [isOrdering, setIsOrdering] = useState(false);
    const [orderComplete, setOrderComplete] = useState(false);
    const [newPart, setNewPart] = useState({ name: '', model: '', stock: 0, price: 0, purchaseUrl: '' });
    const [orderQuantities, setOrderQuantities] = useState<Record<string, number>>({});

    const lowStockParts = parts.filter(p => p.stock <= 3);

    const handleAdd = () => {
        if (!newPart.name) return;
        setParts([...parts, { id: Date.now().toString(), ...newPart }]);
        setIsModalOpen(false);
        setNewPart({ name: '', model: '', stock: 0, price: 0, purchaseUrl: '' });
    };

    const openPurchaseSite = (url?: string) => {
        if (url) {
            window.open(url, '_blank');
        } else {
            alert('구매 사이트가 등록되지 않았습니다.');
        }
    };

    const updateStock = (id: string, delta: number) => {
        setParts(parts.map(p => p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p));
    };

    const deletePart = (id: string) => {
        if (confirm('이 부품을 삭제하시겠습니까?')) {
            setParts(parts.filter(p => p.id !== id));
        }
    };

    const openOrderModal = () => {
        const quantities: Record<string, number> = {};
        lowStockParts.forEach(p => {
            quantities[p.id] = p.stock === 0 ? 10 : 5;
        });
        setOrderQuantities(quantities);
        setIsOrderModalOpen(true);
    };

    const placeOrder = async () => {
        setIsOrdering(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Update stock with ordered quantities
        setParts(parts.map(p => {
            if (orderQuantities[p.id]) {
                return { ...p, stock: p.stock + orderQuantities[p.id] };
            }
            return p;
        }));

        setIsOrdering(false);
        setOrderComplete(true);

        setTimeout(() => {
            setIsOrderModalOpen(false);
            setOrderComplete(false);
        }, 1500);
    };

    const totalOrderCost = Object.entries(orderQuantities).reduce((sum, [id, qty]) => {
        const part = parts.find(p => p.id === id);
        return sum + (part ? part.price * qty : 0);
    }, 0);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">📦 부품 재고 현황</h3>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    + 부품 추가
                </button>
            </div>

            {/* Parts Table */}
            <div className="bg-white rounded-xl border overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="text-left p-3 text-sm font-medium">부품명</th>
                            <th className="text-left p-3 text-sm font-medium">모델</th>
                            <th className="text-left p-3 text-sm font-medium">재고</th>
                            <th className="text-left p-3 text-sm font-medium">단가</th>
                            <th className="text-left p-3 text-sm font-medium">상태</th>
                            <th className="text-left p-3 text-sm font-medium">작업</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {parts.map(part => (
                            <tr key={part.id} className="hover:bg-slate-50">
                                <td className="p-3 text-sm font-medium">{part.name}</td>
                                <td className="p-3 text-sm text-slate-600">{part.model}</td>
                                <td className="p-3 text-sm font-semibold">{part.stock}개</td>
                                <td className="p-3 text-sm">₩{part.price.toLocaleString()}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${part.stock === 0
                                        ? 'bg-red-100 text-red-700'
                                        : part.stock <= 3
                                            ? 'bg-yellow-100 text-yellow-700'
                                            : 'bg-green-100 text-green-700'
                                        }`}>
                                        {part.stock === 0 ? '품절' : part.stock <= 3 ? '부족' : '정상'}
                                    </span>
                                </td>
                                <td className="p-3">
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => updateStock(part.id, -1)}
                                            className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium"
                                        >
                                            -
                                        </button>
                                        <button
                                            onClick={() => updateStock(part.id, 1)}
                                            className="w-8 h-8 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg font-medium"
                                        >
                                            +
                                        </button>
                                        <button
                                            onClick={() => openPurchaseSite(part.purchaseUrl)}
                                            className="px-2 h-8 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg text-xs font-medium"
                                            title="구매 사이트"
                                        >
                                            발주
                                        </button>
                                        <button
                                            onClick={() => deletePart(part.id)}
                                            className="w-8 h-8 text-red-500 hover:bg-red-50 rounded-lg"
                                            title="삭제"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Low Stock Alert */}
            {lowStockParts.length > 0 && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
                    <div>
                        <p className="font-medium text-red-800">🚨 자동 발주 알림</p>
                        <p className="text-sm text-red-600">{lowStockParts.map(p => p.name).join(', ')} 재고 부족</p>
                    </div>
                    <button
                        onClick={openOrderModal}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                        발주하기
                    </button>
                </div>
            )}

            {/* Add Part Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="부품 추가">
                <div className="space-y-4">
                    <input
                        type="text"
                        placeholder="부품명"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPart.name}
                        onChange={e => setNewPart({ ...newPart, name: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="호환 모델"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPart.model}
                        onChange={e => setNewPart({ ...newPart, model: e.target.value })}
                    />
                    <input
                        type="number"
                        placeholder="재고"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPart.stock || ''}
                        onChange={e => setNewPart({ ...newPart, stock: parseInt(e.target.value) || 0 })}
                    />
                    <input
                        type="number"
                        placeholder="단가"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPart.price || ''}
                        onChange={e => setNewPart({ ...newPart, price: parseInt(e.target.value) || 0 })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">🛒 구매 사이트 URL</label>
                        <input
                            type="url"
                            placeholder="https://www.coupang.com/..."
                            className="w-full px-4 py-2 border rounded-lg"
                            value={newPart.purchaseUrl}
                            onChange={e => setNewPart({ ...newPart, purchaseUrl: e.target.value })}
                        />
                        <p className="text-xs text-slate-500 mt-1">부품 발주 시 이동할 구매 사이트 URL</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg hover:bg-slate-50">취소</button>
                        <button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">추가</button>
                    </div>
                </div>
            </Modal>

            {/* Order Modal */}
            {isOrderModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
                        {orderComplete ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">✓</div>
                                <h3 className="text-lg font-semibold text-green-600 mb-2">발주 완료!</h3>
                                <p className="text-slate-500">재고가 업데이트되었습니다.</p>
                            </div>
                        ) : isOrdering ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <h3 className="text-lg font-semibold mb-2">발주 처리 중...</h3>
                                <p className="text-slate-500">잠시만 기다려주세요</p>
                            </div>
                        ) : (
                            <>
                                <h3 className="text-lg font-semibold mb-4">📦 부품 발주</h3>
                                <div className="space-y-3 mb-4">
                                    {lowStockParts.map(part => (
                                        <div key={part.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                            <div>
                                                <p className="font-medium">{part.name}</p>
                                                <p className="text-sm text-slate-500">현재 재고: {part.stock}개</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    value={orderQuantities[part.id] || 0}
                                                    onChange={e => setOrderQuantities({
                                                        ...orderQuantities,
                                                        [part.id]: parseInt(e.target.value) || 0
                                                    })}
                                                    className="w-20 px-3 py-2 border rounded-lg text-center"
                                                    min="0"
                                                />
                                                <span className="text-sm text-slate-500">개</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-4 bg-blue-50 rounded-lg mb-4">
                                    <div className="flex justify-between text-sm">
                                        <span>예상 비용</span>
                                        <span className="font-bold text-blue-700">₩{totalOrderCost.toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setIsOrderModalOpen(false)}
                                        className="flex-1 py-2 border rounded-lg hover:bg-slate-50"
                                    >
                                        취소
                                    </button>
                                    <button
                                        onClick={placeOrder}
                                        className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        발주 확정
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// QuoteGeneratorFeature is now imported from ./components


// FamilyNotifyFeature is now imported from ./components

// Pet Gallery Feature with Dog Profiles
interface Pet {
    id: string;
    name: string;
    breed: string;
    age: string;
    weight: string;
    ownerName: string;
    ownerPhone: string;
    ownerEmail?: string;
    photos: { id: string; url: string; date: string }[];
    notes: string;
}

// Breed image mapping - 견종별 정확한 이미지
const BREED_IMAGES: Record<string, string> = {
    '푸들': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Full_attention_%288067543690%29.jpg/220px-Full_attention_%288067543690%29.jpg',
    '말티즈': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Maltese_600.jpg/220px-Maltese_600.jpg',
    '골든 리트리버': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Golden_Retriever_Dukedestiny01_dbread.jpg/220px-Golden_Retriever_Dukedestiny01_dread.jpg',
    '시바견': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Taka_Shiba.jpg/220px-Taka_Shiba.jpg',
    '포메라니안': 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Pomeranian.JPG/220px-Pomeranian.JPG',
    '비숑 프리제': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Bichon_Fris%C3%A9_-_studs.jpg/220px-Bichon_Fris%C3%A9_-_studs.jpg',
    '진돗개': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Jindo_dog.jpg/220px-Jindo_dog.jpg',
    '코기': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Welsh_Corgi_Pembroke.jpg/220px-Welsh_Corgi_Pembroke.jpg',
    '요크셔테리어': 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Yorkshireterrier.jpg/220px-Yorkshireterrier.jpg',
    '비글': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Beagle_600.jpg/220px-Beagle_600.jpg',
    '라브라도 리트리버': 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Labrador_on_Quantock_%282175262184%29.jpg/220px-Labrador_on_Quantock_%282175262184%29.jpg',
    '웰시 코기': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Welsh_Corgi_Pembroke.jpg/220px-Welsh_Corgi_Pembroke.jpg',
    '불독': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/2008-07-28_Dog_at_Ferd_-_1.jpg/220px-2008-07-28_Dog_at_Ferd_-_1.jpg',
    '프렌치 불독': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/French_Bulldog_portrait.jpg/220px-French_Bulldog_portrait.jpg',
    '닥스훈트': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Short-haired-Dachshund.jpg/220px-Short-haired-Dachshund.jpg',
    '치와와': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/Chihuahua1_bde.jpg/220px-Chihuahua1_bde.jpg',
    '기타': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/YellowLabradorLooking_new.jpg/220px-YellowLabradorLooking_new.jpg',
};

const BREED_LIST = Object.keys(BREED_IMAGES);

const getBreedImage = (breed: string): string => {
    return BREED_IMAGES[breed] || BREED_IMAGES['기타'];
};

const _PetGalleryFeature_INLINE = () => {
    const [pets, setPets] = useState<Pet[]>([
        {
            id: '1',
            name: '코코',
            breed: '푸들',
            age: '3살',
            weight: '5kg',
            ownerName: '김철수',
            ownerPhone: '010-1234-5678',
            ownerEmail: 'kim@example.com',
            photos: [
                { id: 'p1', url: '🐕', date: '2024-01-08' },
                { id: 'p2', url: '🦴', date: '2024-01-08' },
                { id: 'p3', url: '🏃', date: '2024-01-07' },
            ],
            notes: '알러지 주의, 산책 좋아함'
        },
        {
            id: '2',
            name: '뽀삐',
            breed: '말티즈',
            age: '5살',
            weight: '3kg',
            ownerName: '박영희',
            ownerPhone: '010-9876-5432',
            notes: '조용한 성격, 간식 좋아함',
            photos: [
                { id: 'p4', url: '🐶', date: '2024-01-08' },
                { id: 'p5', url: '🎾', date: '2024-01-07' },
            ],
        },
        {
            id: '3',
            name: '초코',
            breed: '골든 리트리버',
            age: '2살',
            weight: '28kg',
            ownerName: '이민수',
            ownerPhone: '010-5555-1234',
            ownerEmail: 'lee@example.com',
            notes: '운동량 많음, 친화력 좋음',
            photos: [
                { id: 'p6', url: '🐕‍🦺', date: '2024-01-08' },
            ],
        },
    ]);
    const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
    const [isAddPetModal, setIsAddPetModal] = useState(false);
    const [isShareModal, setIsShareModal] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [sendComplete, setSendComplete] = useState(false);
    const [shareMessage, setShareMessage] = useState('');
    const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
    const [newPet, setNewPet] = useState({
        name: '', breed: '', age: '', weight: '',
        ownerName: '', ownerPhone: '', ownerEmail: '', notes: ''
    });

    const handleAddPet = () => {
        if (!newPet.name || !newPet.ownerName || !newPet.ownerPhone) return;
        setPets([...pets, {
            id: Date.now().toString(),
            ...newPet,
            photos: []
        }]);
        setIsAddPetModal(false);
        setNewPet({ name: '', breed: '', age: '', weight: '', ownerName: '', ownerPhone: '', ownerEmail: '', notes: '' });
    };

    const openPetDetail = (pet: Pet) => {
        setSelectedPet(pet);
        setShareMessage(`${pet.name}의 돌봄 현황을 알려드립니다. 오늘도 건강하게 잘 지내고 있어요! 🐕`);
        setSelectedPhotos([]);
    };

    const togglePhotoSelection = (photoId: string) => {
        setSelectedPhotos(prev =>
            prev.includes(photoId)
                ? prev.filter(id => id !== photoId)
                : [...prev, photoId]
        );
    };

    const shareToGuardian = async () => {
        if (!selectedPet) return;
        setIsShareModal(true);
        setIsSending(true);

        await new Promise(resolve => setTimeout(resolve, 2000));

        setIsSending(false);
        setSendComplete(true);

        setTimeout(() => {
            setIsShareModal(false);
            setSendComplete(false);
        }, 2000);
    };

    const addPhoto = () => {
        if (!selectedPet) return;
        const newPhoto = {
            id: Date.now().toString(),
            url: ['🐕', '🐶', '🦴', '🎾', '🏃', '🐕‍🦺'][Math.floor(Math.random() * 6)],
            date: new Date().toISOString().split('T')[0]
        };
        setPets(pets.map(p =>
            p.id === selectedPet.id
                ? { ...p, photos: [...p.photos, newPhoto] }
                : p
        ));
        setSelectedPet({ ...selectedPet, photos: [...selectedPet.photos, newPhoto] });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">📸 펫 갤러리</h3>
                <button
                    onClick={() => setIsAddPetModal(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    + 반려동물 등록
                </button>
            </div>

            {/* Pet Cards Grid */}
            <div className="grid grid-cols-3 gap-4">
                {pets.map(pet => (
                    <div
                        key={pet.id}
                        onClick={() => openPetDetail(pet)}
                        className="bg-white rounded-xl border p-4 cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all"
                    >
                        <div className="w-full h-40 bg-gradient-to-b from-amber-50 to-amber-100 rounded-lg flex items-center justify-center overflow-hidden mb-3">
                            <img
                                src={getBreedImage(pet.breed)}
                                alt={pet.breed}
                                className="w-full h-full object-contain"
                                onError={(e) => { e.currentTarget.src = 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/YellowLabradorLooking_new.jpg/220px-YellowLabradorLooking_new.jpg'; }}
                            />
                        </div>
                        <h4 className="font-semibold text-lg">{pet.name}</h4>
                        <p className="text-sm text-slate-500">{pet.breed} • {pet.age}</p>
                        <p className="text-xs text-slate-400 mt-1">보호자: {pet.ownerName}</p>
                        <div className="flex items-center gap-1 mt-2 text-xs text-blue-600">
                            <span>📷 {pet.photos.length}장</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pet Detail Modal */}
            {selectedPet && !isShareModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedPet(null)}>
                    <div className="bg-white rounded-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
                        <div className="p-6 border-b">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-xl font-bold">{selectedPet.name}</h3>
                                    <p className="text-slate-500">{selectedPet.breed} • {selectedPet.age} • {selectedPet.weight}</p>
                                </div>
                                <button onClick={() => setSelectedPet(null)} className="text-slate-400 hover:text-slate-600 text-2xl">×</button>
                            </div>
                        </div>

                        <div className="p-6 space-y-4">
                            {/* Owner Info */}
                            <div className="p-4 bg-blue-50 rounded-lg">
                                <h4 className="font-medium mb-2">👤 보호자 정보</h4>
                                <p className="text-sm">이름: {selectedPet.ownerName}</p>
                                <p className="text-sm">연락처: {selectedPet.ownerPhone}</p>
                                {selectedPet.ownerEmail && <p className="text-sm">이메일: {selectedPet.ownerEmail}</p>}
                            </div>

                            {/* Notes */}
                            <div className="p-4 bg-amber-50 rounded-lg">
                                <h4 className="font-medium mb-2">📝 특이사항</h4>
                                <p className="text-sm text-slate-600">{selectedPet.notes || '없음'}</p>
                            </div>

                            {/* Photo Gallery */}
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <h4 className="font-medium">📷 사진 갤러리</h4>
                                    <button onClick={addPhoto} className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">
                                        + 사진 추가
                                    </button>
                                </div>
                                <div className="grid grid-cols-4 gap-2">
                                    {selectedPet.photos.map(photo => (
                                        <div
                                            key={photo.id}
                                            onClick={() => togglePhotoSelection(photo.id)}
                                            className={`aspect-square rounded-lg flex items-center justify-center text-3xl cursor-pointer transition-all ${selectedPhotos.includes(photo.id)
                                                ? 'bg-blue-200 ring-2 ring-blue-500'
                                                : 'bg-amber-100 hover:bg-amber-200'
                                                }`}
                                        >
                                            {photo.url}
                                            {selectedPhotos.includes(photo.id) && (
                                                <div className="absolute top-1 right-1 w-5 h-5 bg-blue-500 rounded-full text-white text-xs flex items-center justify-center">✓</div>
                                            )}
                                        </div>
                                    ))}
                                    {selectedPet.photos.length === 0 && (
                                        <div className="col-span-4 py-8 text-center text-slate-400">
                                            등록된 사진이 없습니다
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Share Message */}
                            <div>
                                <label className="block text-sm font-medium mb-2">✉️ 전송 메시지</label>
                                <textarea
                                    value={shareMessage}
                                    onChange={e => setShareMessage(e.target.value)}
                                    className="w-full px-4 py-3 border rounded-lg"
                                    rows={3}
                                />
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setSelectedPet(null)}
                                    className="flex-1 py-3 border rounded-lg hover:bg-slate-50"
                                >
                                    닫기
                                </button>
                                <button
                                    onClick={shareToGuardian}
                                    className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                >
                                    📤 보호자에게 전송
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Share Modal */}
            {isShareModal && selectedPet && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-8 w-full max-w-sm mx-4 text-center">
                        {isSending ? (
                            <>
                                <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <h3 className="text-lg font-semibold mb-2">전송 중...</h3>
                                <p className="text-slate-500">{selectedPet.ownerName}님에게</p>
                                <p className="text-slate-500">정보와 사진을 전송 중입니다</p>
                            </>
                        ) : sendComplete ? (
                            <>
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">✓</div>
                                <h3 className="text-lg font-semibold text-green-600 mb-2">전송 완료!</h3>
                                <p className="text-slate-500">{selectedPet.name}의 정보가</p>
                                <p className="text-slate-500">{selectedPet.ownerName}님에게 전송되었습니다</p>
                            </>
                        ) : null}
                    </div>
                </div>
            )}

            {/* Add Pet Modal */}
            <Modal isOpen={isAddPetModal} onClose={() => setIsAddPetModal(false)} title="반려동물 등록">
                <div className="space-y-3">
                    <input
                        type="text"
                        placeholder="이름 *"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPet.name}
                        onChange={e => setNewPet({ ...newPet, name: e.target.value })}
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <select
                            className="w-full px-4 py-2 border rounded-lg bg-white"
                            value={newPet.breed}
                            onChange={e => setNewPet({ ...newPet, breed: e.target.value })}
                        >
                            <option value="">견종 선택</option>
                            {BREED_LIST.map(breed => (
                                <option key={breed} value={breed}>{breed}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            placeholder="나이"
                            className="w-full px-4 py-2 border rounded-lg"
                            value={newPet.age}
                            onChange={e => setNewPet({ ...newPet, age: e.target.value })}
                        />
                    </div>
                    <input
                        type="text"
                        placeholder="몸무게"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPet.weight}
                        onChange={e => setNewPet({ ...newPet, weight: e.target.value })}
                    />
                    <hr />
                    <p className="text-sm font-medium text-slate-700">보호자 정보</p>
                    <input
                        type="text"
                        placeholder="보호자 이름 *"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPet.ownerName}
                        onChange={e => setNewPet({ ...newPet, ownerName: e.target.value })}
                    />
                    <input
                        type="tel"
                        placeholder="보호자 연락처 *"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPet.ownerPhone}
                        onChange={e => setNewPet({ ...newPet, ownerPhone: e.target.value })}
                    />
                    <input
                        type="email"
                        placeholder="보호자 이메일 (선택)"
                        className="w-full px-4 py-2 border rounded-lg"
                        value={newPet.ownerEmail}
                        onChange={e => setNewPet({ ...newPet, ownerEmail: e.target.value })}
                    />
                    <textarea
                        placeholder="특이사항"
                        className="w-full px-4 py-2 border rounded-lg"
                        rows={2}
                        value={newPet.notes}
                        onChange={e => setNewPet({ ...newPet, notes: e.target.value })}
                    />
                    <div className="flex gap-2">
                        <button onClick={() => setIsAddPetModal(false)} className="flex-1 py-2 border rounded-lg hover:bg-slate-50">취소</button>
                        <button onClick={handleAddPet} className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">등록</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

// Walk GPS Tracking Feature
interface WalkRecord {
    id: string;
    petName: string;
    date: string;
    duration: number; // in seconds
    distance: number; // in meters
}

interface GpsPosition {
    lat: number;
    lng: number;
}

// Helper component to update map center when position changes
const MapCenterUpdater = ({ position }: { position: GpsPosition }) => {
    const map = useMap();
    useEffect(() => {
        map.setView([position.lat, position.lng], map.getZoom());
    }, [position, map]);
    return null;
};

const _WalkGpsFeature_INLINE = () => {
    const [isWalking, setIsWalking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [distance, setDistance] = useState(0);
    const [walkRecords, setWalkRecords] = useState<WalkRecord[]>([
        { id: '1', petName: '코코', date: '2024-01-08', duration: 2700, distance: 2300 },
        { id: '2', petName: '뽀삐', date: '2024-01-07', duration: 1800, distance: 1500 },
        { id: '3', petName: '초코', date: '2024-01-06', duration: 3600, distance: 4200 },
    ]);
    const [selectedPet, setSelectedPet] = useState('코코');
    const [pathPoints, setPathPoints] = useState<{ x: number, y: number }[]>([]);
    const [gpsPositions, setGpsPositions] = useState<GpsPosition[]>([]);
    const [gpsError, setGpsError] = useState<string | null>(null);
    const [useRealGps, setUseRealGps] = useState(false);
    const [watchId, setWatchId] = useState<number | null>(null);

    // Calculate distance between two GPS coordinates using Haversine formula
    const calculateGpsDistance = (pos1: GpsPosition, pos2: GpsPosition): number => {
        const R = 6371000; // Earth's radius in meters
        const dLat = (pos2.lat - pos1.lat) * Math.PI / 180;
        const dLng = (pos2.lng - pos1.lng) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(pos1.lat * Math.PI / 180) * Math.cos(pos2.lat * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    // Convert GPS coordinates to SVG path points
    const gpsToSvgPoint = (pos: GpsPosition, positions: GpsPosition[]): { x: number, y: number } => {
        if (positions.length === 0) return { x: 150, y: 130 };

        const minLat = Math.min(...positions.map(p => p.lat));
        const maxLat = Math.max(...positions.map(p => p.lat));
        const minLng = Math.min(...positions.map(p => p.lng));
        const maxLng = Math.max(...positions.map(p => p.lng));

        const latRange = maxLat - minLat || 0.001;
        const lngRange = maxLng - minLng || 0.001;

        const x = 20 + ((pos.lng - minLng) / lngRange) * 260;
        const y = 20 + ((maxLat - pos.lat) / latRange) * 180;

        return { x: Math.max(20, Math.min(280, x)), y: Math.max(20, Math.min(200, y)) };
    };

    // Timer effect
    useEffect(() => {
        let interval: ReturnType<typeof setInterval> | null = null;
        if (isWalking && !isPaused) {
            interval = setInterval(() => {
                setElapsedTime(prev => prev + 1);

                // If not using real GPS, simulate movement
                if (!useRealGps) {
                    setDistance(prev => prev + Math.random() * 2 + 0.5);
                    setPathPoints(prev => {
                        const lastPoint = prev[prev.length - 1] || { x: 150, y: 100 };
                        return [...prev, {
                            x: Math.max(20, Math.min(280, lastPoint.x + (Math.random() - 0.5) * 20)),
                            y: Math.max(20, Math.min(180, lastPoint.y + (Math.random() - 0.5) * 20 + 2))
                        }];
                    });
                }
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isWalking, isPaused, useRealGps]);

    // Real GPS tracking effect
    useEffect(() => {
        if (isWalking && !isPaused && useRealGps && navigator.geolocation) {
            const id = navigator.geolocation.watchPosition(
                (position) => {
                    const newPos: GpsPosition = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };

                    setGpsPositions(prev => {
                        const updated = [...prev, newPos];
                        // Calculate distance from last point
                        if (prev.length > 0) {
                            const lastPos = prev[prev.length - 1];
                            const dist = calculateGpsDistance(lastPos, newPos);
                            if (dist > 1) { // Only count if moved more than 1 meter
                                setDistance(d => d + dist);
                            }
                        }
                        // Update path points for visualization
                        setPathPoints(updated.map(p => gpsToSvgPoint(p, updated)));
                        return updated;
                    });
                    setGpsError(null);
                },
                (error) => {
                    switch (error.code) {
                        case error.PERMISSION_DENIED:
                            setGpsError('GPS 권한이 거부되었습니다');
                            break;
                        case error.POSITION_UNAVAILABLE:
                            setGpsError('위치 정보를 사용할 수 없습니다');
                            break;
                        case error.TIMEOUT:
                            setGpsError('GPS 요청 시간이 초과되었습니다');
                            break;
                        default:
                            setGpsError('GPS 오류가 발생했습니다');
                    }
                },
                {
                    enableHighAccuracy: true,
                    maximumAge: 0,
                    timeout: 5000
                }
            );
            setWatchId(id);

            return () => {
                navigator.geolocation.clearWatch(id);
            };
        }
    }, [isWalking, isPaused, useRealGps]);

    // Cleanup GPS watch on unmount
    useEffect(() => {
        return () => {
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
            }
        };
    }, [watchId]);

    const formatTime = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        if (hrs > 0) return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatDistance = (meters: number) => {
        if (meters >= 1000) return `${(meters / 1000).toFixed(2)} km`;
        return `${Math.round(meters)} m`;
    };

    const calculateSpeed = () => {
        if (elapsedTime === 0) return '0.0';
        const speedKmh = (distance / 1000) / (elapsedTime / 3600);
        return speedKmh.toFixed(1);
    };

    const startWalk = () => {
        setIsWalking(true);
        setIsPaused(false);
        setElapsedTime(0);
        setDistance(0);
        setPathPoints([{ x: 150, y: 100 }]);
        setGpsPositions([]);
        setGpsError(null);
    };

    const pauseWalk = () => {
        setIsPaused(!isPaused);
    };

    const endWalk = () => {
        if (elapsedTime > 0) {
            const newRecord: WalkRecord = {
                id: Date.now().toString(),
                petName: selectedPet,
                date: new Date().toISOString().split('T')[0],
                duration: elapsedTime,
                distance: Math.round(distance)
            };
            setWalkRecords([newRecord, ...walkRecords]);
        }
        setIsWalking(false);
        setIsPaused(false);
        setElapsedTime(0);
        setDistance(0);
        setPathPoints([]);
    };

    return (
        <div className="space-y-6">
            {/* Pet Selection */}
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">🗺️ 산책 GPS 트래킹</h3>
                <div className="flex items-center gap-4">
                    {/* GPS Toggle */}
                    <label className="flex items-center gap-2 cursor-pointer">
                        <span className={`text-sm ${useRealGps ? 'text-green-600 font-medium' : 'text-slate-500'}`}>
                            {useRealGps ? '📍 실제 GPS' : '🎮 시뮬레이션'}
                        </span>
                        <button
                            onClick={() => setUseRealGps(!useRealGps)}
                            disabled={isWalking}
                            className={`relative w-12 h-6 rounded-full transition-colors ${useRealGps ? 'bg-green-500' : 'bg-slate-300'
                                } ${isWalking ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${useRealGps ? 'translate-x-7' : 'translate-x-1'
                                }`} />
                        </button>
                    </label>
                    <select
                        value={selectedPet}
                        onChange={e => setSelectedPet(e.target.value)}
                        className="px-4 py-2 border rounded-lg bg-white"
                        disabled={isWalking}
                    >
                        <option>코코</option>
                        <option>뽀삐</option>
                        <option>초코</option>
                    </select>
                </div>
            </div>

            {/* GPS Error Message */}
            {gpsError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                    <span>⚠️</span>
                    <span>{gpsError}</span>
                    <button
                        onClick={() => setGpsError(null)}
                        className="ml-auto text-red-500 hover:text-red-700"
                    >
                        ✕
                    </button>
                </div>
            )}

            {/* GPS Status Info when using real GPS */}
            {useRealGps && isWalking && gpsPositions.length > 0 && (
                <div className="p-2 bg-green-50 border border-green-200 rounded-lg text-center text-sm text-green-700">
                    📍 GPS 수신 중 • {gpsPositions.length}개 위치 포인트 기록됨
                </div>
            )}

            {/* Map / GPS View */}
            <div className="bg-white rounded-xl border overflow-hidden">
                <div className="h-80 relative">
                    {/* Real Map with Leaflet */}
                    <MapContainer
                        center={gpsPositions.length > 0
                            ? [gpsPositions[gpsPositions.length - 1].lat, gpsPositions[gpsPositions.length - 1].lng]
                            : [37.5665, 126.978] // Seoul default
                        }
                        zoom={16}
                        className="h-full w-full z-0"
                        scrollWheelZoom={true}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {/* Walk path polyline */}
                        {gpsPositions.length > 1 && (
                            <Polyline
                                positions={gpsPositions.map(p => [p.lat, p.lng] as [number, number])}
                                color="#3b82f6"
                                weight={4}
                            />
                        )}

                        {/* Start marker */}
                        {gpsPositions.length > 0 && (
                            <Marker
                                position={[gpsPositions[0].lat, gpsPositions[0].lng]}
                                icon={L.divIcon({
                                    className: '',
                                    html: '<div style="background:#22c55e;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>',
                                    iconSize: [20, 20],
                                    iconAnchor: [10, 10]
                                })}
                            />
                        )}

                        {/* Current position marker */}
                        {gpsPositions.length > 0 && (
                            <Marker
                                position={[gpsPositions[gpsPositions.length - 1].lat, gpsPositions[gpsPositions.length - 1].lng]}
                                icon={L.divIcon({
                                    className: '',
                                    html: '<div style="background:#3b82f6;width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);animation:pulse 2s infinite"></div>',
                                    iconSize: [24, 24],
                                    iconAnchor: [12, 12]
                                })}
                            />
                        )}

                        {/* Map center updater */}
                        {gpsPositions.length > 0 && <MapCenterUpdater position={gpsPositions[gpsPositions.length - 1]} />}
                    </MapContainer>

                    {/* Center content when not walking and no GPS data */}
                    {!isWalking && gpsPositions.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-10">
                            <div className="text-center">
                                <div className="text-6xl mb-2">🐕</div>
                                <p className="text-green-700 font-medium">{selectedPet}와 산책을 시작하세요!</p>
                                <p className="text-sm text-slate-500 mt-1">
                                    {useRealGps ? '📍 실제 GPS 모드' : '🎮 시뮬레이션 모드'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Live stats overlay when walking */}
                    {isWalking && (
                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur rounded-lg p-3 shadow-lg z-20">
                            <div className="text-3xl font-bold text-center text-blue-600">{formatTime(elapsedTime)}</div>
                            <div className="text-sm text-slate-500 text-center">{selectedPet} 산책 중</div>
                        </div>
                    )}
                </div>

                {/* Control buttons */}
                <div className="p-4 border-t">
                    {!isWalking ? (
                        <button
                            onClick={startWalk}
                            className="w-full py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 text-lg font-semibold flex items-center justify-center gap-2"
                        >
                            🚶 산책 시작
                        </button>
                    ) : (
                        <div className="flex gap-3">
                            <button
                                onClick={pauseWalk}
                                className={`flex-1 py-3 rounded-lg font-semibold ${isPaused
                                    ? 'bg-green-600 text-white hover:bg-green-700'
                                    : 'bg-yellow-500 text-white hover:bg-yellow-600'
                                    }`}
                            >
                                {isPaused ? '▶️ 계속' : '⏸️ 일시정지'}
                            </button>
                            <button
                                onClick={endWalk}
                                className="flex-1 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold"
                            >
                                ⏹️ 산책 종료
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-sm text-slate-500">거리</p>
                    <p className="text-2xl font-bold text-green-600">{formatDistance(distance)}</p>
                </div>
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-sm text-slate-500">시간</p>
                    <p className="text-2xl font-bold text-blue-600">{formatTime(elapsedTime)}</p>
                </div>
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-sm text-slate-500">속도</p>
                    <p className="text-2xl font-bold text-purple-600">{calculateSpeed()} km/h</p>
                </div>
            </div>

            {/* Walk History */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">📋 산책 기록</h4>
                <div className="space-y-2">
                    {walkRecords.slice(0, 5).map(record => (
                        <div key={record.id} className="p-3 bg-slate-50 rounded-lg flex justify-between items-center">
                            <div>
                                <p className="font-medium">{record.petName}</p>
                                <p className="text-sm text-slate-500">{record.date}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-medium text-green-600">{formatDistance(record.distance)}</p>
                                <p className="text-sm text-slate-500">{formatTime(record.duration)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const _VitalChartFeature_INLINE = () => {
    const [data] = useState([
        { date: '01/03', bp: 120, temp: 36.5, pulse: 72 },
        { date: '01/04', bp: 125, temp: 36.7, pulse: 75 },
        { date: '01/05', bp: 140, temp: 37.2, pulse: 82 },
        { date: '01/06', bp: 118, temp: 36.4, pulse: 70 },
        { date: '01/07', bp: 122, temp: 36.6, pulse: 73 },
        { date: '01/08', bp: 120, temp: 36.5, pulse: 72 },
    ]);
    const maxBp = Math.max(...data.map(d => d.bp));

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border p-4 text-center"><p className="text-sm text-slate-500">평균 혈압</p><p className="text-2xl font-bold text-slate-800">{Math.round(data.reduce((s, d) => s + d.bp, 0) / data.length)}<span className="text-sm font-normal"> mmHg</span></p></div>
                <div className="bg-white rounded-xl border p-4 text-center"><p className="text-sm text-slate-500">평균 체온</p><p className="text-2xl font-bold text-slate-800">{(data.reduce((s, d) => s + d.temp, 0) / data.length).toFixed(1)}<span className="text-sm font-normal"> °C</span></p></div>
                <div className="bg-white rounded-xl border p-4 text-center"><p className="text-sm text-slate-500">평균 맥박</p><p className="text-2xl font-bold text-slate-800">{Math.round(data.reduce((s, d) => s + d.pulse, 0) / data.length)}<span className="text-sm font-normal"> bpm</span></p></div>
            </div>
            <div className="bg-white rounded-xl border p-6">
                <h3 className="text-lg font-semibold mb-4">📈 혈압 추이 (최근 7일)</h3>
                <div className="flex items-end gap-4 h-48">
                    {data.map((d, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center">
                            <div className="w-full bg-blue-500 rounded-t" style={{ height: `${(d.bp / maxBp) * 100}%` }}></div>
                            <p className="text-xs mt-2 text-slate-500">{d.date}</p>
                            <p className="text-xs font-medium">{d.bp}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const _WarrantyTrackerFeature_INLINE = () => {
    const [warranties, setWarranties] = useState([
        { id: '1', customer: '홍길동', model: 'LG 휘센', installDate: '2023-06-15', warrantyEnd: '2024-06-15', status: 'active' },
        { id: '2', customer: '김철수', model: '삼성 무풍', installDate: '2023-01-20', warrantyEnd: '2024-01-20', status: 'expiring' },
        { id: '3', customer: '박영희', model: '캐리어', installDate: '2022-08-10', warrantyEnd: '2023-08-10', status: 'expired' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newWarranty, setNewWarranty] = useState({ customer: '', model: '', installDate: '' });

    const handleAdd = () => {
        const endDate = new Date(newWarranty.installDate);
        endDate.setFullYear(endDate.getFullYear() + 1);
        setWarranties([...warranties, { id: Date.now().toString(), ...newWarranty, warrantyEnd: endDate.toISOString().split('T')[0], status: 'active' }]);
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between"><h3 className="text-lg font-semibold">🛡️ A/S 보증 추적</h3><button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg">+ 보증 등록</button></div>
            <div className="bg-white rounded-xl border overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50"><tr><th className="text-left p-3 text-sm">고객명</th><th className="text-left p-3 text-sm">모델</th><th className="text-left p-3 text-sm">설치일</th><th className="text-left p-3 text-sm">만료일</th><th className="text-left p-3 text-sm">상태</th></tr></thead>
                    <tbody className="divide-y">
                        {warranties.map(w => (
                            <tr key={w.id} className="hover:bg-slate-50">
                                <td className="p-3 text-sm font-medium">{w.customer}</td>
                                <td className="p-3 text-sm">{w.model}</td>
                                <td className="p-3 text-sm">{w.installDate}</td>
                                <td className="p-3 text-sm">{w.warrantyEnd}</td>
                                <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs ${w.status === 'active' ? 'bg-green-100 text-green-700' : w.status === 'expiring' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{w.status === 'active' ? '유효' : w.status === 'expiring' ? '임박' : '만료'}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="보증 등록">
                <div className="space-y-4">
                    <input type="text" placeholder="고객명" className="w-full px-4 py-2 border rounded-lg" value={newWarranty.customer} onChange={e => setNewWarranty({ ...newWarranty, customer: e.target.value })} />
                    <input type="text" placeholder="모델명" className="w-full px-4 py-2 border rounded-lg" value={newWarranty.model} onChange={e => setNewWarranty({ ...newWarranty, model: e.target.value })} />
                    <input type="date" className="w-full px-4 py-2 border rounded-lg" value={newWarranty.installDate} onChange={e => setNewWarranty({ ...newWarranty, installDate: e.target.value })} />
                    <div className="flex gap-2"><button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg">취소</button><button onClick={handleAdd} className="flex-1 py-2 bg-blue-600 text-white rounded-lg">등록</button></div>
                </div>
            </Modal>
        </div>
    );
};

const _ModelDatabaseFeature_INLINE = () => {
    const [search, setSearch] = useState('');
    const models = [
        { brand: 'LG', model: '휘센 FQ18VAKWAS', year: '2023', manual: true },
        { brand: '삼성', model: '무풍 AF25RX975', year: '2022', manual: true },
        { brand: '캐리어', model: 'CSF-A101LW', year: '2023', manual: false },
        { brand: 'LG', model: '휘센 FQ13VAKWAS', year: '2022', manual: true },
    ];
    const filtered = models.filter(m => m.brand.includes(search) || m.model.includes(search));

    return (
        <div className="space-y-6">
            <input type="text" placeholder="브랜드 또는 모델명 검색..." className="w-full px-4 py-2 border rounded-lg" value={search} onChange={e => setSearch(e.target.value)} />
            <div className="grid grid-cols-2 gap-4">
                {filtered.map((m, i) => (
                    <div key={i} className="bg-white rounded-xl border p-4 hover:shadow-md cursor-pointer">
                        <p className="text-sm text-slate-500">{m.brand}</p>
                        <p className="font-semibold">{m.model}</p>
                        <p className="text-xs text-slate-400">{m.year}년형</p>
                        <div className="mt-3 flex gap-2">
                            <button className={`flex-1 py-2 text-sm rounded-lg ${m.manual ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>{m.manual ? '📄 매뉴얼' : '없음'}</button>
                            <button className="flex-1 py-2 text-sm bg-slate-100 text-slate-700 rounded-lg">🔧 부품</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const _TelemedicineFeature_INLINE = () => {
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
    const callHistory = [
        { d: '2024-01-07', p: '김철수', t: '15분' },
        { d: '2024-01-05', p: '박영희', t: '20분' },
    ];

    return (
        <div className="space-y-4">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-8 text-white text-center">
                <div className="text-6xl mb-4">📹</div>
                <h3 className="text-xl font-semibold mb-2">원격 진료 연결</h3>
                <p className="text-blue-100 mb-6">화상 진료를 시작하려면 아래 버튼을 클릭하세요</p>
                <button
                    onClick={() => setIsVideoModalOpen(true)}
                    className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                >
                    화상 진료 시작
                </button>
            </div>
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-medium mb-3">📋 최근 원격 진료</h4>
                {callHistory.map(r => (
                    <div key={r.d} className="p-3 bg-slate-50 rounded-lg mb-2 flex justify-between items-center">
                        <div>
                            <span className="font-medium">{r.p}</span>
                            <span className="text-sm text-slate-500 ml-2">{r.d} • {r.t}</span>
                        </div>
                        <button
                            onClick={() => alert(`${r.p}님의 진료 기록을 봅니다`)}
                            className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded"
                        >
                            기록 보기
                        </button>
                    </div>
                ))}
            </div>
            <VideoConferenceModal
                isOpen={isVideoModalOpen}
                onClose={() => setIsVideoModalOpen(false)}
                participantName="홍길동 의사"
            />
        </div>
    );
};

// Owner Realtime Notification Feature with Pet Selection
const _OwnerRealtimeFeature_INLINE = () => {
    const [selectedPet, setSelectedPet] = useState('코코');
    const [customMessage, setCustomMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [lastSent, setLastSent] = useState<{ pet: string; message: string; time: string } | null>(null);
    const [notificationHistory, setNotificationHistory] = useState<{ pet: string; message: string; time: string }[]>([
        { pet: '코코', message: '산책 시작', time: '10:15' },
        { pet: '뽀삐', message: '급여 완료', time: '09:30' },
    ]);

    const pets = [
        { name: '코코', breed: '푸들', ownerName: '김철수' },
        { name: '뽀삐', breed: '말티즈', ownerName: '박영희' },
        { name: '초코', breed: '골든 리트리버', ownerName: '이민수' },
    ];

    const quickMessages = [
        { emoji: '🍚', text: '급여 완료' },
        { emoji: '🚶', text: '산책 시작' },
        { emoji: '🏠', text: '집 도착' },
        { emoji: '😊', text: '컨디션 좋음' },
        { emoji: '💤', text: '낮잠 중' },
        { emoji: '🎾', text: '놀이 시간' },
    ];

    const sendNotification = (message: string) => {
        setIsSending(true);
        const currentPet = pets.find(p => p.name === selectedPet);

        setTimeout(() => {
            const now = new Date();
            const timeString = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
            const newNotification = { pet: selectedPet, message, time: timeString };

            setNotificationHistory([newNotification, ...notificationHistory]);
            setLastSent(newNotification);
            setIsSending(false);
            setCustomMessage('');

            setTimeout(() => setLastSent(null), 3000);
        }, 1000);
    };

    const currentPetInfo = pets.find(p => p.name === selectedPet);

    return (
        <div className="space-y-4">
            {/* Pet Selection Header */}
            <div className="bg-white rounded-xl border p-4">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-lg font-semibold">🔔 실시간 알림 보내기</h3>
                    <select
                        value={selectedPet}
                        onChange={e => setSelectedPet(e.target.value)}
                        className="px-4 py-2 border rounded-lg bg-white font-medium"
                    >
                        {pets.map(pet => (
                            <option key={pet.name} value={pet.name}>{pet.name} ({pet.breed})</option>
                        ))}
                    </select>
                </div>

                {/* Selected Pet Info */}
                {currentPetInfo && (
                    <div className="p-3 bg-amber-50 rounded-lg flex items-center gap-3">
                        <div className="text-3xl">🐕</div>
                        <div>
                            <p className="font-medium">{currentPetInfo.name}</p>
                            <p className="text-sm text-slate-500">
                                {currentPetInfo.breed} • 보호자: {currentPetInfo.ownerName}님
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Quick Message Buttons */}
            <div className="bg-white rounded-xl border p-4">
                <p className="text-sm font-medium text-slate-700 mb-3">빠른 알림</p>
                <div className="grid grid-cols-3 gap-3">
                    {quickMessages.map(m => (
                        <button
                            key={m.text}
                            onClick={() => sendNotification(m.text)}
                            disabled={isSending}
                            className="p-3 bg-slate-50 rounded-lg hover:bg-blue-50 hover:border-blue-300 border-2 border-transparent transition-colors text-center disabled:opacity-50"
                        >
                            <p className="text-2xl mb-1">{m.emoji}</p>
                            <p className="text-sm">{m.text}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Custom Message */}
            <div className="bg-white rounded-xl border p-4 space-y-3">
                <p className="text-sm font-medium text-slate-700">직접 메시지 입력</p>
                <textarea
                    className="w-full p-3 border rounded-lg"
                    rows={2}
                    placeholder={`${selectedPet}에 대한 메시지를 입력하세요...`}
                    value={customMessage}
                    onChange={e => setCustomMessage(e.target.value)}
                />
                <button
                    onClick={() => customMessage && sendNotification(customMessage)}
                    disabled={isSending || !customMessage}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isSending ? (
                        <>
                            <span className="animate-spin">⏳</span> 전송 중...
                        </>
                    ) : (
                        <>📲 알림 전송</>
                    )}
                </button>
            </div>

            {/* Success Message */}
            {lastSent && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 animate-pulse">
                    <span className="text-2xl">✅</span>
                    <div>
                        <p className="font-medium text-green-800">전송 완료!</p>
                        <p className="text-sm text-green-600">
                            {lastSent.pet}: "{lastSent.message}" 알림을 보호자에게 전송했습니다
                        </p>
                    </div>
                </div>
            )}

            {/* Notification History */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-medium mb-3">📋 최근 알림 기록</h4>
                <div className="space-y-2">
                    {notificationHistory.slice(0, 5).map((n, i) => (
                        <div key={i} className="p-3 bg-slate-50 rounded-lg flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <span className="text-lg">🐕</span>
                                <div>
                                    <p className="font-medium">{n.pet}</p>
                                    <p className="text-sm text-slate-500">{n.message}</p>
                                </div>
                            </div>
                            <span className="text-sm text-slate-400">{n.time}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// Vet Connect Feature with Custom Partner Registration
interface PartnerHospital {
    id: string;
    name: string;
    phone: string;
    distance: string;
    address: string;
    is24h: boolean;
}

const _VetConnectFeature_INLINE = () => {
    const [hospitals, setHospitals] = useState<PartnerHospital[]>([
        { id: '1', name: '해피펫 동물병원', phone: '02-1234-5678', distance: '0.5km', address: '서울시 강남구 역삼동 123', is24h: false },
        { id: '2', name: '24시 펫케어', phone: '02-9876-5432', distance: '1.2km', address: '서울시 강남구 삼성동 456', is24h: true },
    ]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newHospital, setNewHospital] = useState({ name: '', phone: '', distance: '', address: '', is24h: false });
    const [isCalling, setIsCalling] = useState<string | null>(null);
    const [callHistory, setCallHistory] = useState<{ hospital: string; time: string; duration: string }[]>([
        { hospital: '24시 펫케어', time: '어제 21:30', duration: '5분' },
    ]);
    const [isEmergencyCall, setIsEmergencyCall] = useState(false);

    const handleAddHospital = () => {
        if (newHospital.name && newHospital.phone) {
            const hospital: PartnerHospital = {
                id: Date.now().toString(),
                name: newHospital.name,
                phone: newHospital.phone,
                distance: newHospital.distance || '정보 없음',
                address: newHospital.address || '',
                is24h: newHospital.is24h
            };
            setHospitals([...hospitals, hospital]);
            setNewHospital({ name: '', phone: '', distance: '', address: '', is24h: false });
            setIsAddModalOpen(false);
        }
    };

    const handleCall = (hospital: PartnerHospital) => {
        setIsCalling(hospital.id);
        setTimeout(() => {
            const now = new Date();
            const timeString = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
            setCallHistory([{ hospital: hospital.name, time: `오늘 ${timeString}`, duration: '-' }, ...callHistory]);
            setIsCalling(null);
            window.open(`tel:${hospital.phone}`, '_self');
        }, 1500);
    };

    const handleEmergencyCall = () => {
        setIsEmergencyCall(true);
        setTimeout(() => {
            setIsEmergencyCall(false);
            alert('응급 수의사와 연결되었습니다!\n\n📞 상담 가능 시간: 24시간\n💡 반려동물 상태를 설명해주세요.');
        }, 2000);
    };

    const handleDeleteHospital = (id: string) => {
        setHospitals(hospitals.filter(h => h.id !== id));
    };

    return (
        <div className="space-y-4">
            {/* Emergency Call Section */}
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-3xl ${isEmergencyCall ? 'animate-pulse' : ''}`}>
                        🏥
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-red-800">응급 수의사 연결</h3>
                        <p className="text-sm text-red-600">24시간 응급 상담</p>
                    </div>
                    <button
                        onClick={handleEmergencyCall}
                        disabled={isEmergencyCall}
                        className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
                    >
                        {isEmergencyCall ? (
                            <>
                                <span className="animate-spin">📞</span> 연결 중...
                            </>
                        ) : (
                            <>📞 긴급 연결</>
                        )}
                    </button>
                </div>
            </div>

            {/* Partner Hospitals List */}
            <div className="bg-white rounded-xl border p-4">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="font-semibold">🏥 제휴 동물병원</h4>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                    >
                        + 병원 추가
                    </button>
                </div>

                <div className="space-y-3">
                    {hospitals.length === 0 ? (
                        <div className="p-6 text-center text-slate-500">
                            <p className="text-4xl mb-2">🏥</p>
                            <p>등록된 제휴 병원이 없습니다</p>
                            <p className="text-sm">위의 "병원 추가" 버튼으로 등록하세요</p>
                        </div>
                    ) : (
                        hospitals.map(h => (
                            <div key={h.id} className="p-4 bg-slate-50 rounded-lg">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-medium">{h.name}</p>
                                            {h.is24h && (
                                                <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-full">24시간</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-500">{h.distance} • {h.phone}</p>
                                        {h.address && <p className="text-xs text-slate-400 mt-1">{h.address}</p>}
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleCall(h)}
                                            disabled={isCalling === h.id}
                                            className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 disabled:opacity-50"
                                        >
                                            {isCalling === h.id ? '연결 중...' : '📞 전화'}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteHospital(h.id)}
                                            className="px-3 py-2 bg-slate-200 text-slate-600 rounded-lg text-sm hover:bg-red-100 hover:text-red-600"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Call History */}
            {callHistory.length > 0 && (
                <div className="bg-white rounded-xl border p-4">
                    <h4 className="font-medium mb-3">📋 통화 기록</h4>
                    <div className="space-y-2">
                        {callHistory.slice(0, 5).map((c, i) => (
                            <div key={i} className="p-3 bg-slate-50 rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-medium">{c.hospital}</p>
                                    <p className="text-sm text-slate-500">{c.time}</p>
                                </div>
                                <span className="text-sm text-slate-400">{c.duration}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Add Hospital Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setIsAddModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 space-y-4" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold">🏥 제휴 병원 추가</h3>

                        <div className="space-y-3">
                            <input
                                type="text"
                                placeholder="병원 이름 *"
                                className="w-full px-4 py-2 border rounded-lg"
                                value={newHospital.name}
                                onChange={e => setNewHospital({ ...newHospital, name: e.target.value })}
                            />
                            <input
                                type="tel"
                                placeholder="전화번호 * (예: 02-1234-5678)"
                                className="w-full px-4 py-2 border rounded-lg"
                                value={newHospital.phone}
                                onChange={e => setNewHospital({ ...newHospital, phone: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="거리 (예: 0.5km)"
                                className="w-full px-4 py-2 border rounded-lg"
                                value={newHospital.distance}
                                onChange={e => setNewHospital({ ...newHospital, distance: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="주소 (선택)"
                                className="w-full px-4 py-2 border rounded-lg"
                                value={newHospital.address}
                                onChange={e => setNewHospital({ ...newHospital, address: e.target.value })}
                            />
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={newHospital.is24h}
                                    onChange={e => setNewHospital({ ...newHospital, is24h: e.target.checked })}
                                    className="w-5 h-5 rounded"
                                />
                                <span>24시간 운영</span>
                            </label>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => setIsAddModalOpen(false)}
                                className="flex-1 py-2 border rounded-lg hover:bg-slate-50"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleAddHospital}
                                disabled={!newHospital.name || !newHospital.phone}
                                className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                등록
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Before-After Photo Comparison Feature
interface ComparisonRecord {
    id: string;
    beforeImage: string;
    afterImage: string;
    location: string;
    date: string;
    customerName: string;
}

const _BeforeAfterFeature_INLINE = () => {
    const [beforeImage, setBeforeImage] = useState<string | null>(null);
    const [afterImage, setAfterImage] = useState<string | null>(null);
    const [sliderPosition, setSliderPosition] = useState(50);
    const [location, setLocation] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [comparisonHistory, setComparisonHistory] = useState<ComparisonRecord[]>([]);
    const [isComparing, setIsComparing] = useState(false);
    const beforeInputRef = useRef<HTMLInputElement>(null);
    const afterInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (type: 'before' | 'after', event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                if (type === 'before') {
                    setBeforeImage(result);
                } else {
                    setAfterImage(result);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveComparison = () => {
        if (beforeImage && afterImage) {
            const newRecord: ComparisonRecord = {
                id: Date.now().toString(),
                beforeImage,
                afterImage,
                location: location || '장소 미입력',
                date: new Date().toISOString().split('T')[0],
                customerName: customerName || '고객명 미입력'
            };
            setComparisonHistory([newRecord, ...comparisonHistory]);
            setBeforeImage(null);
            setAfterImage(null);
            setLocation('');
            setCustomerName('');
            setIsComparing(false);
        }
    };

    const handleGenerateReport = () => {
        generateReportPDF({
            title: 'Cleaning Service Report / 청소 완료 리포트',
            customerName: customerName || 'Customer',
            sections: [
                { heading: 'Service Summary / 서비스 요약', content: `Location: ${location || 'N/A'}\nBefore/After photo comparison completed successfully.` },
                { heading: 'Notes / 참고사항', content: 'All areas cleaned thoroughly. Customer satisfaction confirmed.' }
            ]
        });
    };

    return (
        <div className="space-y-4">
            {/* Header with customer info */}
            <div className="bg-white rounded-xl border p-4">
                <h3 className="text-lg font-semibold mb-3">🖼️ 전후 사진 비교</h3>
                <div className="grid grid-cols-2 gap-4">
                    <input
                        type="text"
                        placeholder="고객명"
                        className="px-4 py-2 border rounded-lg"
                        value={customerName}
                        onChange={e => setCustomerName(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="청소 장소 (예: 거실, 화장실)"
                        className="px-4 py-2 border rounded-lg"
                        value={location}
                        onChange={e => setLocation(e.target.value)}
                    />
                </div>
            </div>

            {/* Photo Upload Section */}
            <div className="bg-white rounded-xl border p-4">
                <div className="grid grid-cols-2 gap-6">
                    {/* Before Image */}
                    <div className="text-center">
                        <p className="text-sm font-medium mb-2">청소 전</p>
                        <input
                            ref={beforeInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => handleImageUpload('before', e)}
                        />
                        <div
                            onClick={() => beforeInputRef.current?.click()}
                            className={`aspect-video rounded-lg flex items-center justify-center cursor-pointer transition-all overflow-hidden ${beforeImage
                                ? 'border-2 border-amber-400'
                                : 'bg-amber-100 hover:bg-amber-200'
                                }`}
                        >
                            {beforeImage ? (
                                <img src={beforeImage} alt="Before" className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-center">
                                    <p className="text-5xl mb-2">📷</p>
                                    <p className="text-sm text-amber-700">클릭하여 업로드</p>
                                </div>
                            )}
                        </div>
                        {beforeImage && (
                            <button
                                onClick={() => setBeforeImage(null)}
                                className="mt-2 text-sm text-red-500 hover:text-red-700"
                            >
                                🗑️ 삭제
                            </button>
                        )}
                    </div>

                    {/* After Image */}
                    <div className="text-center">
                        <p className="text-sm font-medium mb-2">청소 후</p>
                        <input
                            ref={afterInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => handleImageUpload('after', e)}
                        />
                        <div
                            onClick={() => afterInputRef.current?.click()}
                            className={`aspect-video rounded-lg flex items-center justify-center cursor-pointer transition-all overflow-hidden ${afterImage
                                ? 'border-2 border-green-400'
                                : 'bg-green-100 hover:bg-green-200'
                                }`}
                        >
                            {afterImage ? (
                                <img src={afterImage} alt="After" className="w-full h-full object-cover" />
                            ) : (
                                <div className="text-center">
                                    <p className="text-5xl mb-2">✨</p>
                                    <p className="text-sm text-green-700">클릭하여 업로드</p>
                                </div>
                            )}
                        </div>
                        {afterImage && (
                            <button
                                onClick={() => setAfterImage(null)}
                                className="mt-2 text-sm text-red-500 hover:text-red-700"
                            >
                                🗑️ 삭제
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Comparison Slider */}
            {beforeImage && afterImage && (
                <div className="bg-white rounded-xl border p-4">
                    <div className="flex justify-between items-center mb-3">
                        <h4 className="font-medium">🔄 비교 슬라이더</h4>
                        <button
                            onClick={() => setIsComparing(!isComparing)}
                            className={`px-3 py-1 rounded-lg text-sm ${isComparing ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}
                        >
                            {isComparing ? '슬라이더 숨기기' : '슬라이더 보기'}
                        </button>
                    </div>

                    {isComparing && (
                        <div className="relative aspect-video rounded-lg overflow-hidden mb-3">
                            {/* After image (full) */}
                            <img src={afterImage} alt="After" className="absolute inset-0 w-full h-full object-cover" />

                            {/* Before image (clipped) */}
                            <div
                                className="absolute inset-0 overflow-hidden"
                                style={{ width: `${sliderPosition}%` }}
                            >
                                <img
                                    src={beforeImage}
                                    alt="Before"
                                    className="absolute inset-0 w-full h-full object-cover"
                                    style={{ width: `${10000 / sliderPosition}%`, maxWidth: 'none' }}
                                />
                            </div>

                            {/* Slider handle */}
                            <div
                                className="absolute top-0 bottom-0 w-1 bg-white shadow-lg cursor-ew-resize"
                                style={{ left: `${sliderPosition}%` }}
                            >
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                                    ↔️
                                </div>
                            </div>

                            {/* Labels */}
                            <div className="absolute top-2 left-2 px-2 py-1 bg-amber-500 text-white text-xs rounded">청소 전</div>
                            <div className="absolute top-2 right-2 px-2 py-1 bg-green-500 text-white text-xs rounded">청소 후</div>
                        </div>
                    )}

                    {isComparing && (
                        <input
                            type="range"
                            min="10"
                            max="90"
                            value={sliderPosition}
                            onChange={e => setSliderPosition(Number(e.target.value))}
                            className="w-full"
                        />
                    )}
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
                <button
                    onClick={handleSaveComparison}
                    disabled={!beforeImage || !afterImage}
                    className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    💾 비교 저장
                </button>
                <button
                    onClick={handleGenerateReport}
                    disabled={!beforeImage && !afterImage}
                    className="flex-1 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    📄 리포트 공유
                </button>
            </div>

            {/* Comparison History */}
            {comparisonHistory.length > 0 && (
                <div className="bg-white rounded-xl border p-4">
                    <h4 className="font-medium mb-3">📋 저장된 비교 기록</h4>
                    <div className="space-y-3">
                        {comparisonHistory.map(record => (
                            <div key={record.id} className="p-3 bg-slate-50 rounded-lg">
                                <div className="flex gap-4 mb-2">
                                    <img src={record.beforeImage} alt="Before" className="w-20 h-14 object-cover rounded" />
                                    <div className="text-2xl flex items-center">→</div>
                                    <img src={record.afterImage} alt="After" className="w-20 h-14 object-cover rounded" />
                                </div>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-medium text-sm">{record.customerName}</p>
                                        <p className="text-xs text-slate-500">{record.location} • {record.date}</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setBeforeImage(record.beforeImage);
                                            setAfterImage(record.afterImage);
                                            setIsComparing(true);
                                        }}
                                        className="px-3 py-1 bg-blue-100 text-blue-600 rounded text-sm hover:bg-blue-200"
                                    >
                                        비교 보기
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// Recurring Schedule Feature
interface CleaningSchedule {
    id: string;
    customerName: string;
    address: string;
    frequency: string;
    dayOfWeek: string;
    time: string;
    nextDate: string;
    notes: string;
    isActive: boolean;
}

const _RecurringScheduleFeature_INLINE = () => {
    const [schedules, setSchedules] = useState<CleaningSchedule[]>([
        { id: '1', customerName: '김철수', address: '서울시 강남구 역삼동', frequency: '매주', dayOfWeek: '월요일', time: '10:00', nextDate: '2024-01-15', notes: '거실, 화장실', isActive: true },
        { id: '2', customerName: '박영희', address: '서울시 서초구 반포동', frequency: '격주', dayOfWeek: '수요일', time: '14:00', nextDate: '2024-01-17', notes: '전체 청소', isActive: true },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<CleaningSchedule | null>(null);
    const [formData, setFormData] = useState({
        customerName: '',
        address: '',
        frequency: '매주',
        dayOfWeek: '월요일',
        time: '10:00',
        notes: ''
    });

    const frequencyOptions = ['매주', '격주', '매월'];
    const dayOptions = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];

    const calculateNextDate = (frequency: string, dayOfWeek: string): string => {
        const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
        const targetDay = days.indexOf(dayOfWeek);
        const today = new Date();
        const currentDay = today.getDay();
        let daysToAdd = targetDay - currentDay;
        if (daysToAdd <= 0) daysToAdd += 7;
        if (frequency === '격주') daysToAdd += 7;
        if (frequency === '매월') daysToAdd = 30;
        const nextDate = new Date(today.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
        return nextDate.toISOString().split('T')[0];
    };

    const handleOpenModal = (schedule?: CleaningSchedule) => {
        if (schedule) {
            setEditingSchedule(schedule);
            setFormData({
                customerName: schedule.customerName,
                address: schedule.address,
                frequency: schedule.frequency,
                dayOfWeek: schedule.dayOfWeek,
                time: schedule.time,
                notes: schedule.notes
            });
        } else {
            setEditingSchedule(null);
            setFormData({ customerName: '', address: '', frequency: '매주', dayOfWeek: '월요일', time: '10:00', notes: '' });
        }
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (formData.customerName && formData.address) {
            const nextDate = calculateNextDate(formData.frequency, formData.dayOfWeek);
            if (editingSchedule) {
                setSchedules(schedules.map(s =>
                    s.id === editingSchedule.id
                        ? { ...s, ...formData, nextDate }
                        : s
                ));
            } else {
                const newSchedule: CleaningSchedule = {
                    id: Date.now().toString(),
                    ...formData,
                    nextDate,
                    isActive: true
                };
                setSchedules([...schedules, newSchedule]);
            }
            setIsModalOpen(false);
            setEditingSchedule(null);
        }
    };

    const handleDelete = (id: string) => {
        if (confirm('이 스케줄을 삭제하시겠습니까?')) {
            setSchedules(schedules.filter(s => s.id !== id));
        }
    };

    const toggleActive = (id: string) => {
        setSchedules(schedules.map(s =>
            s.id === id ? { ...s, isActive: !s.isActive } : s
        ));
    };

    const getFrequencyColor = (frequency: string) => {
        switch (frequency) {
            case '매주': return 'bg-blue-100 text-blue-700';
            case '격주': return 'bg-purple-100 text-purple-700';
            case '매월': return 'bg-green-100 text-green-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    return (
        <div className="space-y-4">
            <div className="bg-white rounded-xl border p-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">🔄 정기 청소 스케줄</h3>
                    <div className="flex gap-2">
                        <span className="px-3 py-1 bg-slate-100 rounded-full text-sm">
                            총 {schedules.length}건
                        </span>
                        <button
                            onClick={() => handleOpenModal()}
                            className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                        >
                            + 스케줄 추가
                        </button>
                    </div>
                </div>

                <div className="space-y-3">
                    {schedules.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">
                            <p className="text-4xl mb-2">📅</p>
                            <p>등록된 정기 스케줄이 없습니다</p>
                        </div>
                    ) : (
                        schedules.map(schedule => (
                            <div
                                key={schedule.id}
                                className={`p-4 rounded-lg border ${schedule.isActive ? 'bg-white' : 'bg-slate-100 opacity-60'}`}
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <p className="font-medium">{schedule.customerName}</p>
                                            <span className={`px-2 py-0.5 rounded-full text-xs ${getFrequencyColor(schedule.frequency)}`}>
                                                {schedule.frequency} {schedule.dayOfWeek}
                                            </span>
                                            {!schedule.isActive && (
                                                <span className="px-2 py-0.5 bg-red-100 text-red-600 rounded-full text-xs">일시정지</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-500">{schedule.address}</p>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                                            <span>⏰ {schedule.time}</span>
                                            <span>📅 다음: {schedule.nextDate}</span>
                                            {schedule.notes && <span>📝 {schedule.notes}</span>}
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => toggleActive(schedule.id)}
                                            className={`px-3 py-1.5 rounded-lg text-sm ${schedule.isActive
                                                ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                                                }`}
                                        >
                                            {schedule.isActive ? '⏸️ 일시정지' : '▶️ 재개'}
                                        </button>
                                        <button
                                            onClick={() => handleOpenModal(schedule)}
                                            className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm hover:bg-slate-200"
                                        >
                                            ✏️ 수정
                                        </button>
                                        <button
                                            onClick={() => handleDelete(schedule.id)}
                                            className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm hover:bg-red-100"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setIsModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 space-y-4" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold">
                            {editingSchedule ? '📝 스케줄 수정' : '➕ 새 정기 스케줄'}
                        </h3>

                        <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium mb-1">고객명 *</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 border rounded-lg"
                                        value={formData.customerName}
                                        onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">시간</label>
                                    <input
                                        type="time"
                                        className="w-full px-4 py-2 border rounded-lg"
                                        value={formData.time}
                                        onChange={e => setFormData({ ...formData, time: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">주소 *</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 border rounded-lg"
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium mb-1">주기</label>
                                    <select
                                        className="w-full px-4 py-2 border rounded-lg"
                                        value={formData.frequency}
                                        onChange={e => setFormData({ ...formData, frequency: e.target.value })}
                                    >
                                        {frequencyOptions.map(f => <option key={f} value={f}>{f}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">요일</label>
                                    <select
                                        className="w-full px-4 py-2 border rounded-lg"
                                        value={formData.dayOfWeek}
                                        onChange={e => setFormData({ ...formData, dayOfWeek: e.target.value })}
                                    >
                                        {dayOptions.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">메모</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 border rounded-lg"
                                    placeholder="청소 범위, 특이사항 등"
                                    value={formData.notes}
                                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="flex-1 py-2 border rounded-lg hover:bg-slate-50"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={!formData.customerName || !formData.address}
                                className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                {editingSchedule ? '수정' : '등록'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Supply Tracker Feature
interface CleaningSupply {
    id: string;
    name: string;
    stock: number;
    unit: string;
    minStock: number;
    lastOrder: string | null;
}

const _SupplyTrackerFeature_INLINE = () => {
    const [supplies, setSupplies] = useState<CleaningSupply[]>([
        { id: '1', name: '다목적 세정제', stock: 80, unit: '%', minStock: 30, lastOrder: null },
        { id: '2', name: '유리 클리너', stock: 45, unit: '%', minStock: 30, lastOrder: null },
        { id: '3', name: '바닥 왁스', stock: 20, unit: '%', minStock: 30, lastOrder: null },
        { id: '4', name: '걸레/청소포', stock: 15, unit: '개', minStock: 10, lastOrder: '2024-01-05' },
        { id: '5', name: '진공청소기 필터', stock: 3, unit: '개', minStock: 2, lastOrder: null },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSupply, setEditingSupply] = useState<CleaningSupply | null>(null);
    const [orderHistory, setOrderHistory] = useState<{ name: string; date: string; quantity: string }[]>([
        { name: '바닥 왁스', date: '2024-01-08', quantity: '5L 2통' },
    ]);
    const [formData, setFormData] = useState({ name: '', stock: 100, unit: '%', minStock: 30 });

    const getStockColor = (stock: number, minStock: number) => {
        if (stock <= minStock * 0.5) return 'bg-red-500';
        if (stock <= minStock) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    const getTextColor = (stock: number, minStock: number) => {
        if (stock <= minStock * 0.5) return 'text-red-600';
        if (stock <= minStock) return 'text-yellow-600';
        return 'text-green-600';
    };

    const handleOpenModal = (supply?: CleaningSupply) => {
        if (supply) {
            setEditingSupply(supply);
            setFormData({ name: supply.name, stock: supply.stock, unit: supply.unit, minStock: supply.minStock });
        } else {
            setEditingSupply(null);
            setFormData({ name: '', stock: 100, unit: '%', minStock: 30 });
        }
        setIsModalOpen(true);
    };

    const handleSave = () => {
        if (formData.name) {
            if (editingSupply) {
                setSupplies(supplies.map(s =>
                    s.id === editingSupply.id
                        ? { ...s, ...formData }
                        : s
                ));
            } else {
                const newSupply: CleaningSupply = {
                    id: Date.now().toString(),
                    ...formData,
                    lastOrder: null
                };
                setSupplies([...supplies, newSupply]);
            }
            setIsModalOpen(false);
        }
    };

    const handleUpdateStock = (id: string, change: number) => {
        setSupplies(supplies.map(s =>
            s.id === id
                ? { ...s, stock: Math.max(0, Math.min(100, s.stock + change)) }
                : s
        ));
    };

    const handleOrder = (supply: CleaningSupply) => {
        const today = new Date().toISOString().split('T')[0];
        setOrderHistory([{ name: supply.name, date: today, quantity: '자동 주문' }, ...orderHistory]);
        setSupplies(supplies.map(s =>
            s.id === supply.id
                ? { ...s, lastOrder: today }
                : s
        ));
        alert(`✅ ${supply.name} 주문이 완료되었습니다!`);
    };

    const handleDelete = (id: string) => {
        setSupplies(supplies.filter(s => s.id !== id));
    };

    const lowStockCount = supplies.filter(s => s.stock <= s.minStock).length;

    return (
        <div className="space-y-4">
            {/* Header with stats */}
            <div className="bg-white rounded-xl border p-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">🧴 청소 용품 재고</h3>
                    <div className="flex gap-2">
                        {lowStockCount > 0 && (
                            <span className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-sm">
                                ⚠️ 부족 {lowStockCount}건
                            </span>
                        )}
                        <button
                            onClick={() => handleOpenModal()}
                            className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                        >
                            + 용품 추가
                        </button>
                    </div>
                </div>

                {/* Supply List */}
                <div className="space-y-3">
                    {supplies.map(supply => (
                        <div key={supply.id} className="p-4 bg-slate-50 rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="font-medium">{supply.name}</span>
                                    {supply.stock <= supply.minStock && (
                                        <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-full">재고 부족</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`font-bold ${getTextColor(supply.stock, supply.minStock)}`}>
                                        {supply.stock}{supply.unit}
                                    </span>
                                    {supply.stock <= supply.minStock && (
                                        <button
                                            onClick={() => handleOrder(supply)}
                                            className="px-3 py-1 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700"
                                        >
                                            🛒 주문
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Progress bar */}
                            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mb-3">
                                <div
                                    className={`h-full transition-all ${getStockColor(supply.stock, supply.minStock)}`}
                                    style={{ width: `${Math.min(supply.stock, 100)}%` }}
                                />
                            </div>

                            {/* Controls */}
                            <div className="flex justify-between items-center">
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => handleUpdateStock(supply.id, -10)}
                                        className="px-2 py-1 bg-slate-200 rounded text-sm hover:bg-slate-300"
                                    >
                                        -10
                                    </button>
                                    <button
                                        onClick={() => handleUpdateStock(supply.id, -5)}
                                        className="px-2 py-1 bg-slate-200 rounded text-sm hover:bg-slate-300"
                                    >
                                        -5
                                    </button>
                                    <button
                                        onClick={() => handleUpdateStock(supply.id, 5)}
                                        className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                                    >
                                        +5
                                    </button>
                                    <button
                                        onClick={() => handleUpdateStock(supply.id, 10)}
                                        className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                                    >
                                        +10
                                    </button>
                                    <button
                                        onClick={() => setSupplies(supplies.map(s => s.id === supply.id ? { ...s, stock: 100 } : s))}
                                        className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                                    >
                                        가득 채움
                                    </button>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleOpenModal(supply)}
                                        className="text-slate-500 hover:text-slate-700"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={() => handleDelete(supply.id)}
                                        className="text-red-400 hover:text-red-600"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Order History */}
            {orderHistory.length > 0 && (
                <div className="bg-white rounded-xl border p-4">
                    <h4 className="font-medium mb-3">📦 최근 주문 내역</h4>
                    <div className="space-y-2">
                        {orderHistory.slice(0, 5).map((order, i) => (
                            <div key={i} className="p-3 bg-slate-50 rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-medium">{order.name}</p>
                                    <p className="text-sm text-slate-500">{order.quantity}</p>
                                </div>
                                <span className="text-sm text-slate-400">{order.date}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setIsModalOpen(false)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 space-y-4" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold">
                            {editingSupply ? '✏️ 용품 수정' : '➕ 새 용품 추가'}
                        </h3>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium mb-1">용품명 *</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 border rounded-lg"
                                    placeholder="예: 다목적 세정제"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-sm font-medium mb-1">현재 재고</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        className="w-full px-4 py-2 border rounded-lg"
                                        value={formData.stock}
                                        onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">단위</label>
                                    <select
                                        className="w-full px-4 py-2 border rounded-lg"
                                        value={formData.unit}
                                        onChange={e => setFormData({ ...formData, unit: e.target.value })}
                                    >
                                        <option value="%">%</option>
                                        <option value="개">개</option>
                                        <option value="L">L</option>
                                        <option value="통">통</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">최소 재고</label>
                                    <input
                                        type="number"
                                        min="0"
                                        className="w-full px-4 py-2 border rounded-lg"
                                        value={formData.minStock}
                                        onChange={e => setFormData({ ...formData, minStock: Number(e.target.value) })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="flex-1 py-2 border rounded-lg hover:bg-slate-50"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={!formData.name}
                                className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                {editingSupply ? '수정' : '등록'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Quality Score Feature with PDF Report
const _QualityScoreFeature_INLINE = () => {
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

// Pipe Diagram Feature - 완전한 구현
interface PipeIssue {
    id: string;
    x: number;
    y: number;
    type: 'leak' | 'corrosion' | 'blockage' | 'damage';
    description: string;
    severity: 'low' | 'medium' | 'high';
    status: 'open' | 'in-progress' | 'resolved';
    assignee?: string;
    createdAt: string;
    notes: string[];
}

interface WorkHistory {
    id: string;
    issueId: string;
    action: string;
    date: string;
    worker: string;
}

const _PipeDiagramFeature_INLINE = () => {
    const [selectedFloor, setSelectedFloor] = useState('1F');
    const [zoomLevel, setZoomLevel] = useState(100);
    const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [isARMode, setIsARMode] = useState(false);
    const [arStream, setArStream] = useState<MediaStream | null>(null);
    const [selectedIssue, setSelectedIssue] = useState<PipeIssue | null>(null);
    const [showIssueModal, setShowIssueModal] = useState(false);
    const [showAddIssueModal, setShowAddIssueModal] = useState(false);
    const [newIssueData, setNewIssueData] = useState({ type: 'leak' as const, description: '', severity: 'medium' as const });

    const videoRef = useRef<HTMLVideoElement>(null);
    const diagramRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [issues, setIssues] = useState<PipeIssue[]>([
        { id: '1', x: 100, y: 70, type: 'leak', description: '주방 싱크대 아래 배관 연결부 누수', severity: 'high', status: 'open', assignee: '김기사', createdAt: '2024-01-08', notes: ['고객 긴급 요청'] },
        { id: '2', x: 250, y: 120, type: 'corrosion', description: '온수관 부식 진행 중', severity: 'medium', status: 'in-progress', assignee: '박기사', createdAt: '2024-01-05', notes: ['부품 주문 완료'] },
        { id: '3', x: 320, y: 160, type: 'blockage', description: '배수관 막힘 의심', severity: 'low', status: 'open', createdAt: '2024-01-10', notes: [] },
    ]);

    const [memos, setMemos] = useState([
        { id: '1', x: 150, y: 50, text: '정기 점검 필요' },
        { id: '2', x: 300, y: 180, text: '교체 예정 (3월)' },
    ]);

    const [workHistory, setWorkHistory] = useState<WorkHistory[]>([
        { id: '1', issueId: '2', action: '부품 주문', date: '2024-01-07', worker: '박기사' },
        { id: '2', issueId: '1', action: '현장 확인', date: '2024-01-08', worker: '김기사' },
    ]);

    const floors = ['B1', '1F', '2F', '3F'];
    const issueTypes = {
        leak: { label: '누수', color: '#ef4444', icon: '💧' },
        corrosion: { label: '부식', color: '#f59e0b', icon: '🔧' },
        blockage: { label: '막힘', color: '#8b5cf6', icon: '🚫' },
        damage: { label: '파손', color: '#ec4899', icon: '💥' }
    };

    // AR 카메라 시작
    const startARView = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            setArStream(stream);
            setIsARMode(true);
            if (videoRef.current) videoRef.current.srcObject = stream;
        } catch {
            alert('카메라 접근 권한이 필요합니다.');
        }
    };

    const stopARView = () => {
        if (arStream) { arStream.getTracks().forEach(track => track.stop()); setArStream(null); }
        setIsARMode(false);
    };

    // 드래그 이동
    const handleMouseDown = (e: React.MouseEvent) => { setIsDragging(true); setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y }); };
    const handleMouseMove = (e: React.MouseEvent) => { if (isDragging) setPanOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }); };
    const handleMouseUp = () => setIsDragging(false);

    // 이슈 추가
    const addIssue = () => {
        const newIssue: PipeIssue = { id: Date.now().toString(), x: 200, y: 100, ...newIssueData, status: 'open', createdAt: new Date().toISOString().split('T')[0], notes: [] };
        setIssues([...issues, newIssue]);
        setShowAddIssueModal(false);
        setNewIssueData({ type: 'leak', description: '', severity: 'medium' });
    };

    // 이슈 상태 변경
    const updateIssueStatus = (issueId: string, newStatus: PipeIssue['status']) => {
        setIssues(issues.map(i => i.id === issueId ? { ...i, status: newStatus } : i));
        setWorkHistory([{ id: Date.now().toString(), issueId, action: newStatus === 'resolved' ? '수리 완료' : '작업 시작', date: new Date().toISOString().split('T')[0], worker: '현재 사용자' }, ...workHistory]);
        setShowIssueModal(false);
    };

    const deleteIssue = (issueId: string) => { if (confirm('삭제하시겠습니까?')) { setIssues(issues.filter(i => i.id !== issueId)); setShowIssueModal(false); } };

    // 다운로드
    const handleDownload = () => {
        const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" style="background:#f8fafc"><text x="400" y="30" text-anchor="middle" font-size="18" font-weight="bold" fill="#1e293b">배관 도면 - ${selectedFloor}</text><rect x="40" y="50" width="720" height="420" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2" rx="8"/><line x1="80" y1="150" x2="250" y2="150" stroke="#3b82f6" stroke-width="10" stroke-linecap="round"/><line x1="250" y1="150" x2="250" y2="350" stroke="#3b82f6" stroke-width="10" stroke-linecap="round"/><line x1="250" y1="350" x2="500" y2="350" stroke="#94a3b8" stroke-width="10" stroke-linecap="round"/><rect x="420" y="240" width="60" height="80" fill="#fef3c7" stroke="#f59e0b" stroke-width="2" rx="4"/><text x="450" y="290" text-anchor="middle" font-size="10" fill="#92400e">온수기</text></svg>`;
        const blob = new Blob([svgContent], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a'); link.href = url; link.download = `pipe_diagram_${selectedFloor}_${Date.now()}.svg`; link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-4">
            {/* 층 선택 & 컨트롤 */}
            <div className="bg-white rounded-xl border p-4">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-4">
                        <h3 className="text-lg font-semibold">📐 배관 도면 뷰어</h3>
                        <div className="flex gap-1">
                            {floors.map(f => (
                                <button key={f} onClick={() => setSelectedFloor(f)} className={`px-3 py-1 rounded-lg text-sm font-medium transition ${selectedFloor === f ? 'bg-blue-600 text-white' : 'bg-slate-100 hover:bg-slate-200'}`}>{f}</button>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setPanOffset({ x: 0, y: 0 })} className="px-2 py-1 bg-slate-100 rounded text-xs">리셋</button>
                        <button onClick={() => setZoomLevel(Math.max(50, zoomLevel - 25))} className="px-3 py-1 bg-slate-100 rounded-lg">➖</button>
                        <span className="px-3 py-1 bg-slate-100 rounded-lg text-sm min-w-[60px] text-center">{zoomLevel}%</span>
                        <button onClick={() => setZoomLevel(Math.min(200, zoomLevel + 25))} className="px-3 py-1 bg-slate-100 rounded-lg">➕</button>
                    </div>
                </div>

                {/* 도면 뷰어 */}
                <div ref={diagramRef} className={`relative h-80 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg overflow-hidden ${isDragging ? 'cursor-grabbing' : 'cursor-grab'} ${isARMode ? 'ring-4 ring-blue-500' : ''}`}
                    onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>

                    {isARMode && arStream ? (
                        <div className="relative w-full h-full">
                            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                            <div className="absolute inset-0 pointer-events-none" style={{ opacity: 0.6 }}>
                                <svg viewBox="0 0 400 200" className="w-full h-full">
                                    <line x1="50" y1="100" x2="180" y2="100" stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
                                    <line x1="180" y1="100" x2="180" y2="170" stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
                                    {issues.filter(i => i.status !== 'resolved').map(i => <circle key={i.id} cx={i.x} cy={i.y} r="10" fill={issueTypes[i.type].color} className="animate-pulse" />)}
                                </svg>
                            </div>
                            <div className="absolute top-4 left-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">📱 AR 모드</div>
                        </div>
                    ) : (
                        <div style={{ transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel / 100})`, transformOrigin: 'center', transition: isDragging ? 'none' : 'transform 0.2s' }}>
                            <svg viewBox="0 0 400 240" className="w-full h-full">
                                {/* 배경 그리드 */}
                                <defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.5" /></pattern></defs>
                                <rect width="400" height="240" fill="url(#grid)" />

                                {/* 급수관 (파란색) */}
                                <line x1="30" y1="80" x2="150" y2="80" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" />
                                <line x1="150" y1="80" x2="150" y2="180" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" />
                                <line x1="150" y1="80" x2="280" y2="80" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" />

                                {/* 온수관 (빨간색) */}
                                <line x1="150" y1="100" x2="280" y2="100" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
                                <line x1="280" y1="100" x2="280" y2="140" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />

                                {/* 배수관 (회색) */}
                                <line x1="150" y1="180" x2="350" y2="180" stroke="#64748b" strokeWidth="10" strokeLinecap="round" />
                                <line x1="350" y1="180" x2="350" y2="220" stroke="#64748b" strokeWidth="10" strokeLinecap="round" />

                                {/* 밸브 */}
                                <rect x="85" y="72" width="16" height="16" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2" rx="2" />
                                <text x="93" y="83" textAnchor="middle" fontSize="8" fill="#78350f">V</text>
                                <rect x="200" y="72" width="16" height="16" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2" rx="2" />
                                <text x="208" y="83" textAnchor="middle" fontSize="8" fill="#78350f">V</text>

                                {/* 온수기 */}
                                <rect x="260" y="130" width="40" height="50" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" rx="4" />
                                <text x="280" y="160" textAnchor="middle" fontSize="8" fill="#92400e">온수기</text>

                                {/* 펌프 */}
                                <circle cx="100" cy="180" r="15" fill="#dbeafe" stroke="#3b82f6" strokeWidth="2" />
                                <text x="100" y="184" textAnchor="middle" fontSize="8" fill="#1e40af">P</text>

                                {/* 배수구 */}
                                <circle cx="350" cy="220" r="12" fill="#f1f5f9" stroke="#64748b" strokeWidth="2" />
                                <text x="350" y="224" textAnchor="middle" fontSize="8" fill="#475569">D</text>

                                {/* 조인트 */}
                                <circle cx="150" cy="80" r="8" fill="#60a5fa" stroke="#3b82f6" strokeWidth="2" />
                                <circle cx="150" cy="180" r="8" fill="#60a5fa" stroke="#3b82f6" strokeWidth="2" />
                                <circle cx="280" cy="80" r="8" fill="#60a5fa" stroke="#3b82f6" strokeWidth="2" />
                                <circle cx="280" cy="100" r="8" fill="#f87171" stroke="#ef4444" strokeWidth="2" />

                                {/* 문제 마커 */}
                                {issues.filter(i => i.status !== 'resolved').map(issue => (
                                    <g key={issue.id} onClick={(e) => { e.stopPropagation(); setSelectedIssue(issue); setShowIssueModal(true); }} style={{ cursor: 'pointer' }}>
                                        <circle cx={issue.x} cy={issue.y} r="14" fill={issueTypes[issue.type].color} opacity="0.3" className="animate-ping" style={{ animationDuration: '2s' }} />
                                        <circle cx={issue.x} cy={issue.y} r="10" fill={issueTypes[issue.type].color} stroke="white" strokeWidth="2" />
                                        <text x={issue.x} y={issue.y + 4} textAnchor="middle" fontSize="10">{issueTypes[issue.type].icon}</text>
                                    </g>
                                ))}

                                {/* 메모 */}
                                {memos.map(memo => (
                                    <g key={memo.id}>
                                        <rect x={memo.x - 40} y={memo.y - 12} width="80" height="20" fill="#fef9c3" stroke="#eab308" strokeWidth="1" rx="4" />
                                        <text x={memo.x} y={memo.y + 2} textAnchor="middle" fontSize="8" fill="#713f12">📝 {memo.text}</text>
                                    </g>
                                ))}

                                {/* 범례 */}
                                <g transform="translate(10, 210)">
                                    <rect width="120" height="25" fill="white" stroke="#e2e8f0" rx="4" />
                                    <circle cx="15" cy="12" r="4" fill="#3b82f6" /><text x="25" y="16" fontSize="7" fill="#64748b">급수</text>
                                    <circle cx="55" cy="12" r="4" fill="#ef4444" /><text x="65" y="16" fontSize="7" fill="#64748b">온수</text>
                                    <circle cx="95" cy="12" r="4" fill="#64748b" /><text x="105" y="16" fontSize="7" fill="#64748b">배수</text>
                                </g>
                            </svg>
                        </div>
                    )}
                </div>

                {/* 이슈 요약 */}
                <div className="flex gap-4 mt-4 flex-wrap">
                    {Object.entries(issueTypes).map(([type, config]) => {
                        const count = issues.filter(i => i.type === type && i.status !== 'resolved').length;
                        return count > 0 ? (
                            <div key={type} className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: config.color }}></span>
                                <span className="text-sm text-slate-600">{config.icon} {config.label} ({count})</span>
                            </div>
                        ) : null;
                    })}
                </div>
            </div>

            {/* 액션 버튼 그룹 */}
            <div className="grid grid-cols-4 gap-3">
                <button onClick={isARMode ? stopARView : startARView} className={`py-3 rounded-lg text-white text-sm font-medium ${isARMode ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
                    {isARMode ? '🛑 AR 종료' : '📱 AR 뷰어'}
                </button>
                <button onClick={() => setShowAddIssueModal(true)} className="py-3 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600">➕ 이슈 추가</button>
                <button onClick={handleDownload} className="py-3 bg-slate-600 text-white rounded-lg text-sm font-medium hover:bg-slate-700">📥 다운로드</button>
                <button onClick={() => fileInputRef.current?.click()} className="py-3 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700">📤 업로드</button>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*,.svg,.pdf" onChange={(e) => e.target.files?.[0] && alert('도면 업로드: ' + e.target.files[0].name)} />

            {/* 이슈 목록 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">🔧 이슈 목록 ({issues.filter(i => i.status !== 'resolved').length}건 미해결)</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                    {issues.map(issue => (
                        <div key={issue.id} onClick={() => { setSelectedIssue(issue); setShowIssueModal(true); }}
                            className={`p-3 rounded-lg flex justify-between items-center cursor-pointer hover:bg-slate-100 ${issue.status === 'resolved' ? 'bg-green-50 opacity-60' : 'bg-slate-50'}`}>
                            <div className="flex items-center gap-3">
                                <span className="text-xl">{issueTypes[issue.type].icon}</span>
                                <div>
                                    <p className="font-medium text-sm">{issue.description}</p>
                                    <p className="text-xs text-slate-500">{issue.assignee || '미배정'} • {issue.createdAt}</p>
                                </div>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${issue.status === 'open' ? 'bg-red-100 text-red-700' : issue.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                {issue.status === 'open' ? '대기' : issue.status === 'in-progress' ? '진행중' : '완료'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* 작업 이력 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">📋 작업 이력</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                    {workHistory.slice(0, 5).map(h => (
                        <div key={h.id} className="flex justify-between items-center py-2 border-b last:border-0">
                            <span className="text-sm text-slate-600">{h.action}</span>
                            <span className="text-xs text-slate-400">{h.worker} • {h.date}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* 이슈 상세 모달 */}
            {showIssueModal && selectedIssue && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowIssueModal(false)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 space-y-4" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold flex items-center gap-2">{issueTypes[selectedIssue.type].icon} {issueTypes[selectedIssue.type].label}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs ${selectedIssue.severity === 'high' ? 'bg-red-100 text-red-700' : selectedIssue.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                                {selectedIssue.severity === 'high' ? '긴급' : selectedIssue.severity === 'medium' ? '보통' : '낮음'}
                            </span>
                        </div>
                        <p className="text-slate-600">{selectedIssue.description}</p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="p-2 bg-slate-50 rounded"><span className="text-slate-500">담당:</span> {selectedIssue.assignee || '미배정'}</div>
                            <div className="p-2 bg-slate-50 rounded"><span className="text-slate-500">등록:</span> {selectedIssue.createdAt}</div>
                        </div>
                        {selectedIssue.notes.length > 0 && <div className="p-3 bg-yellow-50 rounded-lg"><p className="text-sm text-yellow-800">📝 {selectedIssue.notes.join(', ')}</p></div>}
                        <div className="flex gap-2">
                            {selectedIssue.status === 'open' && <button onClick={() => updateIssueStatus(selectedIssue.id, 'in-progress')} className="flex-1 py-2 bg-yellow-500 text-white rounded-lg">▶️ 작업 시작</button>}
                            {selectedIssue.status === 'in-progress' && <button onClick={() => updateIssueStatus(selectedIssue.id, 'resolved')} className="flex-1 py-2 bg-green-500 text-white rounded-lg">✅ 완료</button>}
                            <button onClick={() => deleteIssue(selectedIssue.id)} className="px-4 py-2 bg-red-100 text-red-600 rounded-lg">🗑️</button>
                            <button onClick={() => setShowIssueModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg">닫기</button>
                        </div>
                    </div>
                </div>
            )}

            {/* 이슈 추가 모달 */}
            {showAddIssueModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowAddIssueModal(false)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 space-y-4" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold">➕ 새 이슈 추가</h3>
                        <div>
                            <label className="block text-sm font-medium mb-1">유형</label>
                            <div className="grid grid-cols-4 gap-2">
                                {Object.entries(issueTypes).map(([type, config]) => (
                                    <button key={type} onClick={() => setNewIssueData({ ...newIssueData, type: type as PipeIssue['type'] })}
                                        className={`p-2 rounded-lg text-center ${newIssueData.type === type ? 'ring-2 ring-blue-500' : 'bg-slate-100'}`}>
                                        <span className="text-xl">{config.icon}</span>
                                        <p className="text-xs">{config.label}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">설명</label>
                            <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="이슈 설명" value={newIssueData.description} onChange={e => setNewIssueData({ ...newIssueData, description: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">심각도</label>
                            <div className="flex gap-2">
                                {(['low', 'medium', 'high'] as const).map(s => (
                                    <button key={s} onClick={() => setNewIssueData({ ...newIssueData, severity: s })}
                                        className={`flex-1 py-2 rounded-lg ${newIssueData.severity === s ? 'ring-2 ring-blue-500' : 'bg-slate-100'}`}>
                                        {s === 'high' ? '🔴 긴급' : s === 'medium' ? '🟡 보통' : '🔵 낮음'}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={addIssue} disabled={!newIssueData.description} className="flex-1 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50">추가</button>
                            <button onClick={() => setShowAddIssueModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg">취소</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Parts Compatibility Feature - 완전한 구현
interface PipeSpec {
    id: string;
    name: string;
    diameter: number;
    material: 'PVC' | 'CPVC' | 'PE' | 'PP' | 'Copper' | 'Steel';
    pressure: number; // bar
    tempRange: { min: number; max: number };
}

interface PartType {
    id: string;
    name: string;
    icon: string;
    compatibleDiameters: number[];
    materials: string[];
    price: number;
}

const _PartsCompatFeature_INLINE = () => {
    const [selectedPipe, setSelectedPipe] = useState<string>('25mm-pvc');
    const [selectedPart, setSelectedPart] = useState<string>('elbow-90');
    const [isChecking, setIsChecking] = useState(false);
    const [result, setResult] = useState<{ compatible: boolean; message: string; details: string[] } | null>(null);
    const [searchHistory, setSearchHistory] = useState<{ pipe: string; part: string; compatible: boolean; date: string }[]>([
        { pipe: '25mm PVC', part: '엘보 (90도)', compatible: true, date: '2024-01-08 14:30' },
        { pipe: '50mm PE', part: '티 (T자)', compatible: false, date: '2024-01-07 10:15' },
    ]);

    const pipes: PipeSpec[] = [
        { id: '25mm-pvc', name: '25mm PVC', diameter: 25, material: 'PVC', pressure: 10, tempRange: { min: 0, max: 60 } },
        { id: '32mm-pvc', name: '32mm PVC', diameter: 32, material: 'PVC', pressure: 10, tempRange: { min: 0, max: 60 } },
        { id: '50mm-pvc', name: '50mm PVC', diameter: 50, material: 'PVC', pressure: 10, tempRange: { min: 0, max: 60 } },
        { id: '25mm-cpvc', name: '25mm CPVC (온수용)', diameter: 25, material: 'CPVC', pressure: 16, tempRange: { min: 0, max: 93 } },
        { id: '32mm-cpvc', name: '32mm CPVC (온수용)', diameter: 32, material: 'CPVC', pressure: 16, tempRange: { min: 0, max: 93 } },
        { id: '20mm-pe', name: '20mm PE (폴리에틸렌)', diameter: 20, material: 'PE', pressure: 6, tempRange: { min: -40, max: 40 } },
        { id: '25mm-pe', name: '25mm PE (폴리에틸렌)', diameter: 25, material: 'PE', pressure: 6, tempRange: { min: -40, max: 40 } },
        { id: '15mm-copper', name: '15mm 동관', diameter: 15, material: 'Copper', pressure: 25, tempRange: { min: -50, max: 150 } },
        { id: '22mm-copper', name: '22mm 동관', diameter: 22, material: 'Copper', pressure: 25, tempRange: { min: -50, max: 150 } },
    ];

    const parts: PartType[] = [
        { id: 'elbow-90', name: '엘보 (90도)', icon: '↱', compatibleDiameters: [15, 20, 25, 32, 50], materials: ['PVC', 'CPVC', 'PE', 'Copper'], price: 2500 },
        { id: 'elbow-45', name: '엘보 (45도)', icon: '↗', compatibleDiameters: [15, 20, 25, 32], materials: ['PVC', 'CPVC', 'Copper'], price: 3000 },
        { id: 'tee', name: '티 (T자)', icon: '┬', compatibleDiameters: [20, 25, 32, 50], materials: ['PVC', 'CPVC', 'PE'], price: 3500 },
        { id: 'socket', name: '소켓', icon: '═', compatibleDiameters: [15, 20, 25, 32, 50], materials: ['PVC', 'CPVC', 'PE', 'Copper', 'Steel'], price: 1500 },
        { id: 'reducer', name: '레듀서', icon: '▷◁', compatibleDiameters: [25, 32, 50], materials: ['PVC', 'CPVC'], price: 4000 },
        { id: 'cap', name: '캡 (마감)', icon: '◯', compatibleDiameters: [15, 20, 25, 32, 50], materials: ['PVC', 'CPVC', 'PE', 'Copper'], price: 1000 },
        { id: 'union', name: '유니온', icon: '⊂⊃', compatibleDiameters: [15, 20, 25, 32], materials: ['PVC', 'Copper', 'Steel'], price: 8000 },
        { id: 'valve', name: '밸브', icon: '✕', compatibleDiameters: [15, 20, 25, 32], materials: ['PVC', 'CPVC', 'Copper', 'Steel'], price: 15000 },
    ];

    const checkCompatibility = () => {
        setIsChecking(true);

        setTimeout(() => {
            const pipe = pipes.find(p => p.id === selectedPipe);
            const part = parts.find(p => p.id === selectedPart);

            if (!pipe || !part) {
                setResult({ compatible: false, message: '선택한 항목을 찾을 수 없습니다.', details: [] });
                setIsChecking(false);
                return;
            }

            const diameterMatch = part.compatibleDiameters.includes(pipe.diameter);
            const materialMatch = part.materials.includes(pipe.material);

            const isCompatible = diameterMatch && materialMatch;
            const details: string[] = [];

            if (diameterMatch) details.push(`✅ 직경 ${pipe.diameter}mm 호환됨`);
            else details.push(`❌ 직경 ${pipe.diameter}mm 미호환 (지원: ${part.compatibleDiameters.join(', ')}mm)`);

            if (materialMatch) details.push(`✅ ${pipe.material} 재질 호환됨`);
            else details.push(`❌ ${pipe.material} 재질 미호환 (지원: ${part.materials.join(', ')})`);

            details.push(`📊 최대 압력: ${pipe.pressure} bar`);
            details.push(`🌡️ 사용 온도: ${pipe.tempRange.min}°C ~ ${pipe.tempRange.max}°C`);
            details.push(`💰 예상 가격: ₩${part.price.toLocaleString()}`);

            setResult({
                compatible: isCompatible,
                message: isCompatible ? '선택한 부품은 기존 배관과 호환됩니다!' : '호환되지 않습니다. 다른 부품을 선택하세요.',
                details
            });

            setSearchHistory([
                { pipe: pipe.name, part: part.name, compatible: isCompatible, date: new Date().toLocaleString('ko-KR') },
                ...searchHistory.slice(0, 9)
            ]);

            setIsChecking(false);
        }, 800);
    };

    const getRecommendedParts = () => {
        const pipe = pipes.find(p => p.id === selectedPipe);
        if (!pipe) return [];
        return parts.filter(part => part.compatibleDiameters.includes(pipe.diameter) && part.materials.includes(pipe.material));
    };

    return (
        <div className="space-y-4">
            {/* 호환성 체크 카드 */}
            <div className="bg-white rounded-xl border p-6 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">🔩 부품 호환성 체크</h3>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">기존 배관 규격</label>
                        <select
                            className="w-full px-4 py-3 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            value={selectedPipe}
                            onChange={e => { setSelectedPipe(e.target.value); setResult(null); }}
                        >
                            {pipes.map(pipe => (
                                <option key={pipe.id} value={pipe.id}>{pipe.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">교체 부품</label>
                        <select
                            className="w-full px-4 py-3 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            value={selectedPart}
                            onChange={e => { setSelectedPart(e.target.value); setResult(null); }}
                        >
                            {parts.map(part => (
                                <option key={part.id} value={part.id}>{part.icon} {part.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <button
                    onClick={checkCompatibility}
                    disabled={isChecking}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {isChecking ? <><span className="animate-spin">⏳</span> 확인 중...</> : '🔍 호환성 확인'}
                </button>

                {/* 결과 표시 */}
                {result && (
                    <div className={`p-4 rounded-lg border ${result.compatible ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                        <p className={`font-semibold text-lg mb-2 ${result.compatible ? 'text-green-800' : 'text-red-800'}`}>
                            {result.compatible ? '✅ 호환 가능' : '❌ 호환 불가'}
                        </p>
                        <p className={`text-sm mb-3 ${result.compatible ? 'text-green-600' : 'text-red-600'}`}>{result.message}</p>
                        <div className="space-y-1">
                            {result.details.map((detail, idx) => (
                                <p key={idx} className="text-sm text-slate-600">{detail}</p>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* 호환 부품 추천 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">✨ 선택한 배관에 호환되는 부품</h4>
                <div className="grid grid-cols-4 gap-2">
                    {getRecommendedParts().map(part => (
                        <button
                            key={part.id}
                            onClick={() => { setSelectedPart(part.id); }}
                            className={`p-3 rounded-lg text-center transition ${selectedPart === part.id ? 'bg-blue-100 ring-2 ring-blue-500' : 'bg-slate-50 hover:bg-slate-100'}`}
                        >
                            <span className="text-2xl block mb-1">{part.icon}</span>
                            <span className="text-xs">{part.name}</span>
                            <span className="text-xs text-blue-600 block">₩{part.price.toLocaleString()}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* 배관 스펙 정보 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">📋 선택 배관 상세 스펙</h4>
                {(() => {
                    const pipe = pipes.find(p => p.id === selectedPipe);
                    if (!pipe) return null;
                    return (
                        <div className="grid grid-cols-4 gap-3">
                            <div className="p-3 bg-slate-50 rounded-lg text-center">
                                <p className="text-xs text-slate-500">직경</p>
                                <p className="text-lg font-bold">{pipe.diameter}mm</p>
                            </div>
                            <div className="p-3 bg-slate-50 rounded-lg text-center">
                                <p className="text-xs text-slate-500">재질</p>
                                <p className="text-lg font-bold">{pipe.material}</p>
                            </div>
                            <div className="p-3 bg-slate-50 rounded-lg text-center">
                                <p className="text-xs text-slate-500">최대압력</p>
                                <p className="text-lg font-bold">{pipe.pressure} bar</p>
                            </div>
                            <div className="p-3 bg-slate-50 rounded-lg text-center">
                                <p className="text-xs text-slate-500">사용온도</p>
                                <p className="text-lg font-bold text-sm">{pipe.tempRange.min}~{pipe.tempRange.max}°C</p>
                            </div>
                        </div>
                    );
                })()}
            </div>

            {/* 검색 이력 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">🕐 최근 호환성 검색</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                    {searchHistory.map((h, idx) => (
                        <div key={idx} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-sm ${h.compatible ? 'bg-green-500' : 'bg-red-500'}`}>
                                    {h.compatible ? '✓' : '✕'}
                                </span>
                                <span className="text-sm">{h.pipe} → {h.part}</span>
                            </div>
                            <span className="text-xs text-slate-400">{h.date}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// WaterCalculatorFeature and EmergencyKitFeature are now imported from ./components

// E-Prescription Feature - 완전한 구현
interface Medication {
    id: string;
    name: string;
    genericName: string;
    dosage: string;
    unit: string;
    category: string;
}

interface PrescribedMed {
    medication: Medication;
    quantity: number;
    frequency: string;
    duration: number;
    instructions: string;
}

const _EPrescriptionFeature_INLINE = () => {
    const [patientName, setPatientName] = useState('');
    const [patientBirthDate, setPatientBirthDate] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [doctorName] = useState('홍길동 의사');
    const [licenseNo] = useState('의사면허 12345');
    const [selectedPharmacy, setSelectedPharmacy] = useState('');
    const [prescribedMeds, setPrescribedMeds] = useState<PrescribedMed[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showMedSearch, setShowMedSearch] = useState(false);

    const [history, setHistory] = useState<{ id: string; patient: string; date: string; meds: number; status: 'sent' | 'pending' | 'picked' }[]>([
        { id: 'RX-001', patient: '김환자', date: '2024-01-08', meds: 3, status: 'picked' },
        { id: 'RX-002', patient: '이환자', date: '2024-01-08', meds: 2, status: 'sent' },
        { id: 'RX-003', patient: '박환자', date: '2024-01-07', meds: 4, status: 'pending' },
    ]);

    const medications: Medication[] = [
        { id: '1', name: '타이레놀 정', genericName: '아세트아미노펜', dosage: '500mg', unit: '정', category: '해열진통제' },
        { id: '2', name: '아목시실린 캡슐', genericName: '아목시실린', dosage: '500mg', unit: '캡슐', category: '항생제' },
        { id: '3', name: '오메프라졸 캡슐', genericName: '오메프라졸', dosage: '20mg', unit: '캡슐', category: '위장약' },
        { id: '4', name: '로수바스타틴 정', genericName: '로수바스타틴', dosage: '10mg', unit: '정', category: '고지혈증' },
        { id: '5', name: '메트포르민 정', genericName: '메트포르민', dosage: '500mg', unit: '정', category: '당뇨약' },
        { id: '6', name: '암로디핀 정', genericName: '암로디핀', dosage: '5mg', unit: '정', category: '혈압약' },
        { id: '7', name: '클라리스로마이신 정', genericName: '클라리스로마이신', dosage: '250mg', unit: '정', category: '항생제' },
        { id: '8', name: '이부프로펜 정', genericName: '이부프로펜', dosage: '400mg', unit: '정', category: '해열진통제' },
    ];

    const [pharmacies, setPharmacies] = useState([
        { id: '1', name: '건강약국', address: '서울시 강남구 테헤란로 123', phone: '02-1234-5678' },
        { id: '2', name: '행복약국', address: '서울시 강남구 역삼동 456', phone: '02-2345-6789' },
        { id: '3', name: '미소약국', address: '서울시 서초구 서초동 789', phone: '02-3456-7890' },
    ]);
    const [showAddPharmacy, setShowAddPharmacy] = useState(false);
    const [newPharmacy, setNewPharmacy] = useState({ name: '', address: '', phone: '' });

    const addPharmacy = () => {
        if (!newPharmacy.name || !newPharmacy.address) {
            alert('약국명과 주소를 입력해주세요.');
            return;
        }
        const newId = Date.now().toString();
        setPharmacies([...pharmacies, { id: newId, ...newPharmacy }]);
        setSelectedPharmacy(newId);
        setNewPharmacy({ name: '', address: '', phone: '' });
        setShowAddPharmacy(false);
    };

    const frequencies = ['1일 1회', '1일 2회', '1일 3회', '식전', '식후', '취침 전', '필요시'];

    const filteredMeds = medications.filter(m =>
        m.name.includes(searchTerm) || m.genericName.includes(searchTerm) || m.category.includes(searchTerm)
    );

    const addMedication = (med: Medication) => {
        if (!prescribedMeds.find(p => p.medication.id === med.id)) {
            setPrescribedMeds([...prescribedMeds, {
                medication: med,
                quantity: 1,
                frequency: '1일 3회',
                duration: 7,
                instructions: '식후 30분'
            }]);
        }
        setShowMedSearch(false);
        setSearchTerm('');
    };

    const removeMedication = (medId: string) => {
        setPrescribedMeds(prescribedMeds.filter(p => p.medication.id !== medId));
    };

    const updateMed = (medId: string, field: keyof PrescribedMed, value: string | number) => {
        setPrescribedMeds(prescribedMeds.map(p =>
            p.medication.id === medId ? { ...p, [field]: value } : p
        ));
    };

    const sendPrescription = () => {
        if (!patientName || prescribedMeds.length === 0 || !selectedPharmacy) {
            alert('환자명, 처방 의약품, 약국을 모두 입력해주세요.');
            return;
        }
        const pharmacy = pharmacies.find(p => p.id === selectedPharmacy);
        const newId = `RX-${String(history.length + 1).padStart(3, '0')}`;
        setHistory([
            { id: newId, patient: patientName, date: new Date().toISOString().split('T')[0], meds: prescribedMeds.length, status: 'sent' },
            ...history
        ]);
        alert(`처방전 [${newId}]을 ${pharmacy?.name}에 전송했습니다!\n\n환자: ${patientName}\n의약품: ${prescribedMeds.length}종\n약국: ${pharmacy?.name} (${pharmacy?.phone})`);
        setPatientName('');
        setPatientBirthDate('');
        setDiagnosis('');
        setPrescribedMeds([]);
        setSelectedPharmacy('');
    };

    return (
        <div className="space-y-4">
            {/* 처방전 작성 */}
            <div className="bg-white rounded-xl border p-6 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">📝 전자처방전 발행</h3>

                {/* 환자 정보 */}
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">환자명 *</label>
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="환자명 입력" value={patientName} onChange={e => setPatientName(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">생년월일</label>
                        <input type="date" className="w-full px-4 py-2 border rounded-lg" value={patientBirthDate} onChange={e => setPatientBirthDate(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">진단명</label>
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="진단명 입력" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} />
                    </div>
                </div>

                {/* 처방의 정보 */}
                <div className="grid grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg">
                    <div className="text-sm"><span className="text-slate-500">처방의:</span> <span className="font-medium">{doctorName}</span></div>
                    <div className="text-sm"><span className="text-slate-500">면허번호:</span> <span className="font-medium">{licenseNo}</span></div>
                </div>

                {/* 의약품 검색 */}
                <div>
                    <label className="block text-sm font-medium mb-1">처방 의약품 *</label>
                    <div className="relative">
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="💊 의약품명 검색..."
                            value={searchTerm}
                            onChange={e => { setSearchTerm(e.target.value); setShowMedSearch(true); }}
                            onFocus={() => setShowMedSearch(true)} />
                        {showMedSearch && searchTerm && (
                            <div className="absolute top-full left-0 right-0 bg-white border rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto mt-1">
                                {filteredMeds.length > 0 ? filteredMeds.map(med => (
                                    <button key={med.id} onClick={() => addMedication(med)} className="w-full p-3 text-left hover:bg-blue-50 flex justify-between items-center">
                                        <div>
                                            <p className="font-medium">{med.name}</p>
                                            <p className="text-xs text-slate-500">{med.genericName} {med.dosage} | {med.category}</p>
                                        </div>
                                        <span className="text-blue-600 text-sm">+ 추가</span>
                                    </button>
                                )) : <p className="p-3 text-slate-500 text-sm">검색 결과 없음</p>}
                            </div>
                        )}
                    </div>
                </div>

                {/* 처방 목록 */}
                {prescribedMeds.length > 0 && (
                    <div className="border rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-100">
                                <tr>
                                    <th className="p-2 text-left">의약품명</th>
                                    <th className="p-2 text-center w-24">수량</th>
                                    <th className="p-2 text-center w-28">복용법</th>
                                    <th className="p-2 text-center w-20">일수</th>
                                    <th className="p-2 text-left">지시사항</th>
                                    <th className="p-2 w-10"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {prescribedMeds.map(p => (
                                    <tr key={p.medication.id} className="border-t">
                                        <td className="p-2">
                                            <p className="font-medium">{p.medication.name}</p>
                                            <p className="text-xs text-slate-500">{p.medication.dosage}</p>
                                        </td>
                                        <td className="p-2 text-center">
                                            <input type="number" className="w-16 px-2 py-1 border rounded text-center" min={1} value={p.quantity} onChange={e => updateMed(p.medication.id, 'quantity', Number(e.target.value))} />
                                        </td>
                                        <td className="p-2 text-center">
                                            <select className="w-24 px-2 py-1 border rounded" value={p.frequency} onChange={e => updateMed(p.medication.id, 'frequency', e.target.value)}>
                                                {frequencies.map(f => <option key={f} value={f}>{f}</option>)}
                                            </select>
                                        </td>
                                        <td className="p-2 text-center">
                                            <input type="number" className="w-14 px-2 py-1 border rounded text-center" min={1} value={p.duration} onChange={e => updateMed(p.medication.id, 'duration', Number(e.target.value))} />일
                                        </td>
                                        <td className="p-2">
                                            <input type="text" className="w-full px-2 py-1 border rounded text-sm" placeholder="지시사항" value={p.instructions} onChange={e => updateMed(p.medication.id, 'instructions', e.target.value)} />
                                        </td>
                                        <td className="p-2">
                                            <button onClick={() => removeMedication(p.medication.id)} className="text-red-500 hover:text-red-700">✕</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* 약국 선택 */}
                <div>
                    <label className="block text-sm font-medium mb-1">수령 약국 *</label>
                    <div className="flex gap-2">
                        <select className="flex-1 px-4 py-2 border rounded-lg" value={selectedPharmacy} onChange={e => setSelectedPharmacy(e.target.value)}>
                            <option value="">약국 선택...</option>
                            {pharmacies.map(p => <option key={p.id} value={p.id}>{p.name} - {p.address}</option>)}
                        </select>
                        <button onClick={() => setShowAddPharmacy(true)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm whitespace-nowrap">+ 약국 추가</button>
                    </div>
                </div>

                {/* 약국 추가 모달 */}
                {showAddPharmacy && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-xl p-6 w-[400px] space-y-4">
                            <div className="flex justify-between items-center">
                                <h4 className="font-semibold">🏥 새 약국 추가</h4>
                                <button onClick={() => setShowAddPharmacy(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">약국명 *</label>
                                <input type="text" className="w-full px-3 py-2 border rounded-lg" placeholder="예: 우리약국" value={newPharmacy.name} onChange={e => setNewPharmacy({ ...newPharmacy, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">주소 *</label>
                                <input type="text" className="w-full px-3 py-2 border rounded-lg" placeholder="예: 서울시 강남구 테헤란로 123" value={newPharmacy.address} onChange={e => setNewPharmacy({ ...newPharmacy, address: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">전화번호</label>
                                <input type="text" className="w-full px-3 py-2 border rounded-lg" placeholder="예: 02-1234-5678" value={newPharmacy.phone} onChange={e => setNewPharmacy({ ...newPharmacy, phone: e.target.value })} />
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setShowAddPharmacy(false)} className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg">취소</button>
                                <button onClick={addPharmacy} className="flex-1 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg">추가</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* 액션 버튼 */}
                <div className="flex gap-4">
                    <button onClick={() => alert(`처방전 미리보기\n\n환자: ${patientName}\n의약품: ${prescribedMeds.map(p => p.medication.name).join(', ')}\n처방의: ${doctorName}`)} className="flex-1 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700">🖨️ 미리보기/인쇄</button>
                    <button onClick={() => alert('처방전을 저장했습니다!')} className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">💾 저장</button>
                    <button onClick={sendPrescription} className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">📤 약국 전송</button>
                </div>
            </div>

            {/* 처방 이력 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">📋 최근 처방 이력</h4>
                <div className="space-y-2">
                    {history.map(h => (
                        <div key={h.id} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className="font-mono text-sm text-slate-500">{h.id}</span>
                                <span className="font-medium">{h.patient}</span>
                                <span className="text-sm text-slate-500">({h.meds}종)</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-1 rounded text-xs ${h.status === 'picked' ? 'bg-green-100 text-green-700' : h.status === 'sent' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {h.status === 'picked' ? '수령 완료' : h.status === 'sent' ? '전송 완료' : '대기 중'}
                                </span>
                                <span className="text-xs text-slate-400">{h.date}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// Insurance Link Feature - 완전한 구현
interface ServiceItem {
    id: string;
    name: string;
    code: string;
    price: number;
    coverageRate: number;
}

const _InsuranceLinkFeature_INLINE = () => {
    const [patientName, setPatientName] = useState('');
    const [insuranceNo, setInsuranceNo] = useState('');
    const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
    const [services, setServices] = useState<ServiceItem[]>([
        { id: '1', name: '초진 진찰료', code: 'AA100', price: 20000, coverageRate: 70 },
        { id: '2', name: '혈액 검사', code: 'D1000', price: 45000, coverageRate: 70 },
        { id: '3', name: 'X-ray 촬영', code: 'G2100', price: 35000, coverageRate: 70 },
    ]);
    const [newServiceName, setNewServiceName] = useState('');
    const [newServicePrice, setNewServicePrice] = useState(0);

    const [claims, setClaims] = useState<{ id: string; patient: string; date: string; total: number; status: 'approved' | 'pending' | 'rejected'; claimDate: string }[]>([
        { id: 'CLM-001', patient: '김환자', date: '2024-01-08', total: 150000, status: 'approved', claimDate: '2024-01-08' },
        { id: 'CLM-002', patient: '이환자', date: '2024-01-07', total: 85000, status: 'pending', claimDate: '2024-01-07' },
        { id: 'CLM-003', patient: '박환자', date: '2024-01-05', total: 220000, status: 'rejected', claimDate: '2024-01-05' },
    ]);

    const commonServices = [
        { name: '재진 진찰료', code: 'AA200', price: 15000, coverageRate: 70 },
        { name: '주사료', code: 'K1000', price: 8000, coverageRate: 70 },
        { name: '투약료', code: 'K2000', price: 5000, coverageRate: 70 },
        { name: 'CT 촬영', code: 'G3100', price: 150000, coverageRate: 70 },
        { name: 'MRI 촬영', code: 'G4100', price: 350000, coverageRate: 70 },
        { name: '초음파 검사', code: 'E1000', price: 50000, coverageRate: 70 },
    ];

    const totalAmount = services.reduce((sum, s) => sum + s.price, 0);
    const insuranceCover = services.reduce((sum, s) => sum + Math.round(s.price * s.coverageRate / 100), 0);
    const selfPay = totalAmount - insuranceCover;

    const addService = (service?: { name: string; code: string; price: number; coverageRate: number }) => {
        if (service) {
            setServices([...services, { ...service, id: Date.now().toString() }]);
        } else if (newServiceName && newServicePrice > 0) {
            setServices([...services, { id: Date.now().toString(), name: newServiceName, code: 'CUST', price: newServicePrice, coverageRate: 70 }]);
            setNewServiceName('');
            setNewServicePrice(0);
        }
    };

    const removeService = (id: string) => {
        setServices(services.filter(s => s.id !== id));
    };

    const submitClaim = () => {
        if (!patientName || services.length === 0) {
            alert('환자명과 진료 항목을 입력해주세요.');
            return;
        }
        const newClaim = {
            id: `CLM-${String(claims.length + 1).padStart(3, '0')}`,
            patient: patientName,
            date: visitDate,
            total: totalAmount,
            status: 'pending' as const,
            claimDate: new Date().toISOString().split('T')[0]
        };
        setClaims([newClaim, ...claims]);
        alert(`청구서 [${newClaim.id}] 전송 완료!\n\n환자: ${patientName}\n총액: ₩${totalAmount.toLocaleString()}\n본인부담금: ₩${selfPay.toLocaleString()}`);
        setPatientName('');
        setInsuranceNo('');
        setServices([]);
    };

    return (
        <div className="space-y-4">
            {/* 비용 요약 */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-sm text-slate-500">진료비 총액</p>
                    <p className="text-3xl font-bold text-slate-700">₩{totalAmount.toLocaleString()}</p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                    <p className="text-sm text-green-600">건강보험 부담</p>
                    <p className="text-3xl font-bold text-green-700">₩{insuranceCover.toLocaleString()}</p>
                    <p className="text-xs text-green-500 mt-1">{totalAmount > 0 ? Math.round(insuranceCover / totalAmount * 100) : 0}% 적용</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                    <p className="text-sm text-blue-600">본인부담금</p>
                    <p className="text-3xl font-bold text-blue-700">₩{selfPay.toLocaleString()}</p>
                </div>
            </div>

            {/* 청구서 작성 */}
            <div className="bg-white rounded-xl border p-6 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">🏦 보험 청구서 작성</h3>

                {/* 환자 정보 */}
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">환자명 *</label>
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="환자명" value={patientName} onChange={e => setPatientName(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">건강보험번호</label>
                        <input type="text" className="w-full px-4 py-2 border rounded-lg" placeholder="12345678" value={insuranceNo} onChange={e => setInsuranceNo(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">진료일</label>
                        <input type="date" className="w-full px-4 py-2 border rounded-lg" value={visitDate} onChange={e => setVisitDate(e.target.value)} />
                    </div>
                </div>

                {/* 자주 사용하는 항목 */}
                <div>
                    <label className="block text-sm font-medium mb-2">빠른 추가</label>
                    <div className="flex flex-wrap gap-2">
                        {commonServices.map((s, i) => (
                            <button key={i} onClick={() => addService(s)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm">
                                + {s.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 진료 항목 */}
                <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-100">
                            <tr>
                                <th className="p-2 text-left">항목명</th>
                                <th className="p-2 text-center w-24">코드</th>
                                <th className="p-2 text-right w-28">금액</th>
                                <th className="p-2 text-center w-20">보험</th>
                                <th className="p-2 text-right w-28">보험부담</th>
                                <th className="p-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {services.map(s => (
                                <tr key={s.id} className="border-t">
                                    <td className="p-2">{s.name}</td>
                                    <td className="p-2 text-center font-mono text-xs">{s.code}</td>
                                    <td className="p-2 text-right">₩{s.price.toLocaleString()}</td>
                                    <td className="p-2 text-center">{s.coverageRate}%</td>
                                    <td className="p-2 text-right text-green-600">₩{Math.round(s.price * s.coverageRate / 100).toLocaleString()}</td>
                                    <td className="p-2"><button onClick={() => removeService(s.id)} className="text-red-500 hover:text-red-700">✕</button></td>
                                </tr>
                            ))}
                            {services.length === 0 && (
                                <tr><td colSpan={6} className="p-4 text-center text-slate-400">진료 항목을 추가하세요</td></tr>
                            )}
                        </tbody>
                        <tfoot className="bg-slate-50 font-medium">
                            <tr className="border-t">
                                <td colSpan={2} className="p-2">합계</td>
                                <td className="p-2 text-right">₩{totalAmount.toLocaleString()}</td>
                                <td></td>
                                <td className="p-2 text-right text-green-600">₩{insuranceCover.toLocaleString()}</td>
                                <td></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* 커스텀 항목 추가 */}
                <div className="flex gap-2">
                    <input type="text" className="flex-1 px-3 py-2 border rounded-lg text-sm" placeholder="항목명" value={newServiceName} onChange={e => setNewServiceName(e.target.value)} />
                    <input type="number" className="w-32 px-3 py-2 border rounded-lg text-sm" placeholder="금액" value={newServicePrice || ''} onChange={e => setNewServicePrice(Number(e.target.value))} />
                    <button onClick={() => addService()} className="px-4 py-2 bg-slate-600 text-white rounded-lg text-sm hover:bg-slate-700">추가</button>
                </div>

                {/* 액션 버튼 */}
                <div className="flex gap-4">
                    <button onClick={() => {
                        generateReportPDF({
                            title: '보험 청구서',
                            sections: [
                                { heading: '환자 정보', content: `환자명: ${patientName}\n보험번호: ${insuranceNo}\n진료일: ${visitDate}` },
                                { heading: '진료 내역', content: services.map(s => `${s.name}: ₩${s.price.toLocaleString()}`).join('\n') },
                                { heading: '비용 요약', content: `총액: ₩${totalAmount.toLocaleString()}\n보험부담: ₩${insuranceCover.toLocaleString()}\n본인부담: ₩${selfPay.toLocaleString()}` }
                            ]
                        });
                    }} className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">📤 청구서 전송</button>
                    <button onClick={() => {
                        generateReceiptPDF({
                            totalAmount,
                            insuranceCover,
                            selfPay,
                            items: services.map(s => ({ name: s.name, price: s.price }))
                        });
                    }} className="flex-1 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700">🖨️ 영수증 출력</button>
                    <button onClick={submitClaim} className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">✅ 청구 제출</button>
                </div>
            </div>

            {/* 청구 이력 */}
            <div className="bg-white rounded-xl border p-4">
                <h4 className="font-semibold mb-3">📋 청구 이력</h4>
                <div className="space-y-2">
                    {claims.map(c => (
                        <div key={c.id} className="flex justify-between items-center py-2 px-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <span className="font-mono text-sm text-slate-500">{c.id}</span>
                                <span className="font-medium">{c.patient}</span>
                                <span className="text-sm text-slate-500">₩{c.total.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-1 rounded text-xs ${c.status === 'approved' ? 'bg-green-100 text-green-700' : c.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                    {c.status === 'approved' ? '승인' : c.status === 'pending' ? '심사 중' : '반려'}
                                </span>
                                <span className="text-xs text-slate-400">{c.claimDate}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// Lab Results Feature - 완전한 구현
interface LabTest {
    id: string;
    name: string;
    category: 'blood' | 'urine' | 'imaging' | 'other';
    date: string;
    status: 'complete' | 'pending' | 'processing';
    result?: 'normal' | 'abnormal' | 'critical';
    items?: { name: string; value: string; unit: string; range: string; status: 'normal' | 'high' | 'low' }[];
}

const _LabResultsFeature_INLINE = () => {
    const [selectedTest, setSelectedTest] = useState<LabTest | null>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [patientName] = useState('김환자');
    const [tests, setTests] = useState<LabTest[]>([
        {
            id: '1', name: '혈액 검사 (CBC)', category: 'blood', date: '2024-01-06', status: 'complete', result: 'normal',
            items: [
                { name: '백혈구 (WBC)', value: '7.2', unit: '×10³/μL', range: '4.0-10.0', status: 'normal' },
                { name: '적혈구 (RBC)', value: '4.8', unit: '×10⁶/μL', range: '4.0-5.5', status: 'normal' },
                { name: '혈색소 (Hgb)', value: '14.5', unit: 'g/dL', range: '12.0-16.0', status: 'normal' },
                { name: '헤마토크리트 (Hct)', value: '42', unit: '%', range: '36-46', status: 'normal' },
                { name: '혈소판 (PLT)', value: '250', unit: '×10³/μL', range: '150-400', status: 'normal' },
            ]
        },
        {
            id: '2', name: '혈액화학 검사', category: 'blood', date: '2024-01-06', status: 'complete', result: 'abnormal',
            items: [
                { name: '공복 혈당', value: '115', unit: 'mg/dL', range: '70-100', status: 'high' },
                { name: '총 콜레스테롤', value: '220', unit: 'mg/dL', range: '< 200', status: 'high' },
                { name: 'HDL 콜레스테롤', value: '55', unit: 'mg/dL', range: '> 40', status: 'normal' },
                { name: 'LDL 콜레스테롤', value: '140', unit: 'mg/dL', range: '< 130', status: 'high' },
                { name: '중성지방', value: '150', unit: 'mg/dL', range: '< 150', status: 'normal' },
                { name: 'AST (GOT)', value: '28', unit: 'U/L', range: '0-40', status: 'normal' },
                { name: 'ALT (GPT)', value: '32', unit: 'U/L', range: '0-40', status: 'normal' },
            ]
        },
        {
            id: '3', name: '소변 검사', category: 'urine', date: '2024-01-06', status: 'complete', result: 'normal',
            items: [
                { name: '요단백', value: '음성', unit: '', range: '음성', status: 'normal' },
                { name: '요당', value: '음성', unit: '', range: '음성', status: 'normal' },
                { name: '요잠혈', value: '음성', unit: '', range: '음성', status: 'normal' },
                { name: 'pH', value: '6.0', unit: '', range: '5.0-8.0', status: 'normal' },
            ]
        },
        { id: '4', name: 'X-ray (흉부)', category: 'imaging', date: '2024-01-08', status: 'pending' },
        { id: '5', name: 'CT 스캔', category: 'imaging', date: '2024-01-09', status: 'processing' },
    ]);

    const categories = { blood: '🩸 혈액', urine: '🧪 소변', imaging: '📷 영상', other: '📋 기타' };
    const statusColors = { complete: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700', processing: 'bg-blue-100 text-blue-700' };
    const statusLabels = { complete: '완료', pending: '대기 중', processing: '진행 중' };
    const resultColors = { normal: 'text-green-600', abnormal: 'text-orange-600', critical: 'text-red-600' };

    const viewDetail = (test: LabTest) => {
        setSelectedTest(test);
        setShowDetailModal(true);
    };

    const shareWithPatient = (test: LabTest) => {
        alert(`[${test.name}] 검사 결과를 ${patientName} 님에게 공유했습니다.\n\n카카오톡/SMS로 알림이 발송됩니다.`);
    };

    const refreshResults = () => {
        setTests(tests.map(t => t.status === 'pending' ? { ...t, status: 'processing' as const } : t));
        setTimeout(() => {
            setTests(prev => prev.map(t => t.id === '4' ? {
                ...t,
                status: 'complete' as const,
                result: 'normal' as const,
                items: [{ name: '흉부 X-ray', value: '정상', unit: '', range: '이상 소견 없음', status: 'normal' as const }]
            } : t));
        }, 1500);
        alert('검사 결과를 새로고침합니다...');
    };

    return (
        <div className="space-y-4">
            {/* 요약 */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border p-4 text-center">
                    <p className="text-3xl font-bold text-slate-700">{tests.length}</p>
                    <p className="text-sm text-slate-500">전체 검사</p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-green-700">{tests.filter(t => t.status === 'complete').length}</p>
                    <p className="text-sm text-green-600">완료</p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-yellow-700">{tests.filter(t => t.status === 'pending').length}</p>
                    <p className="text-sm text-yellow-600">대기 중</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-blue-700">{tests.filter(t => t.status === 'processing').length}</p>
                    <p className="text-sm text-blue-600">진행 중</p>
                </div>
            </div>

            {/* 검사 목록 */}
            <div className="bg-white rounded-xl border p-6 space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">🔬 검사 결과 연동</h3>
                    <span className="text-sm text-slate-500">환자: {patientName}</span>
                </div>

                <div className="space-y-3">
                    {tests.map(test => (
                        <div key={test.id} className="p-4 bg-slate-50 rounded-lg flex items-center justify-between hover:bg-slate-100 transition">
                            <div className="flex items-center gap-4">
                                <span className="text-2xl">{categories[test.category].split(' ')[0]}</span>
                                <div>
                                    <p className="font-medium">{test.name}</p>
                                    <p className="text-sm text-slate-500">{test.date}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {test.result && (
                                    <span className={`text-sm font-medium ${resultColors[test.result]}`}>
                                        {test.result === 'normal' ? '정상' : test.result === 'abnormal' ? '이상' : '위험'}
                                    </span>
                                )}
                                <span className={`px-3 py-1 rounded-full text-sm ${statusColors[test.status]}`}>
                                    {statusLabels[test.status]}
                                </span>
                                {test.status === 'complete' && (
                                    <>
                                        <button onClick={() => viewDetail(test)} className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded">보기</button>
                                        <button onClick={() => shareWithPatient(test)} className="px-3 py-1 text-sm text-green-600 hover:bg-green-50 rounded">공유</button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <button onClick={refreshResults} className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">🔄 결과 새로고침</button>
            </div>

            {/* 상세 결과 모달 */}
            {showDetailModal && selectedTest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-[600px] max-h-[80vh] overflow-y-auto space-y-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <h4 className="font-semibold text-lg">{selectedTest.name}</h4>
                                <p className="text-sm text-slate-500">검사일: {selectedTest.date} | 환자: {patientName}</p>
                            </div>
                            <button onClick={() => setShowDetailModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>

                        {selectedTest.items && (
                            <table className="w-full text-sm">
                                <thead className="bg-slate-100">
                                    <tr>
                                        <th className="p-2 text-left">검사 항목</th>
                                        <th className="p-2 text-center">결과</th>
                                        <th className="p-2 text-center">단위</th>
                                        <th className="p-2 text-center">참고치</th>
                                        <th className="p-2 text-center">상태</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedTest.items.map((item, i) => (
                                        <tr key={i} className="border-t">
                                            <td className="p-2">{item.name}</td>
                                            <td className={`p-2 text-center font-medium ${item.status === 'high' ? 'text-red-600' : item.status === 'low' ? 'text-blue-600' : ''}`}>
                                                {item.value}
                                                {item.status === 'high' && ' ↑'}
                                                {item.status === 'low' && ' ↓'}
                                            </td>
                                            <td className="p-2 text-center text-slate-500">{item.unit}</td>
                                            <td className="p-2 text-center text-slate-500">{item.range}</td>
                                            <td className="p-2 text-center">
                                                <span className={`px-2 py-0.5 rounded text-xs ${item.status === 'normal' ? 'bg-green-100 text-green-700' : item.status === 'high' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                                                    {item.status === 'normal' ? '정상' : item.status === 'high' ? '높음' : '낮음'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        <div className="flex gap-3">
                            <button onClick={() => { alert('PDF 다운로드'); setShowDetailModal(false); }} className="flex-1 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700">📄 PDF 다운로드</button>
                            <button onClick={() => { shareWithPatient(selectedTest); setShowDetailModal(false); }} className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">📤 환자에게 공유</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Feature Content Map
const FeatureContent: Record<string, React.FC> = {
    'patient-history': PatientHistoryFeature,
    'medication-alert': MedicationAlertFeature,
    'parts-inventory': PartsInventoryFeature,
    'quote-generator': QuoteGeneratorFeature,
    'family-notify': FamilyNotifyFeature,
    'vital-chart': VitalChartFeature,
    'warranty-tracker': WarrantyTrackerFeature,
    'model-database': ModelDatabaseFeature,
    'pet-gallery': PetGalleryFeature,
    'walk-gps': WalkGpsFeature,
    'owner-realtime': OwnerRealtimeFeature,
    'vet-connect': VetConnectFeature,
    'before-after': BeforeAfterFeature,
    'recurring-schedule': RecurringScheduleFeature,
    'supply-tracker': SupplyTrackerFeature,
    'quality-score': QualityScoreFeature,
    'pipe-diagram': PipeDiagramFeature,
    'parts-compat': PartsCompatFeature,
    'water-calculator': WaterCalculatorFeature,
    'emergency-kit': EmergencyKitFeature,
    'e-prescription': EPrescriptionFeature,
    'insurance-link': InsuranceLinkFeature,
    'telemedicine': TelemedicineFeature,
    'lab-results': LabResultsFeature,
};

export default function PackFeaturePage() {
    const { packId, featureId } = useParams<{ packId: string; featureId: string }>();
    const { activePacks } = useBrandStore();
    const pack = packId ? getPackById(packId) : undefined;
    const feature = pack?.additionalFeatures.find(f => f.id === featureId);
    const isActive = pack ? activePacks.includes(pack.id) : false;

    if (!pack || !feature) return <AdminLayout title="오류"><p>기능을 찾을 수 없습니다. <Link to="/admin/marketplace" className="text-blue-600">마켓플레이스</Link></p></AdminLayout>;
    if (!isActive) return <AdminLayout title={feature.name}><div className="text-center py-12 bg-white rounded-xl border"><div className="text-6xl mb-4">🔒</div><p className="mb-4">{pack.title} 활성화 필요</p><Link to="/admin/marketplace" className="px-6 py-3 bg-blue-600 text-white rounded-lg">마켓플레이스</Link></div></AdminLayout>;

    const FeatureComponent = FeatureContent[featureId || ''];
    return (
        <AdminLayout title={`${feature.icon} ${feature.name}`} subtitle={`${pack.icon} ${pack.title}`}>
            <p className="text-slate-600 mb-6">{feature.description}</p>
            {FeatureComponent ? <FeatureComponent /> : <div className="text-center py-12 bg-white rounded-xl border"><p>{feature.name} 기능</p></div>}
        </AdminLayout>
    );
}
