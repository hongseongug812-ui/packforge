import { useParams, Link } from 'react-router-dom';
import AdminLayout from '../../../components/layout/AdminLayout';
import { getPackById } from '../../../data/packDefinitions';
import { useBrandStore } from '../../../store/useBrandStore';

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

    if (!pack || !feature) {
        return (
            <AdminLayout title="오류">
                <p>기능을 찾을 수 없습니다. <Link to="/admin/marketplace" className="text-blue-600">마켓플레이스</Link></p>
            </AdminLayout>
        );
    }

    if (!isActive) {
        return (
            <AdminLayout title={feature.name}>
                <div className="text-center py-12 bg-white rounded-xl border">
                    <div className="text-6xl mb-4">🔒</div>
                    <p className="mb-4">{pack.title} 활성화가 필요합니다</p>
                    <Link to="/admin/marketplace" className="px-6 py-3 bg-blue-600 text-white rounded-lg">
                        마켓플레이스
                    </Link>
                </div>
            </AdminLayout>
        );
    }

    const FeatureComponent = FeatureContent[featureId || ''];
    return (
        <AdminLayout title={`${feature.icon} ${feature.name}`} subtitle={`${pack.icon} ${pack.title}`}>
            <p className="text-slate-600 mb-6">{feature.description}</p>
            {FeatureComponent ? (
                <FeatureComponent />
            ) : (
                <div className="text-center py-12 bg-white rounded-xl border">
                    <p>{feature.name} 기능</p>
                </div>
            )}
        </AdminLayout>
    );
}
