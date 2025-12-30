
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../services/api';
import type { User, Analysis, SystemLog, OverviewStats } from '../types';
import { Button, Card, CardContent, Spinner, Input, Select, Modal, StatCard, ThemeToggle, LanguageSelector, Tooltip } from '../components/common';
import { DashboardIcon, AnalysesIcon, UsersIcon, AuditIcon, LogoutIcon, TotalIcon, HealthyIcon, DiseaseIcon, ClockIcon, MapIcon, MenuIcon } from '../components/icons';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area } from 'recharts';

// Fix for default marker icon in Leaflet
try {
    if (L.Icon && L.Icon.Default) {
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
        });
    }
} catch (e) {
    console.warn("Leaflet icon fix failed", e);
}


type AdminView = 'overview' | 'analyses' | 'users' | 'audit';

const NavButton: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
    <Tooltip text={label}>
        <button
            onClick={onClick}
            className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                isActive
                    ? 'bg-emerald-600 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
        >
            {icon}
            <span className="ml-3">{label}</span>
        </button>
    </Tooltip>
);

const Sidebar: React.FC<{ activeView: AdminView; setView: (view: AdminView) => void, isSidebarOpen: boolean }> = ({ activeView, setView, isSidebarOpen }) => {
    const { user, logout } = useAuth();
    const { t } = useLanguage();
    
    const navItems = [
        { id: 'overview', label: t('admin.sidebar.overview'), icon: <DashboardIcon /> },
        { id: 'analyses', label: t('admin.sidebar.analyses'), icon: <AnalysesIcon /> },
        { id: 'users', label: t('admin.sidebar.users'), icon: <UsersIcon /> },
        { id: 'audit', label: t('admin.sidebar.audit'), icon: <AuditIcon /> },
    ];

    return (
        <div className={`fixed lg:relative inset-y-0 left-0 z-30 w-64 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-gray-700 flex flex-col p-4 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
            <div className="flex items-center mb-8">
                <img src="https://img.icons8.com/color/48/000000/potato.png" alt="Potato Icon" className="h-8 w-8"/>
                <h1 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 ml-2">{t('app.name')}</h1>
            </div>
            <nav className="flex-grow space-y-2">
                {navItems.map(item => 
                    <NavButton 
                        key={item.id}
                        label={item.label} 
                        icon={item.icon} 
                        isActive={activeView === item.id}
                        onClick={() => setView(item.id as AdminView)}
                    />
                )}
            </nav>
            <div className="mt-auto">
                 <div className="text-center text-sm text-gray-500 dark:text-gray-400 mb-4">
                    {t('login.welcome')} <br/>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{user?.username}</span>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="flex justify-center space-x-2">
                        <LanguageSelector className="w-full" />
                        <ThemeToggle />
                    </div>
                    <Tooltip text={t('login.logout')}>
                        <Button onClick={logout} variant="secondary" className="w-full flex items-center justify-center">
                            <LogoutIcon />
                            <span className="ml-2">{t('login.logout')}</span>
                        </Button>
                    </Tooltip>
                </div>
            </div>
        </div>
    );
};


const OverviewView: React.FC = () => {
    const { t } = useLanguage();
    const [stats, setStats] = useState<OverviewStats | null>(null);
    const [analyses, setAnalyses] = useState<Analysis[]>([]);
    const [loading, setLoading] = useState(true);
    const PIE_COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, analysesData] = await Promise.all([api.getDashboardOverview(), api.getAllAnalyses()]);
                setStats(statsData);
                setAnalyses(analysesData);
            } catch (error) {
                console.error("Falha ao buscar dados da visão geral", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const chartData = useMemo(() => {
        if (!analyses.length) return { timeSeries: [], diseaseProportion: [], confidence: [], stackedArea: [] };
        
        // 1. Prepare Data for Pie Chart (Proportions)
        const diseaseCounts = analyses.reduce((acc, curr) => {
            const label = curr.diagnostico_label || 'Unknown';
            acc[label] = (acc[label] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        // Translate labels for chart
        const diseaseProportion = Object.entries(diseaseCounts).map(([name, value]) => ({ name: t(name), value }));

        // 2. Prepare Data for Bar Chart (Avg Confidence)
        const confidenceByDisease = analyses.reduce<Record<string, { total: number; count: number }>>((acc, curr) => {
            const label = curr.diagnostico_label || 'Unknown';
            if (!acc[label]) acc[label] = { total: 0, count: 0 };
            acc[label]!.total += curr.diagnostico_confidence;
            acc[label]!.count += 1;
            return acc;
        }, {});

        // Translate labels
        const confidence = Object.entries(confidenceByDisease).map(([name, data]: [string, { total: number, count: number }]) => ({ name: t(name), avgConfidence: parseFloat((data.total / data.count * 100).toFixed(1)) }));

        // 3. Prepare Data for Stacked Area Chart (Cumulative Evolution)
        const analysesSorted = [...analyses].sort((a,b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        const diseaseNames: string[] = Array.from(new Set(analyses.map((a: Analysis) => a.diagnostico_label || 'Unknown')));
        
        const groupedByDate: Record<string, string[]> = {};
        analysesSorted.forEach((a: Analysis) => {
            const date = new Date(a.created_at).toLocaleDateString();
            if (!groupedByDate[date]) groupedByDate[date] = [];
            groupedByDate[date].push(a.diagnostico_label || 'Unknown');
        });

        let runningCounts: Record<string, number> = {};
        diseaseNames.forEach(d => runningCounts[d] = 0);

        const stackedArea = Object.keys(groupedByDate).map(date => {
            const diseasesToday = groupedByDate[date] || [];
            diseasesToday.forEach((disease: string) => {
                runningCounts[disease] = (runningCounts[disease] || 0) + 1;
            });
            // Translate keys for the area chart
            const translatedSnapshot: any = { date };
            diseaseNames.forEach(d => {
                translatedSnapshot[t(d)] = runningCounts[d];
            });
            return translatedSnapshot;
        });

        return { diseaseProportion, confidence, stackedArea };
    }, [analyses, t]); 


    if (loading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    if (!stats) return <p className="text-gray-800 dark:text-gray-200">Stats unavailable.</p>;
    
    // Dynamic keys for stacked area
    const diseaseNamesForChart = chartData.diseaseProportion.map(d => d.name);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                <StatCard title={t('stats.total_analyses')} value={stats.totalAnalyses} icon={<TotalIcon />} />
                <StatCard title={t('stats.healthy_percentage')} value={`${stats.healthyPercentage}%`} icon={<HealthyIcon />} />
                <StatCard title={t('stats.top_disease')} value={t(stats.topDisease)} icon={<DiseaseIcon />} />
                <StatCard title={t('stats.avg_time')} value={`${stats.avgProcessingTime} ms`} icon={<ClockIcon />} />
                <StatCard title={t('stats.active_users')} value={stats.activeUsers24h} icon={<UsersIcon />} />
            </div>

            <Card className="transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                <CardContent>
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">{t('chart.evolution')}</h3>
                    {chartData.stackedArea.length > 0 ? (
                        <ResponsiveContainer width="100%" height={350}>
                            <AreaChart data={chartData.stackedArea}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                <XAxis dataKey="date" stroke="#9CA3AF" />
                                <YAxis stroke="#9CA3AF" />
                                <RechartsTooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F3F4F6' }} />
                                <Legend />
                                {diseaseNamesForChart.map((name, index) => (
                                    <Area 
                                        key={name} 
                                        type="monotone" 
                                        dataKey={name} 
                                        stackId="1" 
                                        stroke={PIE_COLORS[index % PIE_COLORS.length]} 
                                        fill={PIE_COLORS[index % PIE_COLORS.length]} 
                                    />
                                ))}
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[350px] flex items-center justify-center text-gray-500">No data available.</div>
                    )}
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <Card className="lg:col-span-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                    <CardContent>
                        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">{t('chart.proportion')}</h3>
                        {chartData.diseaseProportion.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie data={chartData.diseaseProportion} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                        {chartData.diseaseProportion.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip formatter={(value) => `${value} (${((value as number / analyses.length) * 100).toFixed(1)}%)`} contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F3F4F6' }} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                             <div className="h-[300px] flex items-center justify-center text-gray-500">No data available.</div>
                        )}
                    </CardContent>
                </Card>
                <Card className="lg:col-span-3 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                    <CardContent>
                        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">{t('chart.confidence')}</h3>
                         {chartData.confidence.length > 0 ? (
                             <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={chartData.confidence}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                                    <YAxis unit="%" stroke="#9CA3AF" />
                                    <RechartsTooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F3F4F6' }} />
                                    <Bar dataKey="avgConfidence" fill="#10B981" name={t('table.confidence') + " (%)"} />
                                </BarChart>
                            </ResponsiveContainer>
                         ) : (
                             <div className="h-[300px] flex items-center justify-center text-gray-500">No data available.</div>
                         )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

const MapController: React.FC<{ analysis: Analysis | null }> = ({ analysis }) => {
    const map = useMap();
    useEffect(() => {
        const resize = () => map.invalidateSize();
        const timeout = setTimeout(resize, 300);
        window.addEventListener('resize', resize);
        return () => {
            clearTimeout(timeout);
            window.removeEventListener('resize', resize);
        };
    }, [map]);
    
    useEffect(() => {
        if (analysis) {
            map.flyTo([analysis.latitude, analysis.longitude], 16, { 
                animate: true,
                duration: 1,
            });
        }
    }, [analysis, map]);
    return null;
};


const AnalysesView: React.FC = () => {
    const { t } = useLanguage();
    const [analyses, setAnalyses] = useState<Analysis[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ disease: '', user: '', startDate: '', endDate: '' });
    const [selectedAnalysis, setSelectedAnalysis] = useState<Analysis | null>(null);

    useEffect(() => {
        api.getAllAnalyses().then(data => {
            setAnalyses(data);
            setLoading(false);
        });
    }, []);

    const filteredAnalyses = useMemo(() => {
        return analyses.filter(analysis => {
            const aLabel = analysis.diagnostico_label || '';
            const aUser = analysis.username || '';
            const aDate = new Date(analysis.created_at);

            const matchesDisease = filters.disease === '' || aLabel === filters.disease;
            const matchesUser = filters.user === '' || aUser === filters.user;
            
            const matchesStartDate = filters.startDate === '' || aDate >= new Date(filters.startDate);
            // Include full day of the endDate
            const matchesEndDate = filters.endDate === '' || aDate <= new Date(filters.endDate + 'T23:59:59');

            return matchesDisease && matchesUser && matchesStartDate && matchesEndDate;
        });
    }, [analyses, filters]);
    
    const uniqueDiseases = useMemo(() => {
        const labels = analyses.map(a => a.diagnostico_label).filter(l => l && l.trim() !== '');
        return Array.from(new Set(labels)).sort();
    }, [analyses]);

    const uniqueUsers = useMemo(() => {
        const users = analyses.map(a => a.username).filter(u => u && u.trim() !== '');
        return Array.from(new Set(users)).sort();
    }, [analyses]);

    const handleDelete = async (id: string) => {
        if(window.confirm('Delete this analysis?')){
            await api.deleteAnalysis(id);
            setAnalyses(prev => prev.filter(a => a.id !== id));
        }
    }
    
    if (loading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    const validAnalyses = filteredAnalyses.filter(a => a.latitude && a.longitude);

    return (
        <div className="space-y-6">
            <Card className="h-[500px] relative transition-all duration-300 hover:shadow-2xl">
                <div className="h-full w-full rounded-xl overflow-hidden">
                    <MapContainer center={[-15.79, -47.88]} zoom={4} style={{ height: '100%', width: '100%' }}>
                        <MapController analysis={selectedAnalysis} />
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        {validAnalyses.map(a => (
                            <Marker key={a.id} position={[a.latitude, a.longitude]}>
                                <Popup><strong>{t(a.diagnostico_label)}</strong> by {a.username}</Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>
            </Card>

            <Card className="transition-all duration-300 hover:shadow-2xl">
                <CardContent>
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">{t('admin.sidebar.analyses')}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <Select 
                            label={t('filter.disease')}
                            value={filters.disease} 
                            onChange={e => setFilters(prev => ({...prev, disease: e.target.value}))}
                        >
                            <option value="">{t('filter.all_diseases')}</option>
                            {uniqueDiseases.map(d => <option key={d} value={d}>{t(d)}</option>)}
                        </Select>
                        <Select 
                            label={t('filter.user')}
                            value={filters.user} 
                            onChange={e => setFilters(prev => ({...prev, user: e.target.value}))}
                        >
                            <option value="">{t('filter.all_users')}</option>
                            {uniqueUsers.map(u => <option key={u} value={u}>{u}</option>)}
                        </Select>
                        <Input 
                            type="date"
                            label={t('filter.start_date')}
                            value={filters.startDate}
                            onChange={e => setFilters(prev => ({...prev, startDate: e.target.value}))}
                        />
                        <Input 
                            type="date"
                            label={t('filter.end_date')}
                            value={filters.endDate}
                            onChange={e => setFilters(prev => ({...prev, endDate: e.target.value}))}
                        />
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-800">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.user')}</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.diagnosis')}</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.confidence')}</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.date')}</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.actions')}</th>
                                </tr>
                            </thead>
                             <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-gray-700">
                                {filteredAnalyses.length === 0 ? (
                                     <tr>
                                        <td colSpan={5} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">No data found.</td>
                                     </tr>
                                ) : (
                                    filteredAnalyses.map(a => (
                                        <tr 
                                            key={a.id}
                                            className={`cursor-pointer transition-colors ${selectedAnalysis?.id === a.id ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                                            onClick={() => setSelectedAnalysis(a)}
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">{a.username}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{t(a.diagnostico_label)}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{(a.diagnostico_confidence * 100).toFixed(1)}%</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(a.created_at).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <Button variant="danger" className="py-1 px-2 text-xs" onClick={(e) => { e.stopPropagation(); handleDelete(a.id); }}>{t('btn.delete')}</Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

const UsersView: React.FC = () => {
    const { t } = useLanguage();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newUser, setNewUser] = useState({ username: '', role: 'user' as 'user' | 'admin' });

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        const data = await api.getAllUsers();
        setUsers(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleStatusChange = async (user: User) => {
        await api.updateUser(user.id, { active: !user.active });
        fetchUsers();
    };

    const handleCreateUser = async () => {
        if (!newUser.username) return;
        try {
             await api.createUser(newUser.username, newUser.role);
             fetchUsers();
             setIsModalOpen(false);
             setNewUser({ username: '', role: 'user' });
        } catch (err) {
            alert('Error creating user.');
        }
    };

    if (loading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    
    return (
        <Card>
            <CardContent>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{t('admin.sidebar.users')}</h3>
                    <Button onClick={() => setIsModalOpen(true)}>{t('btn.add_user')}</Button>
                </div>
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.user')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.role')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.status')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.created_at')}</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-gray-700">
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{user.username}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{user.role}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.active ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'}`}>
                                            {user.active ? t('btn.active') : t('btn.inactive')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(user.created_at).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <Button variant={user.active ? 'danger' : 'primary'} className="py-1 px-2 text-xs" onClick={() => handleStatusChange(user)}>
                                            {user.active ? t('btn.inactive') : t('btn.active')}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={t('btn.add_user')}>
                <div className="space-y-4">
                    <Input label={t('table.user')} value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
                    <Select label={t('table.role')} value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as 'user'|'admin'})}>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                    </Select>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Default password: password123</p>
                    <div className="flex justify-end space-x-2 pt-4">
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateUser}>Create</Button>
                    </div>
                </div>
            </Modal>
        </Card>
    );
};

const AuditView: React.FC = () => {
    const { t } = useLanguage();
    const [logs, setLogs] = useState<SystemLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getAuditLogs().then(data => {
            setLogs(data);
            setLoading(false);
        });
    }, []);
    
    if (loading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;

    return (
        <Card>
            <CardContent>
                <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">System Audit Log</h3>
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.date')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('table.user')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Action</th>
                                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">IP</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Details</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-gray-700">
                            {logs.map(log => (
                                <tr key={log.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(log.created_at).toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{log.username || 'System'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{log.acao}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{log.ip}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-mono text-xs">{JSON.stringify(log.detalhes)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
};


const AdminDashboard: React.FC = () => {
    const { t } = useLanguage();
    const [view, setView] = useState<AdminView>('overview');
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    
    const renderContent = () => {
        switch (view) {
            case 'overview': return <OverviewView />;
            case 'analyses': return <AnalysesView />;
            case 'users': return <UsersView />;
            case 'audit': return <AuditView />;
            default: return null;
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-300 overflow-hidden">
            <Sidebar activeView={view} setView={setView} isSidebarOpen={isSidebarOpen} />
            <div className="flex-1 flex flex-col">
                <header className="lg:hidden bg-white dark:bg-dark-card border-b dark:border-gray-700 h-16 flex items-center px-4 justify-between">
                     <h1 className="text-lg font-bold text-emerald-700 dark:text-emerald-400">Admin</h1>
                    <Tooltip text="Abrir Menu">
                        <button onClick={() => setSidebarOpen(true)} className="text-gray-600 dark:text-gray-300">
                            <MenuIcon />
                        </button>
                    </Tooltip>
                </header>
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <div className="space-y-6">
                        <Card>
                            <CardContent className="py-5">
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                                    {view === 'overview' && t('admin.sidebar.overview')}
                                    {view === 'analyses' && t('admin.sidebar.analyses')}
                                    {view === 'users' && t('admin.sidebar.users')}
                                    {view === 'audit' && t('admin.sidebar.audit')}
                                </h2>
                            </CardContent>
                        </Card>
                        {renderContent()}
                    </div>
                </main>
            </div>
            {isSidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"></div>}
        </div>
    );
};

export default AdminDashboard;
