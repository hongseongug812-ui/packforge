import { useState } from 'react';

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

const BREED_IMAGES: Record<string, string> = {
    '푸들': 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Full_attention_%288067543690%29.jpg/220px-Full_attention_%288067543690%29.jpg',
    '말티즈': 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Maltese_600.jpg/220px-Maltese_600.jpg',
    '골든 리트리버': 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Golden_Retriever_Dukedestiny01_dread.jpg/220px-Golden_Retriever_Dukedestiny01_dread.jpg',
    '기타': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/YellowLabradorLooking_new.jpg/220px-YellowLabradorLooking_new.jpg',
};

const BREED_LIST = Object.keys(BREED_IMAGES);

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-semibold mb-4">{title}</h3>
                {children}
            </div>
        </div>
    );
};

const getBreedImage = (breed: string): string => BREED_IMAGES[breed] || BREED_IMAGES['기타'];

const PetGalleryFeature = () => {
    const [pets, setPets] = useState<Pet[]>([
        { id: '1', name: '코코', breed: '푸들', age: '3살', weight: '5kg', ownerName: '김철수', ownerPhone: '010-1234-5678', photos: [], notes: '알러지 주의' },
        { id: '2', name: '뽀삐', breed: '말티즈', age: '5살', weight: '3kg', ownerName: '박영희', ownerPhone: '010-9876-5432', photos: [], notes: '조용한 성격' },
    ]);
    const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
    const [isAddPetModal, setIsAddPetModal] = useState(false);
    const [newPet, setNewPet] = useState({ name: '', breed: '', age: '', weight: '', ownerName: '', ownerPhone: '', ownerEmail: '', notes: '' });

    const handleAddPet = () => {
        if (!newPet.name || !newPet.ownerName) return;
        setPets([...pets, { id: Date.now().toString(), ...newPet, photos: [] }]);
        setIsAddPetModal(false);
        setNewPet({ name: '', breed: '', age: '', weight: '', ownerName: '', ownerPhone: '', ownerEmail: '', notes: '' });
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">🐕 반려견 갤러리</h3>
                <button onClick={() => setIsAddPetModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg">+ 반려견 등록</button>
            </div>
            <div className="grid grid-cols-3 gap-4">
                {pets.map(pet => (
                    <div key={pet.id} onClick={() => setSelectedPet(pet)} className="bg-white rounded-xl border p-4 cursor-pointer hover:shadow-md">
                        <img src={getBreedImage(pet.breed)} alt={pet.breed} className="w-full h-32 object-cover rounded-lg mb-3" />
                        <p className="font-semibold">{pet.name}</p>
                        <p className="text-sm text-slate-500">{pet.breed} • {pet.age}</p>
                        <p className="text-xs text-slate-400 mt-1">보호자: {pet.ownerName}</p>
                    </div>
                ))}
            </div>
            {selectedPet && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedPet(null)}>
                    <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold mb-4">{selectedPet.name}</h3>
                        <img src={getBreedImage(selectedPet.breed)} alt={selectedPet.breed} className="w-full h-48 object-cover rounded-lg mb-4" />
                        <div className="space-y-2 text-sm">
                            <p><strong>견종:</strong> {selectedPet.breed}</p>
                            <p><strong>나이:</strong> {selectedPet.age}</p>
                            <p><strong>몸무게:</strong> {selectedPet.weight}</p>
                            <p><strong>보호자:</strong> {selectedPet.ownerName} ({selectedPet.ownerPhone})</p>
                            <p><strong>특이사항:</strong> {selectedPet.notes}</p>
                        </div>
                        <button onClick={() => setSelectedPet(null)} className="w-full mt-4 py-2 bg-slate-200 rounded-lg">닫기</button>
                    </div>
                </div>
            )}
            <Modal isOpen={isAddPetModal} onClose={() => setIsAddPetModal(false)} title="반려견 등록">
                <div className="space-y-3">
                    <input type="text" placeholder="이름 *" className="w-full px-4 py-2 border rounded-lg" value={newPet.name} onChange={e => setNewPet({ ...newPet, name: e.target.value })} />
                    <select className="w-full px-4 py-2 border rounded-lg" value={newPet.breed} onChange={e => setNewPet({ ...newPet, breed: e.target.value })}>
                        <option value="">견종 선택</option>
                        {BREED_LIST.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                    <input type="text" placeholder="나이" className="w-full px-4 py-2 border rounded-lg" value={newPet.age} onChange={e => setNewPet({ ...newPet, age: e.target.value })} />
                    <input type="text" placeholder="보호자 이름 *" className="w-full px-4 py-2 border rounded-lg" value={newPet.ownerName} onChange={e => setNewPet({ ...newPet, ownerName: e.target.value })} />
                    <input type="tel" placeholder="보호자 연락처 *" className="w-full px-4 py-2 border rounded-lg" value={newPet.ownerPhone} onChange={e => setNewPet({ ...newPet, ownerPhone: e.target.value })} />
                    <div className="flex gap-2">
                        <button onClick={() => setIsAddPetModal(false)} className="flex-1 py-2 border rounded-lg">취소</button>
                        <button onClick={handleAddPet} className="flex-1 py-2 bg-blue-600 text-white rounded-lg">등록</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default PetGalleryFeature;
