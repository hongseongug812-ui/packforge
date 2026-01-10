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
    // Worker Tools Features
    TodayScheduleFeature,
    TimesheetFeature,
    MySalaryFeature,
    LeaveRequestFeature,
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

// All feature components are now imported from ./components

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
    // Worker Tools Features
    'today-schedule': TodayScheduleFeature,
    'timesheet': TimesheetFeature,
    'my-salary': MySalaryFeature,
    'leave-request': LeaveRequestFeature,
};

export default function PackFeaturePage() {
    const { packId, featureId } = useParams<{ packId: string; featureId: string }>();
    const { activePacks } = useBrandStore();
    const pack = packId ? getPackById(packId) : undefined;
    const feature = pack?.additionalFeatures.find(f => f.id === featureId);
    const isActive = pack ? activePacks.includes(pack.id) : false;

    if (!pack || !feature) return <AdminLayout title="?ㅻ쪟"><p>湲곕뒫??李얠쓣 ???놁뒿?덈떎. <Link to="/admin/marketplace" className="text-blue-600">留덉폆?뚮젅?댁뒪</Link></p></AdminLayout>;
    if (!isActive) return <AdminLayout title={feature.name}><div className="text-center py-12 bg-white rounded-xl border"><div className="text-6xl mb-4">?뵏</div><p className="mb-4">{pack.title} ?쒖꽦???꾩슂</p><Link to="/admin/marketplace" className="px-6 py-3 bg-blue-600 text-white rounded-lg">留덉폆?뚮젅?댁뒪</Link></div></AdminLayout>;

    const FeatureComponent = FeatureContent[featureId || ''];
    return (
        <AdminLayout title={`${feature.icon} ${feature.name}`} subtitle={`${pack.icon} ${pack.title}`}>
            <p className="text-slate-600 mb-6">{feature.description}</p>
            {FeatureComponent ? <FeatureComponent /> : <div className="text-center py-12 bg-white rounded-xl border"><p>{feature.name} 湲곕뒫</p></div>}
        </AdminLayout>
    );
}
