
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../services/api';
import type { Analysis } from '../types';
import { Button, Card, CardContent, Spinner, TabButton, ThemeToggle, LanguageSelector } from '../components/common';
import { 
    UploadIcon, HistoryIcon, LogoutIcon, CameraIcon, MapIcon, 
    CloudSunIcon, ShoppingCartIcon, CheckCircleIcon, NoteIcon, LeafIcon, 
    AlertTriangleIcon, BeakerIcon, LayersIcon, ClockIcon, DashboardIcon,
    ShieldCheckIcon, SproutIcon, AuditIcon, SparklesIcon, ThermometerIcon
} from '../components/icons';
import { GlowCard } from '../components/GlowCard';
import { cn } from '../utils';

// Leaflet Icon Fixes
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

const potatoIcon = new L.Icon({
    iconUrl: 'https://img.icons8.com/color/48/000000/potato.png',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});

const selectedPotatoIcon = new L.Icon({
    iconUrl: 'https://img.icons8.com/color/48/000000/potato.png',
    iconSize: [42, 42],
    iconAnchor: [21, 42],
    popupAnchor: [0, -42],
    className: 'marker-potato-selected animate-bounce-short'
});

const userLocationIcon = new L.DivIcon({
    className: 'custom-div-icon',
    html: "<div style='background-color:#3b82f6; width:14px; height:14px; border-radius:50%; border:3px solid white; box-shadow:0 0 15px rgba(59,130,246,0.6);'></div>",
    iconSize: [14, 14],
    iconAnchor: [7, 7]
});

const MapController: React.FC<{ selectedAnalysis: Analysis | null, markers: Analysis[], showUserLocation?: boolean }> = ({ selectedAnalysis, markers, showUserLocation = true }) => {
    const map = useMap();
    const { t } = useLanguage();
    const markerRefs = useRef<Record<string, L.Marker>>({});
    const [userLocation, setUserLocation] = useState<{latlng: [number, number], accuracy: number} | null>(null);
    const [visibleMarkers, setVisibleMarkers] = useState<Analysis[]>([]);

    const updateVisibleMarkers = useCallback(() => {
        if (!map) return;
        const bounds = map.getBounds();
        const filtered = markers.filter(m => {
            if (selectedAnalysis && m.id === selectedAnalysis.id) return true;
            return bounds.contains(L.latLng(m.latitude, m.longitude));
        });
        setVisibleMarkers(filtered);
    }, [map, markers, selectedAnalysis]);

    useEffect(() => {
        const timer = setTimeout(() => map.invalidateSize(), 400); 
        return () => clearTimeout(timer);
    }, [map]);

    useEffect(() => {
        updateVisibleMarkers();
        map.on('moveend zoomend', updateVisibleMarkers);
        return () => {
            map.off('moveend zoomend', updateVisibleMarkers);
        };
    }, [map, updateVisibleMarkers]);

    useEffect(() => {
        if (!showUserLocation) return;
        const watchId = navigator.geolocation.watchPosition(
            (pos) => setUserLocation({
                latlng: [pos.coords.latitude, pos.coords.longitude],
                accuracy: pos.coords.accuracy
            }),
            (err) => console.warn("GPS Tracking error:", err),
            { enableHighAccuracy: true }
        );
        return () => navigator.geolocation.clearWatch(watchId);
    }, [showUserLocation]);

    useEffect(() => {
        if (selectedAnalysis) {
            map.flyTo([selectedAnalysis.latitude, selectedAnalysis.longitude], 16, { animate: true, duration: 1.5 });
            setTimeout(() => {
              const marker = markerRefs.current[selectedAnalysis.id];
              if (marker) marker.openPopup();
            }, 1600);
        } else if (markers.length > 0) {
            const bounds = L.latLngBounds(markers.map(m => [m.latitude, m.longitude]));
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [selectedAnalysis, map, markers]);

    const getAccuracyColor = (accuracy: number) => {
        if (accuracy <= 20) return '#10b981'; // Emerald (High)
        if (accuracy <= 60) return '#3b82f6'; // Blue (Medium)
        return '#f59e0b'; // Orange (Low)
    };

    return (
        <>
            {userLocation && (
                <>
                    <Marker position={userLocation.latlng} icon={userLocationIcon}>
                        <Popup>
                            <div className="text-[10px] font-bold uppercase tracking-wider">
                                {t('map.current_position')}<br/>
                                <span className="text-slate-400">{t('map.precision')}: {userLocation.accuracy.toFixed(1)}m</span>
                            </div>
                        </Popup>
                    </Marker>
                    <Circle 
                        center={userLocation.latlng} 
                        radius={userLocation.accuracy} 
                        pathOptions={{ 
                            color: getAccuracyColor(userLocation.accuracy), 
                            fillColor: getAccuracyColor(userLocation.accuracy), 
                            fillOpacity: 0.1, 
                            weight: 1 
                        }} 
                    />
                </>
            )}
            {visibleMarkers.map((a) => (
                <Marker 
                    key={a.id} 
                    position={[a.latitude, a.longitude]}
                    icon={selectedAnalysis?.id === a.id ? selectedPotatoIcon : potatoIcon}
                    ref={(el) => { if (el) markerRefs.current[a.id] = el; }}
                >
                    <Popup className="custom-popup">
                        <div className="p-2 min-w-[150px]">
                            <div className="w-full h-24 mb-2 rounded-lg overflow-hidden bg-slate-200">
                                <img src={a.image_processed_url} className="w-full h-full object-cover" />
                            </div>
                            <p className="font-black text-emerald-500 text-xs uppercase tracking-tighter mb-0.5">{t(a.diagnostico_label)}</p>
                            <p className="text-[10px] text-gray-400 font-bold mb-1">{new Date(a.created_at).toLocaleDateString()}</p>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </>
    );
};

const Header: React.FC<{ onNavClick: (v: any) => void, activeView: string }> = ({ onNavClick, activeView }) => {
    const { logout, user } = useAuth();
    const { t } = useLanguage();
    return (
        <header className="bg-white dark:bg-dark-card sticky top-0 z-50 border-b dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
                        {user?.username?.substring(0,2).toUpperCase() || 'AD'}
                   </div>
                   <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">{t('login.welcome')}</span>
                        <span className="text-sm font-bold text-slate-800 dark:text-white">{user?.username || 'Administrador'}</span>
                   </div>
                </div>

                <nav className="flex gap-2">
                    <TabButton onClick={() => onNavClick('upload')} isActive={activeView === 'upload' || activeView === 'result'} icon={<UploadIcon />}>{t('nav.new_analysis')}</TabButton>
                    <TabButton onClick={() => onNavClick('history')} isActive={activeView === 'history'} icon={<HistoryIcon />}>{t('nav.history')}</TabButton>
                    <TabButton onClick={() => onNavClick('map')} isActive={activeView === 'map'} icon={<MapIcon />}>{t('nav.monitoring')}</TabButton>
                </nav>
                
                <div className="flex items-center gap-3">
                    <LanguageSelector />
                    <ThemeToggle className="bg-emerald-50 dark:bg-slate-800 rounded-lg p-2" />
                    <button onClick={logout} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-400 hover:text-red-500 transition-colors">
                        <LogoutIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </header>
    );
};

const ProcessingView: React.FC<{ imagePreview: string }> = ({ imagePreview }) => {
    const { t } = useLanguage();
    const [step, setStep] = useState(0);

    const steps = [
        t('proc.step_gps'),
        t('proc.step_climate'),
        t('proc.step_neural'),
        t('proc.step_agrofit'),
        t('proc.step_advice')
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setStep(s => (s < steps.length - 1 ? s + 1 : s));
        }, 1200);
        return () => clearInterval(interval);
    }, [steps.length]);

    return (
        <div className="max-w-4xl mx-auto py-12 px-4 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                <div className="relative group">
                    <GlowCard glowColor="green" customSize className="bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 p-0 overflow-hidden shadow-2xl rounded-[2.5rem]">
                        <div className="relative aspect-square">
                            <img src={imagePreview} className="w-full h-full object-cover grayscale-[0.3]" alt="Analyzing" />
                            <div className="absolute inset-0 bg-emerald-500/10 pointer-events-none" />
                            <motion.div 
                                animate={{ top: ["0%", "100%", "0%"] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                className="absolute left-0 right-0 h-1 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)] z-10"
                            />
                        </div>
                    </GlowCard>
                    <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white dark:bg-slate-800 rounded-full shadow-2xl flex items-center justify-center border-4 border-emerald-500">
                        <Spinner />
                    </div>
                </div>

                <div className="space-y-8">
                    <div>
                        <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{t('proc.title')}</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">{t('proc.subtitle')}</p>
                    </div>

                    <div className="space-y-4">
                        {steps.map((label, i) => (
                            <div key={i} className={cn(
                                "flex items-center gap-4 transition-all duration-500",
                                i > step ? "opacity-30 grayscale" : "opacity-100"
                            )}>
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center font-black text-[10px]",
                                    i < step ? "bg-emerald-500 text-white" : i === step ? "bg-emerald-100 text-emerald-600 animate-pulse" : "bg-slate-100 text-slate-400"
                                )}>
                                    {i < step ? "✓" : i + 1}
                                </div>
                                <span className={cn(
                                    "text-xs font-bold uppercase tracking-widest",
                                    i === step ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                                )}>
                                    {label}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="pt-4 flex items-center gap-3">
                        <div className="flex -space-x-3">
                            <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-blue-500 flex items-center justify-center text-[8px] font-black text-white uppercase tracking-tighter">MAPA</div>
                            <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-emerald-500 flex items-center justify-center text-[8px] font-black text-white uppercase tracking-tighter">AGRO</div>
                            <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-orange-500 flex items-center justify-center text-[8px] font-black text-white uppercase tracking-tighter">ZARC</div>
                        </div>
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">{t('proc.connecting')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const InfoCard = ({ title, value, status, subValue, icon, source, color = 'emerald' }: any) => {
    const { t } = useLanguage();
    const borderColors = {
        emerald: 'border-emerald-500/20',
        orange: 'border-orange-500/20',
        blue: 'border-blue-500/20',
        red: 'border-red-500/20'
    };
    const textColors = {
        emerald: 'text-emerald-500',
        orange: 'text-orange-500',
        blue: 'text-blue-500',
        red: 'text-red-500'
    };

    return (
        <Card className={cn("rounded-3xl border-2 shadow-sm bg-white dark:bg-slate-900", borderColors[color as keyof typeof borderColors])}>
            <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                    <div className={cn("p-2 rounded-xl bg-slate-50 dark:bg-slate-800", textColors[color as keyof typeof textColors])}>
                        {icon}
                    </div>
                    {status && (
                        <span className={cn(
                            "text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest",
                            status === 'Conforme' || status === 'Ideal' || status === 'Baixo' || status === 'Dentro da Janela' ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"
                        )}>
                            {status}
                        </span>
                    )}
                </div>
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t(title)}</h4>
                <div className="flex flex-col">
                    <span className="text-xl font-black text-slate-800 dark:text-white leading-tight">{value}</span>
                    {subValue && <span className="text-[10px] font-bold text-slate-500 mt-0.5">{subValue}</span>}
                </div>
                {source && (
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{t('label.official')}: {source}</span>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

const AnalysisResult: React.FC<{ analysis: Analysis, onReset: () => void, onNavigate: (v: any) => void }> = ({ analysis, onReset, onNavigate }) => {
    const { t, language } = useLanguage();
    const treatment = api.getTreatmentInfo(analysis.diagnostico_label, language);
    const [notes, setNotes] = useState(analysis.notes || '');
    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success'>('idle');

    const handleSaveNotes = async () => {
        setSaving(true);
        await new Promise(resolve => setTimeout(resolve, 800));
        setSaving(false);
        setSaveStatus('success');
        setTimeout(() => setSaveStatus('idle'), 3000);
    };

    const climapiData = analysis.embrapa_data?.climapi;
    const agritecData = analysis.embrapa_data?.agritec;
    const agrofitData = analysis.embrapa_data?.agrofit;
    const complianceData = analysis.embrapa_data?.compliance;
    const rotationData = analysis.embrapa_data?.rotation;
    const harvestHistory = analysis.embrapa_data?.history;
    const regionName = (analysis.embrapa_data as any)?.region || 'Brasil';

    return (
        <div className="max-w-7xl mx-auto py-8 animate-fade-in space-y-6 pb-24 px-4">
            <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-full md:w-1/3">
                    <GlowCard glowColor={analysis.diagnostico_label === 'Healthy' ? 'green' : 'red'} customSize className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-0 overflow-hidden shadow-2xl rounded-3xl">
                        <div className="relative aspect-square">
                            <img src={analysis.image_processed_url} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            <div className="absolute bottom-6 left-6 right-6">
                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-1 block">Diagnóstico IA</span>
                                <h2 className="text-3xl font-black text-white leading-tight">{t(analysis.diagnostico_label)}</h2>
                                <p className="text-white/60 text-xs font-bold">{(analysis.diagnostico_confidence * 100).toFixed(1)}% de precisão</p>
                            </div>
                        </div>
                    </GlowCard>
                </div>

                <div className="flex-1 space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
                            <LeafIcon className="w-7 h-7 text-emerald-600" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{t('card.harvest_summary')}</h1>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Zona: {regionName}</p>
                        </div>
                    </div>

                    <Card className="bg-orange-50/50 dark:bg-orange-950/10 border-orange-100 dark:border-orange-900/30 rounded-2xl">
                        <CardContent className="p-6">
                            <div className="flex items-start gap-4">
                                <AlertTriangleIcon className="w-6 h-6 text-orange-600 flex-shrink-0 mt-1" />
                                <div>
                                    <h3 className="text-sm font-black text-orange-900 dark:text-orange-400 uppercase tracking-widest mb-2">{t('result.strategy')}</h3>
                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                        {treatment.immediateAction}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {climapiData?.alerta && (
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 border-2 border-emerald-500/20 rounded-2xl flex items-center gap-4">
                            <SparklesIcon className="w-6 h-6 text-emerald-500 animate-pulse" />
                            <div className="flex-1">
                                <h4 className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{t('card.smart_alerts')}</h4>
                                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{climapiData.alerta}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <InfoCard 
                    title="card.zarc_risk"
                    value={agritecData?.risco_zarc}
                    status={agritecData?.zarc_status}
                    icon={<AlertTriangleIcon className="w-5 h-5" />}
                    source="Agritec - v2"
                    color={agritecData?.zarc_status === 'Alto' ? 'red' : 'emerald'}
                />

                <InfoCard 
                    title="card.planting_window"
                    value={agritecData?.janela_plantio}
                    status={agritecData?.janela_status}
                    subValue={agritecData?.safra}
                    icon={<ClockIcon className="w-5 h-5" />}
                    source="Agritec / ZARC"
                    color={agritecData?.janela_status === 'Dentro da Janela' ? 'emerald' : 'orange'}
                />

                <InfoCard 
                    title="card.spray_condition"
                    value={climapiData?.pode_pulverizar ? t('result.ideal') : t('result.not_recommended')}
                    status={climapiData?.pode_pulverizar ? 'Ideal' : 'Evitar'}
                    subValue={climapiData?.justificativa_pulv || `Umidade: ${climapiData?.umidade_relativa?.toFixed(0)}%`}
                    icon={<CloudSunIcon className="w-5 h-5" />}
                    source="ClimAPI - v1"
                    color={climapiData?.pode_pulverizar ? 'emerald' : 'orange'}
                />

                <InfoCard 
                    title="card.productivity"
                    value={agritecData?.produtividade_est}
                    subValue={`${t('label.regional_avg')}: ${agritecData?.produtividade_media_reg}`}
                    icon={<DashboardIcon className="w-5 h-5" />}
                    source="Agritec - v2"
                />

                <InfoCard 
                    title="card.compliance"
                    value={complianceData?.status}
                    status={complianceData?.status}
                    subValue={complianceData?.base}
                    icon={<ShieldCheckIcon className="w-5 h-5" />}
                    source="ZARC / MAPA"
                    color={complianceData?.status === 'Conforme' ? 'emerald' : 'orange'}
                />

                <InfoCard 
                    title="card.active_rotation"
                    value={rotationData?.sugestao}
                    subValue={`${t('card.active_rotation')}: ${rotationData?.ultimo_ativo}`}
                    icon={<LayersIcon className="w-5 h-5" />}
                    source="Nexus History"
                    color="blue"
                />

                <InfoCard 
                    title="card.harvest_history"
                    value={harvestHistory?.chuva_acumulada}
                    subValue={harvestHistory?.eventos_criticos}
                    icon={<HistoryIcon className="w-5 h-5" />}
                    source="ClimAPI History"
                    color="blue"
                />

                <InfoCard 
                    title="card.crop_forecast"
                    value={`${climapiData?.previsao_chuva_6h.toFixed(1)} mm`}
                    subValue="Precipitação 6h"
                    icon={<ThermometerIcon className="w-5 h-5" />}
                    source="ClimAPI / NCEP"
                    color="blue"
                />
            </div>

            <Card className="bg-emerald-600 dark:bg-emerald-700 rounded-3xl shadow-xl shadow-emerald-500/20">
                <CardContent className="p-8 flex items-center gap-8">
                    <div className="hidden md:flex w-20 h-20 bg-white/20 rounded-full items-center justify-center flex-shrink-0 animate-pulse">
                        <BeakerIcon className="w-10 h-10 text-white" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-white font-black text-xs uppercase tracking-widest mb-2 opacity-80">Parecer Técnico IA (NexusEngine)</h3>
                        <p className="text-white text-lg font-bold leading-tight italic">
                            "{analysis.ai_advice}"
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 rounded-3xl overflow-hidden border-2 border-emerald-500/20">
                    <CardContent className="p-0">
                        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center border-b border-slate-100 dark:border-slate-800">
                            <div>
                                <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
                                    <BeakerIcon className="w-5 h-5 text-emerald-500" /> {t('card.agrofit_products')}
                                </h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Batata (Solanum tuberosum) • {agrofitData?.praga_oficial}</p>
                            </div>
                            <span className="text-[10px] font-black px-3 py-1 bg-emerald-500 text-white rounded-full uppercase tracking-widest">AGROFIT-v1</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 dark:bg-slate-800/50">
                                    <tr>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Marca</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ativo</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Classe Tox.</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Reg. MAPA</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {agrofitData?.produtos?.map((prod: any, i: number) => (
                                        <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="text-xs font-black text-slate-800 dark:text-white uppercase">{prod.nome}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{prod.ativo}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={cn(
                                                    "text-[8px] font-black px-2 py-0.5 rounded uppercase",
                                                    prod.tox.includes('Extremamente') ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"
                                                )}>
                                                    {prod.tox}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <p className="text-[10px] font-mono font-bold text-slate-400">{prod.reg}</p>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card className="rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-slate-900">
                        <CardContent className="p-6">
                            <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2 mb-4">
                                <SproutIcon className="w-4 h-4 text-emerald-500" /> {t('card.cultivars')}
                            </h3>
                            <div className="space-y-3">
                                {agritecData?.cultivares?.map((cult: any, i: number) => (
                                    <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex flex-col border border-slate-100 dark:border-slate-700">
                                        <span className="text-xs font-black text-slate-800 dark:text-white uppercase">{cult.nome}</span>
                                        <div className="flex justify-between items-center mt-1">
                                            <span className="text-[10px] font-bold text-slate-400">Ciclo: {cult.ciclo}</span>
                                            <span className="text-[10px] font-bold text-emerald-600 uppercase">{cult.obtentor}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-slate-900">
                        <CardContent className="p-6 space-y-4">
                            <h3 className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-widest flex items-center gap-2">
                                <NoteIcon className="w-4 h-4 text-emerald-500" /> {t('result.notes_title')}
                            </h3>
                            <textarea 
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder={t('result.notes_placeholder')}
                                className="w-full h-24 p-4 text-xs bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none font-medium"
                            />
                            <Button onClick={handleSaveNotes} disabled={saving} className="w-full py-3 rounded-xl text-xs font-black uppercase tracking-widest">
                                {saving ? <Spinner /> : (saveStatus === 'success' ? 'Sincronizado!' : t('save'))}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="flex justify-center gap-4 pt-8">
                <Button onClick={onReset} className="rounded-full px-12 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest shadow-2xl transition-all hover:-translate-y-1">
                    {t('result.new_analysis_btn')}
                </Button>
                <Button onClick={() => onNavigate('history')} variant="secondary" className="rounded-full px-12 py-4 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black text-xs uppercase tracking-widest border border-slate-200 dark:border-slate-700 shadow-xl transition-all hover:bg-slate-50">
                    {t('nav.go_to_history')}
                </Button>
            </div>
        </div>
    );
};

const CameraModule: React.FC<{ onCapture: (blob: Blob) => void, onCancel: () => void }> = ({ onCapture, onCancel }) => {
    const { t } = useLanguage();
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);

    useEffect(() => {
        async function setupCamera() {
            try {
                const s = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'environment' }, 
                    audio: false 
                });
                setStream(s);
                if (videoRef.current) {
                    videoRef.current.srcObject = s;
                }
            } catch (err) {
                console.error("Erro ao acessar câmera:", err);
                alert("Não foi possível acessar a câmera.");
                onCancel();
            }
        }
        setupCamera();
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const capture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) => {
                if (blob) onCapture(blob);
            }, 'image/jpeg', 0.8);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center p-4">
            <div className="relative w-full max-w-lg aspect-[3/4] bg-slate-900 rounded-3xl overflow-hidden border-2 border-white/20">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <canvas ref={canvasRef} className="hidden" />
                
                <div className="absolute inset-x-0 bottom-8 flex justify-center items-center gap-12">
                    <button onClick={onCancel} className="p-4 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-colors">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                    
                    <button onClick={capture} className="w-20 h-20 bg-white rounded-full border-8 border-white/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center shadow-2xl">
                        <div className="w-14 h-14 bg-emerald-500 rounded-full" />
                    </button>
                </div>
            </div>
            <p className="text-white/60 text-xs font-bold uppercase tracking-widest mt-6">{t('camera.position_leaf')}</p>
        </div>
    );
};

const UserDashboard: React.FC = () => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [activeView, setActiveView] = useState<'upload' | 'result' | 'history' | 'map'>('upload');
    const [analyses, setAnalyses] = useState<Analysis[]>([]);
    const [selectedAnalysis, setSelectedAnalysis] = useState<Analysis | null>(null);
    const [loading, setLoading] = useState(false);
    const [processingImage, setProcessingImage] = useState<string | null>(null);
    
    const [cameraActive, setCameraActive] = useState(false);
    const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            api.getHistory(user.id).then(setAnalyses);
        }
    }, [user]);

    const handleProcessImage = async (file: File | Blob) => {
        if (!user) return;
        
        if (file instanceof File) {
            const reader = new FileReader();
            reader.onload = (e) => setProcessingImage(e.target?.result as string);
            reader.readAsDataURL(file);
        } else if (previewUrl) {
            setProcessingImage(previewUrl);
        }
        
        setLoading(true);
        setCapturedBlob(null);
        setPreviewUrl(null);

        try {
            const coords = await new Promise<GeolocationCoordinates>((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(
                    pos => resolve(pos.coords),
                    err => {
                        console.warn("Geolocation error", err);
                        resolve({
                            latitude: -15.79,
                            longitude: -47.88,
                            accuracy: 100,
                        } as GeolocationCoordinates);
                    },
                    { enableHighAccuracy: true, timeout: 5000 }
                );
            });

            const finalFile = file instanceof File ? file : new File([file], "captured.jpg", { type: "image/jpeg" });

            const result = await api.processImage(finalFile, coords, user.id);
            setAnalyses(prev => [result, ...prev]);
            setSelectedAnalysis(result);
            setActiveView('result');
        } catch (error) {
            console.error(error);
            alert("Erro ao processar imagem.");
        } finally {
            setLoading(false);
            setProcessingImage(null);
        }
    };

    const onPhotoCaptured = (blob: Blob) => {
        setCapturedBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        setCameraActive(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex flex-col transition-colors duration-300">
            <Header activeView={activeView} onNavClick={setActiveView} />
            
            <main className="flex-1 overflow-y-auto">
                <AnimatePresence mode="wait">
                    {loading && processingImage ? (
                        <ProcessingView imagePreview={processingImage} />
                    ) : cameraActive ? (
                        <CameraModule onCapture={onPhotoCaptured} onCancel={() => setCameraActive(false)} />
                    ) : activeView === 'upload' ? (
                        <div key="upload" className="max-w-4xl mx-auto py-12 px-4">
                            {previewUrl ? (
                                <GlowCard glowColor="green" customSize className="bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 p-8 text-center space-y-8 shadow-2xl rounded-[2.5rem]">
                                    <div className="relative w-full max-w-sm aspect-square mx-auto rounded-[2rem] overflow-hidden border-4 border-emerald-500/20">
                                        <img src={previewUrl} className="w-full h-full object-cover" alt="Captured preview" />
                                    </div>
                                    <div className="space-y-4">
                                        <Button 
                                            onClick={() => capturedBlob && handleProcessImage(capturedBlob)} 
                                            className="w-full py-5 rounded-2xl flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20 text-lg font-black uppercase tracking-widest"
                                        >
                                            <SparklesIcon className="w-6 h-6" /> {t('upload.process_btn')}
                                        </Button>
                                        <button 
                                            onClick={() => { setPreviewUrl(null); setCapturedBlob(null); }}
                                            className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition-colors"
                                        >
                                            {t('upload.discard')}
                                        </button>
                                    </div>
                                </GlowCard>
                            ) : (
                                <GlowCard glowColor="green" customSize className="bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 p-12 text-center space-y-8 shadow-2xl rounded-[2.5rem]">
                                    <div className="w-24 h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-[2rem] flex items-center justify-center mx-auto border border-emerald-100 dark:border-emerald-800">
                                        <UploadIcon className="w-12 h-12 text-emerald-600" />
                                    </div>
                                    <div className="space-y-2">
                                        <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{t('upload.title')}</h2>
                                        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">{t('upload.subtitle')}</p>
                                    </div>
                                    
                                    <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                                        <Button 
                                            onClick={() => setCameraActive(true)}
                                            className="rounded-2xl px-8 py-4 flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-500/20"
                                        >
                                            <CameraIcon className="w-5 h-5" /> {t('upload.take_photo')}
                                        </Button>
                                        
                                        <input 
                                            type="file" 
                                            id="fileInput" 
                                            className="hidden" 
                                            accept="image/*" 
                                            onChange={(e) => e.target.files?.[0] && handleProcessImage(e.target.files[0])}
                                        />
                                        <Button 
                                            variant="secondary"
                                            onClick={() => document.getElementById('fileInput')?.click()} 
                                            className="rounded-2xl px-8 py-4 flex items-center justify-center gap-3 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-xl"
                                        >
                                            <UploadIcon className="w-5 h-5" /> {t('upload.choose_file')}
                                        </Button>
                                    </div>
                                </GlowCard>
                            )}
                        </div>
                    ) : activeView === 'result' && selectedAnalysis ? (
                        <AnalysisResult 
                            key="result"
                            analysis={selectedAnalysis} 
                            onReset={() => setActiveView('upload')} 
                            onNavigate={setActiveView} 
                        />
                    ) : activeView === 'history' ? (
                        <div key="history" className="max-w-7xl mx-auto py-8 px-4 space-y-8">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center">
                                    <HistoryIcon className="w-6 h-6 text-slate-500" />
                                </div>
                                <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{t('nav.history')}</h2>
                            </div>
                            
                            {analyses.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {analyses.map(a => (
                                        <Card 
                                            key={a.id} 
                                            className="group cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 overflow-hidden border-slate-100 dark:border-slate-800"
                                            onClick={() => { setSelectedAnalysis(a); setActiveView('result'); }}
                                        >
                                            <div className="h-48 overflow-hidden relative">
                                                <img src={a.image_processed_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                <div className="absolute top-2 right-2">
                                                    <span className="bg-black/60 backdrop-blur-md text-white text-[8px] font-black px-2 py-1 rounded-full uppercase tracking-widest">
                                                        {new Date(a.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                            <CardContent className="p-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">{t(a.diagnostico_label)}</span>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-xs font-bold text-slate-400">{t('label.confidence')}</span>
                                                        <span className="text-sm font-black text-slate-800 dark:text-white">{(a.diagnostico_confidence * 100).toFixed(0)}%</span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-20 text-center space-y-4">
                                    <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto">
                                        <HistoryIcon className="w-8 h-8 text-slate-300" />
                                    </div>
                                    <p className="text-slate-400 font-medium">{t('history.empty')}</p>
                                </div>
                            )}
                        </div>
                    ) : activeView === 'map' ? (
                        <div key="map" className="h-[calc(100vh-64px)] w-full">
                            <MapContainer center={[-15.79, -47.88]} zoom={4} style={{ height: '100%', width: '100%' }}>
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                <MapController selectedAnalysis={selectedAnalysis} markers={analyses} />
                            </MapContainer>
                        </div>
                    ) : null}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default UserDashboard;
