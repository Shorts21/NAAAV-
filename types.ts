
export type UserRole = 'user' | 'admin';

export interface User {
    id: string;
    username: string;
    role: UserRole;
    active: boolean;
    created_at: string;
}

export enum AnalysisStatus {
    PENDING = 'pending',
    SUCCESS = 'success',
    FAIL = 'fail',
}

export interface Detection {
    box: [number, number, number, number];
    label: string;
    confidence: number;
}

export interface Disease {
    id: string;
    nome: string;
    descricao: string;
}

export interface SystemLog {
    id: string;
    user_id?: string;
    username?: string;
    acao: string;
    detalhes: any;
    ip: string;
    created_at: string;
}

export interface Analysis {
    id: string;
    user_id: string;
    username?: string;
    request_id: string;
    latitude: number;
    longitude: number;
    location_precision: number;
    image_original_url: string;
    image_processed_url: string; 
    detections: Detection[];
    diagnostico_label: string;
    diagnostico_confidence: number;
    processing_time_ms: number;
    status: AnalysisStatus;
    created_at: string;
    temperature?: number;
    humidity?: number;
    ai_advice?: string;
    notes?: string;
    embrapa_data?: {
        agrofit?: any;
        climapi?: any;
        agritec?: any;
        zarc?: any;
        compliance?: any;
        rotation?: any;
        productivity?: any;
        history?: any;
    };
}

export interface OverviewStats {
    totalAnalyses: number;
    healthyPercentage: number;
    topDisease: string;
    avgProcessingTime: number;
    activeUsers24h: number;
}

export interface ChemicalTreatment {
    activeIngredient: string;
    commercialBrands: string[];
    dosage: string;
    applicationTiming: string;
    safetyPeriod: string;
}

export interface TreatmentPlan {
    diseaseName: string;
    severityLevel: 'low' | 'medium' | 'high' | 'critical';
    isControllable: boolean;
    immediateAction: string;
    chemical: ChemicalTreatment[];
    organic?: string;
    culturalControl: string[];
    weatherConditions: {
        idealTempMin: number;
        idealTempMax: number;
        idealHumidityMax: number;
        rainFreeHours: number;
    };
    prognosisDays: number | null;
}
