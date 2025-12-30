
import React from 'react';
import { Button } from './common';
import { ApiIcon } from './icons';
import { useLanguage } from '../contexts/LanguageContext';

export type ApiId = 'agritec' | 'agrofit' | 'bioinsumos' | 'plantannot' | 'respondeagro' | 'climapi' | 'smartsolos';

interface ApiDetailsViewProps {
  apiId: ApiId;
  onBack: () => void;
}

export const API_STORE_DATA: Record<ApiId, any> = {
  agritec: {
    title: "Agritec - v2",
    version: "v2",
    by: "Embrapa Agricultura Digital",
    updated: "14/Nov/2025",
    status: "PUBLISHED",
    bearer: "4097bceb-ce6c-3b52-a967-a941261eade4",
    description: "Recursos da API que fornece os dados climáticos em função do município, cultura, ciclo, tipo de solo e data de plantio.",
    sections: [
      {
        title: "Recursos Disponíveis",
        endpoints: [
          { method: "GET", path: "/zoneamento", desc: "Informa a melhor janela de plantio baseado no Zarc." },
          { method: "GET", path: "/produtividade", desc: "Estimativa de produtividade por local e cultura." },
          { method: "GET", path: "/municipios", desc: "Lista de municípios brasileiros e códigos IBGE." },
          { method: "GET", path: "/cultivares", desc: "Retorna a lista completa de cultivares." }
        ]
      }
    ]
  },
  agrofit: {
    title: "AGROFIT - v1",
    version: "v1",
    by: "Embrapa Agricultura Digital",
    updated: "14/Nov/2025",
    status: "PUBLISHED",
    bearer: "3b9b6972-8eac-364f-88a4-6f5c5fe64561",
    description: "Banco de dados oficial de produtos fitossanitários registrados e pragas.",
    sections: [
      {
        title: "Fitossanidade",
        endpoints: [
          { method: "GET", path: "/pragas", desc: "Identificação taxonômica de pragas agrícolas." },
          { method: "GET", path: "/produtos-formulados", desc: "Consulta de marcas comerciais registradas." },
          { method: "GET", path: "/ingredientes-ativos", desc: "Detalhes técnicos sobre ativos químicos." }
        ]
      }
    ]
  },
  bioinsumos: {
    title: "Bioinsumos - v2",
    version: "v2",
    by: "Embrapa Agricultura Digital",
    updated: "14/Nov/2025",
    status: "PUBLISHED",
    bearer: "3b9b6972-8eac-364f-88a4-6f5c5fe64561",
    description: "Catálogo nacional de inoculantes e produtos biológicos para agricultura sustentável.",
    sections: [
      {
        title: "Sustentabilidade",
        endpoints: [
          { method: "GET", path: "/produtos-biologicos", desc: "Alternativas biológicas para controle de pragas." },
          { method: "GET", path: "/inoculantes", desc: "Biofertilizantes e promoção de crescimento." }
        ]
      }
    ]
  },
  plantannot: {
    title: "PlantAnnot - v2",
    version: "v2",
    by: "Embrapa Agricultura Digital",
    updated: "14/Nov/2025",
    status: "PUBLISHED",
    bearer: "4097bceb-ce6c-3b52-a967-a941261eade4",
    description: "Anotação funcional genômica, expressão gênica e sequências científicas.",
    sections: [
      {
        title: "Biotecnologia",
        endpoints: [
          { method: "GET", path: "/feature/info/{id}", desc: "Informação detalhada sobre genes e proteínas." },
          { method: "GET", path: "/autocomplete", desc: "Busca semântica de termos genômicos." }
        ]
      }
    ]
  },
  respondeagro: {
    title: "RespondeAgro - v1",
    version: "v1",
    by: "Embrapa Agricultura Digital",
    updated: "14/Nov/2025",
    status: "PUBLISHED",
    bearer: "4097bceb-ce6c-3b52-a967-a941261eade4",
    description: "Sistema de perguntas e respostas baseado em livros técnicos da Embrapa.",
    sections: [
      {
        title: "Conhecimento",
        endpoints: [
          { method: "GET", path: "/_doc/{id}", desc: "Busca por conteúdo técnico curado." },
          { method: "POST", path: "/_search/template", desc: "Mecanismo de busca avançado." }
        ]
      }
    ]
  },
  climapi: {
    title: "ClimAPI - v1",
    version: "v1",
    by: "Embrapa Agricultura Digital",
    updated: "14/Nov/2025",
    status: "PUBLISHED",
    bearer: "d14d2534-6c99-3330-8c48-94e1a47b094d",
    description: "Previsão do tempo baseada em modelos meteorológicos globais (GFS).",
    sections: [
      {
        title: "Meteorologia",
        endpoints: [
          { method: "GET", path: "/ncep-gfs", desc: "Lista de variáveis meteorológicas disponíveis." },
          { method: "GET", path: "/ncep-gfs/{data}/{lon}/{lat}", desc: "Dados de previsão local." }
        ]
      }
    ]
  },
  smartsolos: {
    title: "SmartSolosExpert - v1",
    version: "v1",
    by: "Embrapa Agricultura Digital",
    updated: "14/Nov/2025",
    status: "PUBLISHED",
    bearer: "d14d2534-6c99-3330-8c48-94e1a47b094d",
    description: "Classificação automatizada de perfis de solo via IA.",
    sections: [
      {
        title: "Pedologia",
        endpoints: [
          { method: "POST", path: "/classification", desc: "Realiza a classificação de solo via perfil JSON." }
        ]
      }
    ]
  }
};

const ApiDetailsView: React.FC<ApiDetailsViewProps> = ({ apiId, onBack }) => {
  const data = API_STORE_DATA[apiId];
  const { t } = useLanguage();

  if (!data) return <div>API not found.</div>;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
      <div className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span>API Store</span>
          <span>/</span>
          <span className="text-emerald-600 dark:text-emerald-400">{data.title}</span>
        </div>
        <Button onClick={onBack} variant="secondary" className="text-xs py-1 px-3">Voltar</Button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
        <div className="flex flex-col md:flex-row gap-6 mb-8 border-b border-slate-100 dark:border-slate-800 pb-8">
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center border border-emerald-200 dark:border-emerald-800 flex-shrink-0 shadow-inner">
             <ApiIcon className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">{data.title}</h1>
            <div className="flex gap-4 text-[10px] uppercase font-bold tracking-widest text-slate-400">
              <span>Versão: {data.version}</span>
              <span>•</span>
              <span>Status: <span className="text-green-500">{data.status}</span></span>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-xs">
             <h3 className="text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
               <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
               Authentication (Bearer)
             </h3>
             <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-700 break-all text-emerald-600">
               {data.bearer}
             </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{data.description}</p>

          {data.sections.map((section: any, idx: number) => (
            <div key={idx} className="space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-3">
                {section.title}
                <span className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></span>
              </h2>
              <div className="space-y-3">
                {section.endpoints.map((ep: any, epIdx: number) => (
                  <div key={epIdx} className="flex flex-col sm:flex-row sm:items-center bg-white dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden hover:border-emerald-500 transition-colors shadow-sm">
                    <div className={`px-4 py-3 text-xs font-black w-24 text-center ${ep.method === 'GET' ? 'bg-blue-500 text-white' : 'bg-emerald-500 text-white'}`}>
                      {ep.method}
                    </div>
                    <div className="px-4 py-3 flex-1 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {ep.path}
                    </div>
                    <div className="px-4 py-3 sm:border-l border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 max-w-sm">
                      {ep.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ApiDetailsView;
