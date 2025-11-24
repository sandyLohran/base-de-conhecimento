import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getKnowledgeItemById, deleteKnowledgeItem } from '../services/storageService';
import { KnowledgeItem, AssetType, Criticality } from '../types';
import { 
  ArrowLeft, Edit, Trash2, ExternalLink, Calendar, User, 
  ShieldAlert, Database, FileSpreadsheet, MonitorPlay, 
  Layers, AlertTriangle, Link as LinkIcon
} from 'lucide-react';

export const ItemDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<KnowledgeItem | undefined>(undefined);

  useEffect(() => {
    const loadItem = async () => {
      if (id) {
        const found = await getKnowledgeItemById(id);
        if (found) {
          setItem(found);
        } else {
          navigate('/list');
        }
      }
    };
    loadItem();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (item && window.confirm("Tem certeza que deseja excluir permanentemente este registro?")) {
      await deleteKnowledgeItem(item.id);
      navigate('/list');
    }
  };

  if (!item) return <div className="p-8 text-center">Carregando...</div>;

  const isPBI = item.type === AssetType.POWER_BI;
  const isApp = item.type === AssetType.POWER_APPS;

  const getCriticalityBadge = (crit: Criticality) => {
    switch(crit) {
      case Criticality.HIGH: return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full font-bold text-sm flex items-center gap-1 border border-red-200"><ShieldAlert size={14}/> Alta Criticidade</span>
      case Criticality.MEDIUM: return <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full font-medium text-sm border border-orange-200">Média Criticidade</span>
      case Criticality.LOW: return <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium text-sm border border-green-200">Baixa Criticidade</span>
      default: return null;
    }
  }

  const getTypeColor = (type: AssetType) => {
      switch (type) {
        case AssetType.POWER_BI: return 'border-yellow-400 bg-yellow-50';
        case AssetType.POWER_APPS: return 'border-purple-400 bg-purple-50';
        default: return 'border-blue-400 bg-blue-50';
      }
  }

  return (
    <div className="max-w-5xl mx-auto pb-20 space-y-6">
      
      {/* Action Header */}
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => navigate('/list')} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors font-medium">
          <ArrowLeft size={20} /> Voltar para lista
        </button>
        <div className="flex gap-3">
          <button 
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
          >
            <Trash2 size={18} /> Excluir
          </button>
          <button 
            onClick={() => navigate(`/edit/${item.id}`)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm"
          >
            <Edit size={18} /> Editar Registro
          </button>
        </div>
      </div>

      {/* Main Title Card */}
      <div className={`p-6 rounded-2xl border-l-8 shadow-sm ${getTypeColor(item.type)} bg-white`}>
        <div className="flex justify-between items-start mb-4">
           <div>
              <div className="flex items-center gap-3 mb-2">
                 <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">{item.type}</span>
                 {getCriticalityBadge(item.criticality)}
              </div>
              <h1 className="text-3xl font-bold text-slate-800">{item.title}</h1>
           </div>
           {item.locationUrl && (
             <a href={item.locationUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-white border border-slate-200 hover:border-blue-300 text-blue-600 px-4 py-2 rounded-lg transition-colors shadow-sm">
                <ExternalLink size={16} /> Acessar
             </a>
           )}
        </div>
        
        <p className="text-lg text-slate-600 leading-relaxed mb-6">{item.description}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-200/60">
           <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><User size={20}/></div>
              <div>
                 <p className="text-xs text-slate-400 font-semibold uppercase">Principal Stakeholder</p>
                 <p className="font-medium text-slate-700">{item.businessOwner || 'Não informado'}</p>
              </div>
           </div>
           <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-100 rounded-lg text-slate-500"><Calendar size={20}/></div>
              <div>
                 <p className="text-xs text-slate-400 font-semibold uppercase">Última Atualização</p>
                 <p className="font-medium text-slate-700">{new Date(item.updatedAt).toLocaleDateString()}</p>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Column Left: Technical Details */}
          <div className="lg:col-span-2 space-y-6">
              
              {/* Power BI Specifics */}
              {isPBI && (
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2">
                        <FileSpreadsheet className="text-yellow-600" size={20}/> Especificações Técnicas (Power BI)
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                        <div>
                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Nome do Relatório (Service)</p>
                            <p className="text-slate-800 font-medium">{item.pbiReportName || '-'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Workspace</p>
                            <p className="text-slate-800 font-medium">{item.pbiWorkspace || '-'}</p>
                        </div>
                         <div>
                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Nome do Arquivo .PBIX</p>
                            <p className="text-slate-800 font-medium">{item.pbiFileName || '-'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Caminho / Localização Arquivo</p>
                            <p className="text-slate-800 font-medium text-sm break-all">{item.pbiFilePath || '-'}</p>
                        </div>
                        
                        <div className="md:col-span-2 border-t pt-4 mt-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Gateway</p>
                                    <p className="text-slate-800 font-medium">
                                        {item.pbiGatewayRequired === 'Sim' ? (
                                            <span className="text-orange-600 font-bold">Sim: {item.pbiGatewayName}</span>
                                        ) : 'Não Requerido'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Tipo Atualização</p>
                                    <p className="text-slate-800 font-medium">{item.pbiUpdateType || '-'}</p>
                                </div>
                            </div>
                        </div>

                         {item.pbiExcelColors && (
                             <div className="md:col-span-2 bg-yellow-50 p-3 rounded border border-yellow-100">
                                <p className="text-xs text-yellow-700 font-bold uppercase mb-1">Regras de Cores (Excel)</p>
                                <p className="text-sm text-yellow-900">{item.pbiExcelColors}</p>
                             </div>
                         )}
                    </div>
                </div>
              )}

              {/* Power Apps Specifics */}
              {isApp && (
                 <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2">
                        <MonitorPlay className="text-purple-600" size={20}/> Especificações Técnicas (Power Apps)
                    </h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                        <div>
                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Tipo do App</p>
                            <p className="text-slate-800 font-medium">{item.appType || '-'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Ambiente</p>
                            <p className="text-slate-800 font-medium">{item.appEnvironment || '-'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Base Principal</p>
                            <p className="text-slate-800 font-medium">{item.appMainDatabase || '-'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 font-bold uppercase mb-1">Tabela / Lista</p>
                            <p className="text-slate-800 font-medium">{item.appTableName || '-'}</p>
                        </div>
                        {item.appLinkedFlows && (
                            <div className="md:col-span-2 bg-purple-50 p-3 rounded border border-purple-100">
                                <p className="text-xs text-purple-700 font-bold uppercase mb-1">Fluxos Vinculados (Automate)</p>
                                <p className="text-sm text-purple-900 whitespace-pre-wrap">{item.appLinkedFlows}</p>
                            </div>
                        )}
                     </div>
                 </div>
              )}

              {/* Data Sources Details (Detailed Table for PBI or Text for others) */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2">
                    <Database className="text-blue-500" size={20}/> Fontes de Dados e Conexões
                  </h3>
                  
                  {isPBI && item.pbiDataSources && item.pbiDataSources.length > 0 ? (
                      <div className="overflow-hidden rounded-lg border border-slate-200">
                          <table className="w-full text-sm text-left">
                              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                                  <tr>
                                      <th className="p-3">Nome da Base</th>
                                      <th className="p-3">Tipo</th>
                                      <th className="p-3">Caminho</th>
                                      <th className="p-3">Detalhes</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                  {item.pbiDataSources.map((ds) => (
                                      <tr key={ds.id} className="hover:bg-slate-50">
                                          <td className="p-3 font-medium align-top">{ds.name}</td>
                                          <td className="p-3 align-top"><span className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded border border-blue-100">{ds.type}</span></td>
                                          <td className="p-3 align-top font-mono text-xs text-slate-500 break-all max-w-[200px]">{ds.path}</td>
                                          <td className="p-3 align-top text-xs space-y-1">
                                              <p><strong>Método:</strong> {ds.updateMethod}</p>
                                              {ds.sourceOwner && <p><strong>Resp:</strong> {ds.sourceOwner}</p>}
                                              {ds.observations && <p className="text-slate-500 italic mt-1">{ds.observations}</p>}
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  ) : (
                      <div className="p-4 bg-slate-50 rounded text-slate-700 whitespace-pre-wrap">
                          {item.dataSources || 'Nenhuma informação detalhada de fontes de dados.'}
                      </div>
                  )}
              </div>
          </div>

          {/* Column Right: Troubleshooting & Metadata */}
          <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-orange-200 shadow-sm">
                 <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2">
                    <AlertTriangle className="text-orange-500" size={20}/> Cenários de Erro
                 </h3>
                 <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 text-slate-800 whitespace-pre-wrap text-sm leading-relaxed">
                     {item.troubleshooting || 'Nenhum cenário de erro comum registrado.'}
                 </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                 <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 border-b pb-2">
                    <Layers className="text-slate-400" size={20}/> Metadados
                 </h3>
                 <div className="space-y-3 text-sm">
                    <div>
                        <p className="text-slate-500">ID do Registro</p>
                        <p className="font-mono text-xs text-slate-400 break-all">{item.id}</p>
                    </div>
                    <div>
                        <p className="text-slate-500">Criado em</p>
                        <p className="font-medium">{new Date(item.createdAt).toLocaleString()}</p>
                    </div>
                     <div>
                        <p className="text-slate-500">Tags</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                            {item.tags && item.tags.length > 0 ? item.tags.map(t => (
                                <span key={t} className="bg-slate-100 px-2 py-1 rounded text-xs">{t}</span>
                            )) : <span className="text-slate-400 italic">Sem tags</span>}
                        </div>
                    </div>
                 </div>
              </div>
          </div>
      </div>
    </div>
  );
};