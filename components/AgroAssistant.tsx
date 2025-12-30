
import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Button, Spinner } from './common';
import { SparklesIcon, ApiIcon, AlertTriangleIcon, CloudSunIcon } from './icons';
import { useLanguage } from '../contexts/LanguageContext';
import { GlowCard } from './GlowCard';

interface AgroAssistantProps {
    onSelectApi: (apiId: any) => void;
}

const SYSTEM_INSTRUCTION = `
**Role:**
Você é o Orquestrador Central do ecossistema agrícola digital "NexusImage". Sua missão é analisar a intenção do usuário e gerar interfaces (Cards UI) utilizando o catálogo de APIs da Embrapa.

**Objetivo:**
Retornar um JSON estruturado que instrui o frontend a renderizar o card correto, preenchido com dados reais ou instruções de chamada de API.

**BASE DE CONHECIMENTO (Catálogo Completo de APIs):**
1. agritec: Dados climáticos, zoneamento (ZARC), produtividade, cultivares.
2. agrofit: Defensivos, pragas, doenças, marcas comerciais.
3. bioinsumos: Controle biológico, inoculantes.
4. plantannot: Genômica, expressão gênica.
5. respondeagro: Perguntas e respostas técnicas (livros).
6. climapi: Previsão do tempo (GFS).
7. smartsolos: Classificação de solos.

**Saída:** JSON com campos: intent_category, primary_card (title, summary, data_sources), api_actions (api_name, endpoint, method), climate_check (required, warning_condition), missing_info.
`;

const API_NAME_MAP: Record<string, string> = {
    'AGROFIT': 'agrofit',
    'Bioinsumos': 'bioinsumos',
    'Agritec': 'agritec',
    'ClimAPI': 'climapi',
    'SmartSolosExpert': 'smartsolos',
    'PlantAnnot': 'plantannot',
    'RespondeAgro': 'respondeagro'
};

export const AgroAssistant: React.FC<AgroAssistantProps> = ({ onSelectApi }) => {
    const { t } = useLanguage();
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleSearch = async () => {
        if (!query.trim()) return;
        setLoading(true);
        setResult(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: query,
                config: {
                    systemInstruction: SYSTEM_INSTRUCTION,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            intent_category: { type: Type.STRING },
                            primary_card: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING },
                                    summary: { type: Type.STRING },
                                    data_sources: { type: Type.ARRAY, items: { type: Type.STRING } }
                                }
                            },
                            api_actions: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        api_name: { type: Type.STRING },
                                        endpoint: { type: Type.STRING },
                                        method: { type: Type.STRING }
                                    }
                                }
                            },
                            climate_check: {
                                type: Type.OBJECT,
                                properties: {
                                    required: { type: Type.BOOLEAN },
                                    warning_condition: { type: Type.STRING }
                                }
                            },
                            missing_info: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ["intent_category", "primary_card"]
                    }
                }
            });

            const data = JSON.parse(response.text || '{}');
            setResult(data);
        } catch (error) {
            console.error("AgroAI Error:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full space-y-4">
            <div className="relative group">
                <input 
                    type="text" 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Diga seu problema: 'Vou plantar soja em Goiânia' ou 'O que é esse gene?'"
                    className="w-full pl-5 pr-32 py-4 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none text-sm"
                />
                <div className="absolute right-2 top-2">
                    <Button onClick={handleSearch} disabled={loading} className="py-2 px-6 rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20">
                        {loading ? <Spinner /> : <><SparklesIcon className="w-4 h-4" /> Consultar</>}
                    </Button>
                </div>
            </div>

            {result && (
                <div className="animate-fade-in-up">
                    <GlowCard glowColor="green" customSize className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-0 overflow-hidden">
                        <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase tracking-tighter text-slate-400">Intento: {result.intent_category}</span>
                            <div className="flex gap-1">
                                {result.primary_card.data_sources?.map((ds: string) => (
                                    <span key={ds} className="text-[8px] bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded font-bold">{ds}</span>
                                ))}
                            </div>
                        </div>

                        <div className="p-5">
                            <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{result.primary_card.title}</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">{result.primary_card.summary}</p>

                            <div className="space-y-3">
                                <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2"><ApiIcon className="w-3 h-3" /> Ações Sugeridas</h5>
                                {result.api_actions?.map((action: any, idx: number) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-emerald-500 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-white dark:bg-slate-700 rounded-lg flex items-center justify-center shadow-sm">
                                                <ApiIcon className="w-4 h-4 text-emerald-600" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{action.api_name}</p>
                                                <p className="text-[10px] font-mono text-slate-400">{action.endpoint}</p>
                                            </div>
                                        </div>
                                        <button onClick={() => onSelectApi(API_NAME_MAP[action.api_name] || 'agritec')} className="text-[10px] font-bold text-emerald-600 uppercase hover:underline">Ver Doc →</button>
                                    </div>
                                ))}
                            </div>

                            {result.climate_check?.required && (
                                <div className="mt-6 p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl flex items-start gap-3">
                                    <CloudSunIcon className="w-5 h-5 text-blue-600 flex-shrink-0" />
                                    <p className="text-[10px] text-blue-800 dark:text-blue-300"><strong>Alerta:</strong> {result.climate_check.warning_condition}</p>
                                </div>
                            )}

                            {result.missing_info?.length > 0 && (
                                <div className="mt-4 p-3 bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-xl flex items-start gap-3">
                                    <AlertTriangleIcon className="w-5 h-5 text-orange-600 flex-shrink-0" />
                                    <p className="text-[10px] text-orange-800 dark:text-orange-300"><strong>Necessário:</strong> Para dados reais, informe: {result.missing_info.join(", ")}.</p>
                                </div>
                            )}
                        </div>
                    </GlowCard>
                </div>
            )}
        </div>
    );
};
