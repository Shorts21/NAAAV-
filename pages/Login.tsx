
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button, ThemeToggle, LanguageSelector, Spinner, Tooltip } from '../components/common';
import { 
    FeatureAiIcon, FeatureResultIcon, FeatureUploadIcon, 
    SparklesIcon 
} from '../components/icons';
import { GlowCard } from '../components/GlowCard';

const HeroVideo = () => {
    const { t } = useLanguage();
    return (
        <div className="relative w-full max-w-[550px] aspect-square rounded-[3rem] overflow-hidden border-4 border-white dark:border-slate-800 shadow-2xl group">
            <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden rounded-[2.8rem]">
                <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.8)] animate-scan" />
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            </div>

            <motion.div
                initial={{ scale: 1.1, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="w-full h-full"
            >
                <video 
                    autoPlay 
                    muted 
                    loop 
                    playsInline
                    className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-700 scale-[1.05]"
                    poster="https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=1000"
                >
                    <source src="https://cdn.pixabay.com/vimeo/452174681/plant-49331.mp4?width=1280&hash=8f6f59c7f998495449e6f998495449e6" type="video/mp4" />
                </video>
            </motion.div>

            <div className="absolute bottom-6 left-6 z-30 flex flex-col gap-2">
                <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-[8px] font-black text-white tracking-widest uppercase flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    {t('hero.live_analysis')}
                </div>
                <div className="bg-emerald-500/20 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/30 text-[8px] font-black text-emerald-400 tracking-widest uppercase">
                    {t('hero.monitor_ver')}
                </div>
            </div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-white/10 rounded-full pointer-events-none group-hover:scale-125 transition-transform duration-1000" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-white/5 rounded-full pointer-events-none group-hover:scale-150 transition-transform duration-1000" />
        </div>
    );
};

const FeatureCard = ({ icon, title, children, index }: { icon: React.ReactNode, title: string, children?: React.ReactNode, index: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6, delay: index * 0.15, ease: "easeOut" }}
        className="h-full"
    >
        <GlowCard glowColor="green" customSize className="flex flex-col items-center text-center p-8 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-emerald-100/50 dark:border-emerald-900/30 group h-full shadow-xl hover:shadow-emerald-500/10 transition-all duration-500">
            <div className="relative z-10 flex flex-col items-center">
                 <div className="flex justify-center items-center mb-6 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 p-5 rounded-3xl shadow-sm border border-emerald-100 dark:border-emerald-800 transition-transform group-hover:scale-110 group-hover:rotate-3 duration-500">
                    {icon}
                </div>
                <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white tracking-tight">{title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-light">{children}</p>
            </div>
        </GlowCard>
    </motion.div>
);

const LoginPage: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const { t } = useLanguage();

    const handleLogin = async (userType: 'user' | 'admin') => {
        setLoading(true);
        try {
            await login(userType === 'admin' ? 'admin' : 'user01', userType === 'admin' ? 'admin' : '123456');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50/50 dark:bg-dark-bg text-gray-800 dark:text-gray-100 transition-colors duration-300 font-sans selection:bg-emerald-500/30">
            <header className="bg-white/70 dark:bg-dark-card/70 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800/50">
                <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3"
                    >
                         <img src="https://img.icons8.com/color/96/000000/potato.png" alt="Logo" className="h-10 w-10 hover:rotate-12 transition-transform cursor-pointer"/>
                         <h1 className="text-2xl font-light tracking-tight text-gray-900 dark:text-white">
                            Nexus<span className="font-bold text-emerald-600 dark:text-emerald-400">Image</span>
                         </h1>
                    </motion.div>
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center space-x-4"
                    >
                        <LanguageSelector />
                        <ThemeToggle />
                    </motion.div>
                </nav>
            </header>
            
            <main>
                <section className="relative py-24 lg:py-40 px-6 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120%] h-[120%] bg-gradient-to-b from-emerald-50/40 via-white to-transparent dark:from-emerald-950/5 dark:via-dark-bg to-transparent -z-10" />
                    <motion.div 
                        animate={{ 
                            y: [0, -15, 0],
                            rotate: [0, 2, 0]
                        }}
                        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-20 right-[10%] w-64 h-64 bg-emerald-400/5 rounded-full blur-3xl -z-10" 
                    />
                    <motion.div 
                        animate={{ 
                            y: [0, 20, 0],
                            rotate: [0, -2, 0]
                        }}
                        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                        className="absolute bottom-20 left-[10%] w-80 h-80 bg-blue-400/5 rounded-full blur-3xl -z-10" 
                    />

                    <div className="container mx-auto max-w-6xl">
                        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
                            
                            <div className="flex-1 text-center lg:text-left">
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="inline-block px-4 py-1.5 mb-8 rounded-full bg-emerald-100/50 dark:bg-emerald-900/30 border border-emerald-200/50 dark:border-emerald-800/50"
                                >
                                    <span className="text-emerald-700 dark:text-emerald-300 text-[10px] font-black tracking-[0.2em] uppercase">{t('hero.badge')}</span>
                                </motion.div>
                                
                                <motion.h1 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="text-6xl sm:text-8xl font-extralight text-gray-900 dark:text-white leading-none mb-8 tracking-tighter"
                                >
                                    {t('login.title').split(' ').slice(0, 1)} <br/>
                                    <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-cyan-400">Precisão</span>
                                </motion.h1>

                                <motion.p 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="text-xl text-gray-500 dark:text-gray-400 mb-12 max-w-xl mx-auto lg:mx-0 font-light leading-relaxed"
                                >
                                    {t('app.subdesc')}
                                </motion.p>

                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="flex flex-col sm:flex-row justify-center lg:justify-start gap-6"
                                >
                                    <Tooltip text={t('login.access_now')}>
                                        <Button 
                                            onClick={() => handleLogin('user')} 
                                            className={`${loading ? 'animate-pulse-fast' : ''} bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest py-5 px-14 rounded-2xl shadow-2xl shadow-emerald-500/20 transition-all hover:-translate-y-1 active:scale-[0.98] w-full sm:w-auto`} 
                                            disabled={loading}
                                        >
                                            {loading ? <div className="flex items-center gap-2"><Spinner /> <span>{t('upload.processing')}</span></div> : t('upload.take_photo')}
                                        </Button>
                                    </Tooltip>
                                    <button 
                                        onClick={() => handleLogin('admin')} 
                                        disabled={loading}
                                        className={`text-[11px] uppercase font-black tracking-[0.3em] text-slate-400 hover:text-emerald-500 transition-colors px-6 py-5 border border-transparent hover:border-emerald-500/20 rounded-2xl ${loading ? 'animate-pulse-fast opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {loading ? t('upload.processing') : t('login.admin_demo')}
                                    </button>
                                </motion.div>
                            </div>

                            <motion.div 
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 1.2, delay: 0.4 }}
                                className="flex-1 w-full flex justify-center lg:justify-end"
                            >
                                <HeroVideo />
                            </motion.div>
                        </div>

                        <div className="mt-32 lg:mt-52 grid grid-cols-1 md:grid-cols-3 gap-10">
                            <FeatureCard 
                                index={0}
                                icon={<FeatureUploadIcon className="w-10 h-10" />} 
                                title={t('nav.new_analysis')}
                            >
                                Envie fotos de alta resolução diretamente do campo via mobile. Processamento otimizado para baixa latência em conexões instáveis.
                            </FeatureCard>
                            <FeatureCard 
                                index={1}
                                icon={<FeatureAiIcon className="w-10 h-10" />} 
                                title="IA Especializada"
                            >
                                Redes neurais convolucionais treinadas com mais de 50.000 amostras, garantindo precisão superior a 95% em diagnósticos complexos.
                            </FeatureCard>
                            <FeatureCard 
                                index={2}
                                icon={<FeatureResultIcon className="w-10 h-10" />} 
                                title={t('result.title')}
                            >
                                Resultados correlacionados com dados da Embrapa Agrofit e climáticos em tempo real para um plano de manejo assertivo.
                            </FeatureCard>
                        </div>
                    </div>
                </section>

                <section className="py-24 bg-white dark:bg-slate-900/30 border-y border-gray-100 dark:border-slate-800/50">
                    <div className="container mx-auto px-6 text-center">
                         <motion.h2 
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 mb-12"
                        >
                            {t('section.partners')}
                        </motion.h2>
                        <div className="flex flex-wrap justify-center items-center gap-12 lg:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
                             <img src="https://img.icons8.com/color/96/000000/google-cloud.png" className="h-12 w-auto" alt="Google Cloud" />
                             <img src="https://img.icons8.com/color/96/000000/python.png" className="h-10 w-auto" alt="Python AI" />
                             <img src="https://img.icons8.com/color/96/000000/leaf.png" className="h-10 w-auto" alt="AgroTech" />
                             <img src="https://img.icons8.com/color/96/000000/map.png" className="h-10 w-auto" alt="Geospatial" />
                        </div>
                    </div>
                </section>
            </main>

            <footer className="bg-white dark:bg-dark-bg py-16 px-6 border-t border-gray-100 dark:border-gray-800/50">
                 <div className="container mx-auto text-center">
                    <div className="flex justify-center items-center gap-2 mb-6">
                        <img src="https://img.icons8.com/color/48/000000/potato.png" className="h-6 w-6" alt="Footer Logo"/>
                        <span className="font-bold text-gray-400">NexusImage</span>
                    </div>
                    <div className="text-[10px] text-gray-400 uppercase font-black tracking-[0.3em] space-y-2">
                        <p>&copy; {new Date().getFullYear()} NexusImage Digital Field Solutions • {t('footer.rights')}</p>
                        <p>{t('footer.experimental')}</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LoginPage;
