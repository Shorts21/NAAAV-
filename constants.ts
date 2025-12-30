
import type { User, Analysis, Disease, SystemLog } from './types';
import { AnalysisStatus } from './types';

export const MOCK_USERS: User[] = [
    { id: 'user-01', username: 'user01', role: 'user', active: true, created_at: '2023-10-26T10:00:00Z' },
    { id: 'admin-01', username: 'admin', role: 'admin', active: true, created_at: '2023-10-25T09:00:00Z' },
    { id: 'user-02', username: 'user02', role: 'user', active: true, created_at: '2023-11-12T11:00:00Z' },
    { id: 'user-03', username: 'user03', role: 'user', active: false, created_at: '2023-11-15T14:30:00Z' },
];

export const MOCK_DISEASES: Disease[] = [
    { id: 'disease-01', nome: 'Pinta Preta', descricao: 'Causada pelo fungo Alternaria solani.' },
    { id: 'disease-02', nome: 'Requeima', descricao: 'Causada pelo oomiceto Phytophthora infestans.' },
    { id: 'disease-03', nome: 'Saudável', descricao: 'A folha não apresenta sinais de doenças.' },
    { id: 'disease-04', nome: 'Murcha Bacteriana', descricao: 'Causada pela bactéria Ralstonia solanacearum.' },
    { id: 'disease-05', nome: 'Infecção Viral', descricao: 'Causada por vários tipos de vírus da batata.' },
];

// Empty initial analyses to allow user01 to create fresh history
export const MOCK_ANALYSES: Analysis[] = [];

export const MOCK_LOGS: SystemLog[] = [
    { id: 'log-1', user_id: 'admin-01', username: 'admin', acao: 'LOGIN_SUCCESS', detalhes: { from: 'dashboard' }, ip: '192.168.1.1', created_at: new Date().toISOString() },
    { id: 'log-2', user_id: 'user-01', username: 'user01', acao: 'LOGIN_SUCCESS', detalhes: { from: 'web' }, ip: '201.45.33.12', created_at: new Date(Date.now() - 3600000).toISOString() },
];
