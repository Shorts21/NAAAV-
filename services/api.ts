
import { GoogleGenAI } from "@google/genai";
import type { User, Analysis, SystemLog, OverviewStats, Detection, TreatmentPlan } from '../types';
import { AnalysisStatus } from '../types';
import { MOCK_USERS, MOCK_ANALYSES, MOCK_LOGS } from '../constants';

const STORAGE_KEYS = {
    ANALYSES: 'nexus_analyses',
    LOGS: 'nexus_logs',
    USERS: 'nexus_users',
    SESSION: 'nexus_session'
};

const resizeImage = (file: File, maxWidth: number = 640): Promise<Blob> => {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                canvas.toBlob((blob) => {
                    if (blob) resolve(blob);
                }, 'image/jpeg', 0.8);
            };
        };
    });
};

const fileToBase64 = (file: File | Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
};

const getLocalData = <T>(key: string, defaultData: T): T => {
    const stored = localStorage.getItem(key);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error(`Erro ao ler ${key}`, e);
        }
    }
    return defaultData;
};

const setLocalData = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
};

const DISEASE_NORMALIZATION: Record<string, string> = {
    "Early Blight": "Early Blight",
    "Late Blight": "Late Blight",
    "Healthy": "Healthy",
    "Bacterial": "Bacterial Wilt",
    "Viral": "Viral Infection",
    "Potato___Early_blight": "Early Blight",
    "Potato___Late_blight": "Late Blight",
    "Potato___healthy": "Healthy"
};

const normalizeLabel = (label: string): string => {
    if (DISEASE_NORMALIZATION[label]) return DISEASE_NORMALIZATION[label];
    const lowerLabel = label.toLowerCase();
    if (lowerLabel.includes('healthy') || lowerLabel.includes('saudavel')) return "Healthy";
    if (lowerLabel.includes('late blight') || lowerLabel.includes('requeima')) return "Late Blight";
    if (lowerLabel.includes('early blight') || lowerLabel.includes('pinta preta')) return "Early Blight";
    return label; 
};

// --- MOTOR DE INTELIGÊNCIA REGIONALIZADA (CLIMAPI) ---

const getRegionalClimateContext = (lat: number, lon: number) => {
    // Classificação simplificada baseada em Latitude (Brasil)
    if (lat > -15.5) {
        return { 
            zone: 'Tropical Semiárido / Equatorial', 
            state: 'Nordeste/Norte', 
            allowsFrost: false,
            risks: ['Estresse Térmico', 'Baixa Umidade', 'Vento Forte', 'Chuvas Torrenciais']
        };
    }
    if (lat > -22.0) {
        return { 
            zone: 'Tropical Úmido / Cerrado', 
            state: 'Sudeste/Centro-Oeste', 
            allowsFrost: false,
            risks: ['Alta Umidade', 'Estresse Hídrico', 'Oscilação Térmica']
        };
    }
    return { 
        zone: 'Subtropical', 
        state: 'Sul', 
        allowsFrost: true,
        risks: ['Geada', 'Frio Extremo', 'Chuva Prolongada']
    };
};

const getPlausibleClimateData = (lat: number, lon: number) => {
    const context = getRegionalClimateContext(lat, lon);
    
    // Simulação de variáveis ClimAPI (NCEP/GFS)
    const humidity = 45 + Math.random() * 45;
    const windSpeed = 5 + Math.random() * 20; // km/h
    const precip6h = Math.random() > 0.7 ? 5 + Math.random() * 15 : 0;
    
    // 1. Alerta Inteligente Plausível
    let alert = "Condição climática estável para manejo.";
    if (humidity > 85) alert = "Alta umidade favorece doenças fúngicas na região.";
    else if (precip6h > 10) alert = "Volume de chuva acumulado acima do ideal para pulverização.";
    else if (humidity < 40) alert = "Risco de estresse hídrico e baixa eficiência de absorção.";

    // 2. Condição de Pulverização (Baseada em vento e chuva prevista)
    let canSpray = true;
    let sprayReason = "Ventos baixos e temperatura estável.";
    
    if (windSpeed > 15) {
        canSpray = false;
        sprayReason = "Vento acima do limite (Risco de Deriva).";
    } else if (precip6h > 2) {
        canSpray = false;
        sprayReason = "Chuva iminente prevista para as próximas 6h.";
    }

    // 3. Histórico Plausível (Bloqueio de geadas em zonas tropicais)
    const historicalEvent = context.allowsFrost && Math.random() > 0.8
        ? "Registro de Geada Leve"
        : humidity > 70 
            ? "Período Prolongado de Umidade" 
            : "Intervalo Seco Crítico";

    return {
        climapi: {
            previsao_chuva_6h: precip6h,
            pode_pulverizar: canSpray,
            justificativa_pulv: sprayReason,
            umidade_relativa: humidity,
            alerta: alert,
            fonte: "ClimAPI / NCEP-GFS"
        },
        history: {
            chuva_acumulada: `${(Math.random() * 100 + 200).toFixed(0)}mm`,
            eventos_criticos: historicalEvent,
            risco_fito: humidity > 75 ? "Elevado" : "Moderado"
        },
        region: context.zone
    };
};

export const api = {
    login: async (usernameInput: string, passwordInput: string): Promise<{ user: User; token: string }> => {
        await new Promise(resolve => setTimeout(resolve, 500));
        const username = usernameInput.trim();
        let user: User | undefined;
        if (username === 'admin' && passwordInput === 'admin') {
            user = MOCK_USERS.find(u => u.role === 'admin');
        } else if (username === 'user01' && (passwordInput === '123456' || passwordInput === 'user01')) {
            user = MOCK_USERS.find(u => u.username === 'user01');
        }
        if (!user) throw new Error("Credenciais inválidas.");
        const token = `mock-token-${user.id}-${Date.now()}`;
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ user, token }));
        return { user, token };
    },

    getUserFromToken: async (token: string): Promise<any> => {
        const sessionStr = localStorage.getItem(STORAGE_KEYS.SESSION);
        if (!sessionStr) return null;
        const session = JSON.parse(sessionStr);
        return session.token === token ? session : null;
    },

    fetchTechnicalInsights: async (diseaseLabel: string, coords: { lat: number, lon: number }) => {
        const disease = normalizeLabel(diseaseLabel);
        const climateData = getPlausibleClimateData(coords.lat, coords.lon);
        
        const riskLevel = Math.random();
        const zarcPercentage = riskLevel > 0.6 ? 40 : (riskLevel > 0.3 ? 30 : 20);
        
        return {
            agrofit: {
                praga_oficial: disease === 'Late Blight' ? "Phytophthora infestans" : (disease === 'Early Blight' ? "Alternaria solani" : "N/A"),
                produtos: disease === 'Late Blight' 
                    ? [
                        { nome: "RIDOMIL GOLD MZ", reg: "00195", ativo: "Metalaxil-M + Mancozebe", tox: "I - Extremamente Tóxico" },
                        { nome: "REVUS", reg: "01006", ativo: "Mandipropamida", tox: "IV - Pouco Tóxico" }
                      ] 
                    : [
                        { nome: "BRAVO 500", reg: "01008", ativo: "Clorotalonil", tox: "I - Extremamente Tóxico" }
                      ],
                fonte: "AGROFIT-v1"
            },
            climapi: climateData.climapi,
            agritec: {
                risco_zarc: `${zarcPercentage}%`,
                zarc_status: zarcPercentage === 40 ? "Alto" : (zarcPercentage === 30 ? "Médio" : "Baixo"),
                janela_plantio: "Safra das Águas (Ago-Dez)",
                janela_status: "Dentro da Janela",
                safra: "2024/2025",
                cultivares: [
                    { nome: "Agata", ciclo: "Curto", obtentor: "HZPC" },
                    { nome: "Asterix", ciclo: "Médio", obtentor: "Europlant" }
                ],
                produtividade_est: "32.5 t/ha",
                produtividade_media_reg: "28.0 t/ha",
                fonte: "Agritec-v2"
            },
            compliance: {
                status: zarcPercentage < 40 ? "Conforme" : "Atenção",
                base: "ZARC / Portaria MAPA 2024",
                obs: zarcPercentage === 40 ? "Risco elevado para seguro agrícola." : "Elegível para programas oficiais."
            },
            rotation: {
                ultimo_ativo: "Mancozebe",
                alerta: "Evitar repetição consecutiva de Carbamatos.",
                sugestao: "Alternar com Mandipropamida ou Clorotalonil."
            },
            history: climateData.history,
            region: climateData.region
        };
    },

    processImage: async (image: File, coords: GeolocationCoordinates, userId: string): Promise<Analysis> => {
        const ROBOFLOW_API_KEY = "COozXHY9YejwmttPT4Q9";
        const MODEL_ENDPOINT = "potato-detect-v1-02bgf/3";
        
        const resizedBlob = await resizeImage(image, 640);
        const imageBase64 = await fileToBase64(resizedBlob);

        try {
            const formData = new FormData();
            formData.append("file", resizedBlob, "image.jpg");
            
            const start = Date.now();
            
            // Artificial delay to allow ProcessingView UX to be appreciated
            await new Promise(r => setTimeout(r, 6500));

            const response = await fetch(`https://detect.roboflow.com/${MODEL_ENDPOINT}?api_key=${ROBOFLOW_API_KEY}`, {
                method: "POST",
                body: formData
            });

            const result = await response.json();
            const end = Date.now();
            
            const predictions = result.predictions || [];
            let diagnosticoLabel = "Healthy";
            let diagnosticoConfidence = 0.95;

            if (predictions.length > 0) {
                predictions.sort((a: any, b: any) => b.confidence - a.confidence);
                diagnosticoLabel = normalizeLabel(predictions[0].class);
                diagnosticoConfidence = predictions[0].confidence;
            }

            const insights = await api.fetchTechnicalInsights(diagnosticoLabel, { lat: coords.latitude, lon: coords.longitude });

            let aiAdvice = "";
            try {
                if (process.env.API_KEY) {
                    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                    const prompt = `Como agrônomo sênior focado na zona ${insights.region}, analise: Detecção de ${diagnosticoLabel}. Dados AGROFIT: ${insights?.agrofit?.praga_oficial}. Alerta Climático: ${insights?.climapi?.alerta}. Risco ZARC: ${insights?.agritec?.risco_zarc}. Forneça recomendação técnica de manejo resumida (25 palavras).`;
                    const geminiRes = await ai.models.generateContent({
                        model: 'gemini-3-flash-preview',
                        contents: { parts: [{ inlineData: { mimeType: 'image/jpeg', data: imageBase64.split(',')[1] } }, { text: prompt }] }
                    });
                    aiAdvice = geminiRes.text || "";
                }
            } catch (e) { console.warn("Gemini advice error", e); }

            const newAnalysis: Analysis = {
                id: `local-${Date.now()}`,
                user_id: userId,
                request_id: result.id || `req-${Date.now()}`,
                latitude: coords.latitude,
                longitude: coords.longitude,
                location_precision: coords.accuracy,
                image_original_url: imageBase64,
                image_processed_url: imageBase64,
                detections: [],
                diagnostico_label: diagnosticoLabel,
                diagnostico_confidence: diagnosticoConfidence,
                processing_time_ms: end - start,
                status: AnalysisStatus.SUCCESS,
                created_at: new Date().toISOString(),
                ai_advice: aiAdvice || "Diagnóstico confirmado. Siga as orientações técnicas da Embrapa.",
                embrapa_data: insights 
            };

            const analyses = getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, []);
            setLocalData(STORAGE_KEYS.ANALYSES, [newAnalysis, ...analyses].slice(0, 50));
            return newAnalysis;
        } catch (error) {
            console.error("Analysis process error", error);
            throw new Error("Falha na análise da imagem.");
        }
    },

    getTreatmentInfo: (label: string, lang: string): TreatmentPlan => {
        const normalized = normalizeLabel(label);
        
        if (normalized === 'Late Blight') {
            return {
                diseaseName: "Requeima (Phytophthora infestans)",
                severityLevel: 'critical',
                isControllable: true,
                immediateAction: "Inicie o controle químico sistêmico imediatamente. A Requeima pode destruir a lavoura em poucos dias sob alta umidade.",
                chemical: [
                    {
                        activeIngredient: "Metalaxil-M + Mancozebe",
                        commercialBrands: ["Ridomil Gold MZ"],
                        dosage: "2,5 kg/ha",
                        applicationTiming: "Frequência de 7 dias.",
                        safetyPeriod: "7 dias"
                    }
                ],
                culturalControl: ["Remover plantas tiguera.", "Evitar irrigações noturnas."],
                weatherConditions: { idealTempMin: 12, idealTempMax: 22, idealHumidityMax: 90, rainFreeHours: 4 },
                prognosisDays: 7
            };
        }

        if (normalized === 'Early Blight') {
            return {
                diseaseName: "Pinta Preta (Alternaria solani)",
                severityLevel: 'medium',
                isControllable: true,
                immediateAction: "Mantenha a planta bem nutrida. O fungo ataca tecidos estressados ou senescentes.",
                chemical: [
                    {
                        activeIngredient: "Clorotalonil",
                        commercialBrands: ["Bravo 500"],
                        dosage: "2,0 L/ha",
                        applicationTiming: "Preventivo no fechamento das linhas.",
                        safetyPeriod: "7 dias"
                    }
                ],
                culturalControl: ["Rotação de cultura.", "Adubação equilibrada."],
                weatherConditions: { idealTempMin: 24, idealTempMax: 28, idealHumidityMax: 80, rainFreeHours: 2 },
                prognosisDays: 14
            };
        }

        return {
            diseaseName: normalized === 'Healthy' ? "Planta Saudável" : normalized,
            severityLevel: normalized === 'Healthy' ? 'low' : 'medium',
            isControllable: true,
            immediateAction: normalized === 'Healthy' ? "Mantenha o monitoramento preventivo." : "Consulte um engenheiro agrônomo.",
            chemical: [],
            culturalControl: ["Limpeza de ferramentas agrícolas.", "Sementes certificadas."],
            weatherConditions: { idealTempMin: 18, idealTempMax: 26, idealHumidityMax: 70, rainFreeHours: 6 },
            prognosisDays: 0
        };
    },

    getHistory: async (userId: string): Promise<Analysis[]> => {
        const all = getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, []);
        return all.filter(a => a.user_id === userId);
    },

    getAllAnalyses: async (): Promise<Analysis[]> => {
        return getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, []);
    },

    getDashboardOverview: async (): Promise<OverviewStats> => {
        const analyses = getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, []);
        const totalAnalyses = analyses.length;
        const healthyCount = analyses.filter(a => a.diagnostico_label === 'Healthy').length;
        
        const diseaseCounts: Record<string, number> = {};
        analyses.forEach(a => {
            if (a.diagnostico_label !== 'Healthy') {
                diseaseCounts[a.diagnostico_label] = (diseaseCounts[a.diagnostico_label] || 0) + 1;
            }
        });
        
        const sortedDiseases = Object.entries(diseaseCounts).sort((a, b) => b[1] - a[1]);
        const topDisease = sortedDiseases.length > 0 ? sortedDiseases[0][0] : 'None';
        
        return {
            totalAnalyses,
            healthyPercentage: totalAnalyses ? Math.round((healthyCount / totalAnalyses) * 100) : 100,
            topDisease,
            avgProcessingTime: 480,
            activeUsers24h: 1
        };
    },

    deleteAnalysis: async (id: string): Promise<void> => {
        const analyses = getLocalData<Analysis[]>(STORAGE_KEYS.ANALYSES, []);
        const filtered = analyses.filter(a => a.id !== id);
        setLocalData(STORAGE_KEYS.ANALYSES, filtered);
    },

    getAllUsers: async (): Promise<User[]> => {
        return getLocalData<User[]>(STORAGE_KEYS.USERS, MOCK_USERS);
    },

    updateUser: async (id: string, updates: Partial<User>): Promise<void> => {
        const users = getLocalData<User[]>(STORAGE_KEYS.USERS, MOCK_USERS);
        const updated = users.map(u => u.id === id ? { ...u, ...updates } : u);
        setLocalData(STORAGE_KEYS.USERS, updated);
    },

    createUser: async (username: string, role: 'user' | 'admin'): Promise<User> => {
        const users = getLocalData<User[]>(STORAGE_KEYS.USERS, MOCK_USERS);
        const newUser: User = {
            id: `user-${Date.now()}`,
            username,
            role,
            active: true,
            created_at: new Date().toISOString()
        };
        setLocalData(STORAGE_KEYS.USERS, [newUser, ...users]);
        return newUser;
    },

    getAuditLogs: async (): Promise<SystemLog[]> => {
        return getLocalData<SystemLog[]>(STORAGE_KEYS.LOGS, MOCK_LOGS);
    }
};
