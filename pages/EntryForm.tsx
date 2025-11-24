import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AssetType, Criticality, KnowledgeItem, DataSourceDetail } from '../types';
import { saveKnowledgeItem, getKnowledgeItemById } from '../services/storageService';
import { Save, Layers, Database, AlertTriangle, MonitorPlay, FileSpreadsheet, Plus, Trash2, Table, Pencil, X, ArrowLeft, Loader2 } from 'lucide-react';

export const EntryForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Check if we are in edit mode
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<Partial<KnowledgeItem>>({
    type: AssetType.POWER_BI,
    criticality: Criticality.MEDIUM,
    tags: []
  });

  // State specific for the Data Source dynamic list
  const [dataSourcesList, setDataSourcesList] = useState<DataSourceDetail[]>([]);
  const [editingSourceId, setEditingSourceId] = useState<string | null>(null);
  const [tempSource, setTempSource] = useState<Partial<DataSourceDetail>>({
    name: '',
    type: 'Excel',
    path: '',
    updateMethod: 'Manual',
    sourceOwner: '',
    observations: ''
  });

  // Load data if ID exists (Edit Mode)
  useEffect(() => {
    const loadItem = async () => {
      if (id) {
        try {
          const itemToEdit = await getKnowledgeItemById(id);
          if (itemToEdit) {
            setFormData(itemToEdit);
            if (itemToEdit.pbiDataSources) {
              setDataSourcesList(itemToEdit.pbiDataSources);
            }
          } else {
            alert("Registro não encontrado.");
            navigate('/list');
          }
        } catch (error) {
          console.error("Erro ao carregar item:", error);
          alert("Erro ao carregar o registro.");
        }
      }
    };
    loadItem();
  }, [id, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handlers for the dynamic source list
  const handleTempSourceChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTempSource(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveDataSource = () => {
    if (!tempSource.name || !tempSource.path) {
      alert("Para salvar uma base, preencha pelo menos o Nome e o Caminho.");
      return;
    }

    if (editingSourceId) {
      // Update existing
      setDataSourcesList(prev => prev.map(item => 
        item.id === editingSourceId 
          ? { ...item, ...tempSource } as DataSourceDetail 
          : item
      ));
      setEditingSourceId(null);
    } else {
      // Add new
      const newSource: DataSourceDetail = {
        id: crypto.randomUUID(),
        name: tempSource.name!,
        type: tempSource.type || 'Excel',
        path: tempSource.path!,
        updateMethod: tempSource.updateMethod || 'Manual',
        sourceOwner: tempSource.sourceOwner || '',
        observations: tempSource.observations || ''
      };
      setDataSourcesList(prev => [...prev, newSource]);
    }

    // Reset temp form
    setTempSource({
      name: '',
      type: 'Excel',
      path: '',
      updateMethod: 'Manual',
      sourceOwner: '',
      observations: ''
    });
  };

  const startEditingSource = (source: DataSourceDetail) => {
    setTempSource(source);
    setEditingSourceId(source.id);
  };

  const cancelEditingSource = () => {
    setTempSource({
      name: '',
      type: 'Excel',
      path: '',
      updateMethod: 'Manual',
      sourceOwner: '',
      observations: ''
    });
    setEditingSourceId(null);
  };

  const removeDataSource = (id: string) => {
    if (editingSourceId === id) {
      cancelEditingSource();
    }
    setDataSourcesList(prev => prev.filter(item => item.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.type) {
      alert("Por favor preencha os campos obrigatórios");
      return;
    }

    setIsSubmitting(true);

    try {
      const newItem: KnowledgeItem = {
        // Keep ID if editing, or create new
        id: id || crypto.randomUUID(),
        title: formData.title!,
        type: formData.type as AssetType,
        criticality: formData.criticality as Criticality || Criticality.MEDIUM,
        description: formData.description || '',
        locationUrl: formData.locationUrl || '',
        technicalOwner: formData.technicalOwner || '',
        businessOwner: formData.businessOwner || '',
        dataSources: formData.dataSources || '',
        troubleshooting: formData.troubleshooting || '',
        tags: formData.tags || [],
        // Keep creation date if editing, or set new
        createdAt: formData.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),

        // PBI
        pbiWorkspace: formData.pbiWorkspace,
        pbiReportName: formData.pbiReportName,
        pbiFilePath: formData.pbiFilePath,
        pbiFileName: formData.pbiFileName,
        pbiUpdateType: formData.pbiUpdateType,
        pbiGatewayRequired: formData.pbiGatewayRequired,
        pbiGatewayName: formData.pbiGatewayName,
        pbiExcelColors: formData.pbiExcelColors,
        pbiDataSources: dataSourcesList, // Saving the list

        // Apps
        appType: formData.appType,
        appMainDatabase: formData.appMainDatabase,
        appTableName: formData.appTableName,
        appEnvironment: formData.appEnvironment,
        appLinkedFlows: formData.appLinkedFlows,
      };

      await saveKnowledgeItem(newItem);
      navigate(id ? `/item/${id}` : '/list');
    } catch (error) {
      console.error("Erro ao salvar:", error);
      alert("Ocorreu um erro ao salvar o registro. Verifique o console para mais detalhes.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPBI = formData.type === AssetType.POWER_BI;
  const isApp = formData.type === AssetType.POWER_APPS;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
           <ArrowLeft size={20} />
        </button>
        <div className="p-2 bg-blue-600 text-white rounded-lg shadow-sm">
            <Save size={24} />
        </div>
        <div>
            <h2 className="text-2xl font-bold text-slate-900">{id ? 'Editar Registro' : 'Novo Registro de Ativo'}</h2>
            <p className="text-slate-500">{id ? 'Atualize as informações do ativo.' : 'Preencha os dados técnicos para a base de conhecimento.'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. Cabeçalho Geral (Identificação) */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Layers size={20} className="text-blue-500"/> Identificação do Ativo
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Linha 1 */}
            <div className="md:col-span-4 space-y-1">
              <label className="text-sm font-semibold text-slate-700">Nome do Ativo *</label>
              <input type="text" name="title" value={formData.title || ''} required className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Nome exato" onChange={handleChange} />
            </div>
            
            <div className="md:col-span-3 space-y-1">
              <label className="text-sm font-semibold text-slate-700">Tipo *</label>
              <select name="type" className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none" onChange={handleChange} value={formData.type}>
                {Object.values(AssetType).map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="text-sm font-semibold text-slate-700">Criticidade</label>
              <select name="criticality" className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none" onChange={handleChange} value={formData.criticality}>
                {Object.values(Criticality).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="md:col-span-3 space-y-1">
              <label className="text-sm font-semibold text-slate-700">Principal Stakeholder</label>
              <input type="text" name="businessOwner" value={formData.businessOwner || ''} className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Área ou Pessoa" onChange={handleChange} />
            </div>

            {/* Linha 2 */}
            <div className="md:col-span-12 space-y-1">
              <label className="text-sm font-semibold text-slate-700">Link de Acesso</label>
              <input type="text" name="locationUrl" value={formData.locationUrl || ''} className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="URL do relatório ou app" onChange={handleChange} />
            </div>
             <div className="md:col-span-12 space-y-1">
              <label className="text-sm font-semibold text-slate-700">Descrição/Objetivo</label>
              <textarea name="description" value={formData.description || ''} rows={2} className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Para que serve este ativo?" onChange={handleChange} />
            </div>
          </div>
        </section>

        {/* 2. Seção Específica POWER BI */}
        {isPBI && (
          <section className="bg-yellow-50/50 p-6 rounded-xl shadow-sm border border-yellow-200">
             <h3 className="text-lg font-bold text-yellow-800 mb-4 flex items-center gap-2">
                <FileSpreadsheet size={20} className="text-yellow-600"/> Detalhes Power BI
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                
                {/* Armazenamento */}
                <div className="space-y-4 border-r border-yellow-200 pr-4">
                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Arquivo e Workspace</h4>
                    
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Caminho onde está armazenado (PBIX)</label>
                        <input type="text" name="pbiFilePath" value={formData.pbiFilePath || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-yellow-500 outline-none" placeholder="Ex: SharePoint > TI > Projetos..." onChange={handleChange} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Nome completo do arquivo</label>
                        <input type="text" name="pbiFileName" value={formData.pbiFileName || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-yellow-500 outline-none" placeholder="Nome.pbix" onChange={handleChange} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-700">Nome do Relatório (Service)</label>
                            <input type="text" name="pbiReportName" value={formData.pbiReportName || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-yellow-500 outline-none" onChange={handleChange} />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-slate-700">Workspace</label>
                            <input type="text" name="pbiWorkspace" value={formData.pbiWorkspace || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-yellow-500 outline-none" onChange={handleChange} />
                        </div>
                    </div>
                </div>

                {/* Atualização e Gateway */}
                <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Configuração de Atualização</h4>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Tipo de Atualização (Dataset)</label>
                        <select name="pbiUpdateType" value={formData.pbiUpdateType || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-yellow-500 outline-none" onChange={handleChange}>
                            <option value="">Selecione...</option>
                            <option value="Incremental">Incremental</option>
                            <option value="Substituição Total (Full)">Substituição Total</option>
                            <option value="Live Connection">Live Connection</option>
                        </select>
                    </div>

                    <div className="bg-white p-3 rounded border border-yellow-100 space-y-2">
                        <div className="flex items-center gap-4">
                            <label className="text-xs font-semibold text-slate-700">Necessita Gateway?</label>
                            <div className="flex gap-4">
                                <label className="inline-flex items-center text-sm"><input type="radio" name="pbiGatewayRequired" value="Sim" checked={formData.pbiGatewayRequired === 'Sim'} onChange={handleChange} className="mr-1"/> Sim</label>
                                <label className="inline-flex items-center text-sm"><input type="radio" name="pbiGatewayRequired" value="Não" checked={formData.pbiGatewayRequired === 'Não'} onChange={handleChange} className="mr-1"/> Não</label>
                            </div>
                        </div>
                        {formData.pbiGatewayRequired === 'Sim' && (
                             <input type="text" name="pbiGatewayName" value={formData.pbiGatewayName || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm mt-2 focus:ring-2 focus:ring-yellow-500 outline-none" placeholder="Qual o nome do Gateway/Cluster?" onChange={handleChange} />
                        )}
                    </div>

                    <div className="space-y-1">
                         <label className="text-xs font-semibold text-slate-700">Regra de Cores (Se Excel)</label>
                         <textarea name="pbiExcelColors" value={formData.pbiExcelColors || ''} rows={2} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-yellow-500 outline-none" placeholder="Cor das colunas que devem ser atualizadas? Cor automáticas?" onChange={handleChange} />
                    </div>
                </div>
            </div>

            {/* DETALHAMENTO DAS BASES - NOVA SEÇÃO */}
            <div className="bg-white rounded-lg border border-yellow-200 p-4">
              <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Table size={16} className="text-slate-500"/> Detalhamento de Fontes de Dados (Bases)
              </h4>
              <p className="text-xs text-slate-500 mb-4">Adicione cada base de dados utilizada por este relatório individualmente.</p>

              {/* Form to add new Source */}
              <div className={`grid grid-cols-1 md:grid-cols-12 gap-3 mb-4 p-4 rounded border ${editingSourceId ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-100'}`}>
                <div className="md:col-span-8">
                   <label className="text-[10px] font-bold text-slate-500 uppercase">Nome da Base *</label>
                   <input 
                      type="text" 
                      name="name" 
                      value={tempSource.name} 
                      onChange={handleTempSourceChange}
                      className="w-full p-2 border border-slate-300 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="Ex: Base Vendas 2024"
                    />
                </div>
                <div className="md:col-span-4">
                   <label className="text-[10px] font-bold text-slate-500 uppercase">Tipo *</label>
                   <select 
                      name="type" 
                      value={tempSource.type}
                      onChange={handleTempSourceChange}
                      className="w-full p-2 border border-slate-300 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="Excel">Excel</option>
                      <option value="CSV">CSV</option>
                      <option value="SharePoint List">SharePoint List</option>
                      <option value="SharePoint Folder">SharePoint Folder</option>
                      <option value="SQL Server">SQL Server</option>
                      <option value="Dataverse">Dataverse</option>
                      <option value="Web/API">Web/API</option>
                    </select>
                </div>
                
                {/* Full width Path */}
                <div className="md:col-span-12">
                   <label className="text-[10px] font-bold text-slate-500 uppercase">Caminho / URL *</label>
                   <input 
                      type="text" 
                      name="path" 
                      value={tempSource.path}
                      onChange={handleTempSourceChange}
                      className="w-full p-2 border border-slate-300 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="Caminho completo ou Connection String"
                    />
                </div>

                {/* Method and Owner (Long) */}
                <div className="md:col-span-4">
                   <label className="text-[10px] font-bold text-slate-500 uppercase">Método Atualização</label>
                   <input 
                      type="text" 
                      name="updateMethod" 
                      value={tempSource.updateMethod}
                      onChange={handleTempSourceChange}
                      className="w-full p-2 border border-slate-300 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="Ex: Manual, Auto"
                    />
                </div>
                <div className="md:col-span-8">
                   <label className="text-[10px] font-bold text-slate-500 uppercase">Responsável / Origem</label>
                   <textarea
                      name="sourceOwner" 
                      rows={2}
                      value={tempSource.sourceOwner}
                      onChange={handleTempSourceChange}
                      className="w-full p-2 border border-slate-300 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                      placeholder="Quem atualiza/envia?"
                    />
                </div>

                {/* Observations (Long) */}
                <div className="md:col-span-12">
                   <label className="text-[10px] font-bold text-slate-500 uppercase">Observações Complementares</label>
                   <textarea 
                      name="observations" 
                      rows={3}
                      value={tempSource.observations}
                      onChange={handleTempSourceChange}
                      className="w-full p-2 border border-slate-300 rounded text-xs bg-white focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="Detalhes extras sobre esta base específica..."
                    />
                </div>
                
                {/* Button Bottom Full Width */}
                <div className="md:col-span-12 pt-2 flex gap-2">
                    {editingSourceId ? (
                      <>
                        <button 
                          type="button" 
                          onClick={cancelEditingSource}
                          className="flex-1 flex items-center justify-center gap-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 rounded-lg transition-colors shadow-sm"
                        >
                          <X size={16} /> Cancelar
                        </button>
                        <button 
                          type="button" 
                          onClick={handleSaveDataSource}
                          className="flex-[2] flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors shadow-sm"
                        >
                          <Save size={16} /> Salvar Alterações
                        </button>
                      </>
                    ) : (
                      <button 
                        type="button" 
                        onClick={handleSaveDataSource}
                        className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-colors shadow-sm"
                      >
                        <Plus size={16} /> Adicionar Base
                      </button>
                    )}
                </div>
              </div>

              {/* List of added sources */}
              {dataSourcesList.length > 0 ? (
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-2">Nome</th>
                        <th className="p-2">Tipo</th>
                        <th className="p-2">Caminho</th>
                        <th className="p-2">Resp./Origem</th>
                        <th className="p-2">Método</th>
                        <th className="p-2 text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dataSourcesList.map((source) => (
                        <tr key={source.id} className={`hover:bg-slate-50 ${editingSourceId === source.id ? 'bg-blue-50/50' : ''}`}>
                          <td className="p-2 font-medium">{source.name}</td>
                          <td className="p-2"><span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-100">{source.type}</span></td>
                          <td className="p-2 font-mono text-slate-500 truncate max-w-[150px]" title={source.path}>{source.path}</td>
                          <td className="p-2">{source.sourceOwner || '-'}</td>
                          <td className="p-2">{source.updateMethod}</td>
                          <td className="p-2 text-center flex items-center justify-center gap-2">
                             <button 
                              type="button" 
                              onClick={() => startEditingSource(source)}
                              disabled={editingSourceId !== null}
                              className={`text-blue-400 hover:text-blue-600 transition-colors ${editingSourceId !== null ? 'opacity-30 cursor-not-allowed' : ''}`}
                              title="Editar"
                            >
                              <Pencil size={14} />
                            </button>
                            <button 
                              type="button" 
                              onClick={() => removeDataSource(source.id)}
                              className="text-red-400 hover:text-red-600 transition-colors"
                              title="Remover"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-4 text-slate-400 text-xs italic bg-slate-50/50 rounded border border-dashed border-slate-200">
                  Nenhuma base adicionada ainda. Use o formulário acima para incluir.
                </div>
              )}

            </div>
          </section>
        )}

        {/* 3. Seção Específica POWER APPS */}
        {isApp && (
          <section className="bg-purple-50/50 p-6 rounded-xl shadow-sm border border-purple-200">
            <h3 className="text-lg font-bold text-purple-800 mb-4 flex items-center gap-2">
                <MonitorPlay size={20} className="text-purple-600"/> Detalhes Power Apps
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Tipo do App</label>
                         <select name="appType" value={formData.appType || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-purple-500 outline-none" onChange={handleChange}>
                            <option value="">Selecione...</option>
                            <option value="Canvas">Canvas (Tela)</option>
                            <option value="Model-Driven">Model-Driven</option>
                            <option value="Page">Page</option>
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Ambiente / Localização</label>
                        <input type="text" name="appEnvironment" value={formData.appEnvironment || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Default, Prod, Site do SharePoint..." onChange={handleChange} />
                    </div>
                     <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Fluxos Vinculados (Power Automate)</label>
                         <textarea name="appLinkedFlows" value={formData.appLinkedFlows || ''} rows={3} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Liste os nomes dos fluxos que este app dispara" onChange={handleChange} />
                    </div>
                </div>

                <div className="space-y-3">
                     <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Dados e Tabelas</h4>
                     <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Base de Dados Principal</label>
                         <select name="appMainDatabase" value={formData.appMainDatabase || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-purple-500 outline-none" onChange={handleChange}>
                            <option value="">Selecione...</option>
                            <option value="SharePoint List">SharePoint List</option>
                            <option value="Dataverse">Dataverse</option>
                            <option value="SQL Server">SQL Server</option>
                            <option value="Excel Online">Excel Online</option>
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">Nome da Tabela/Lista (Nome Exato)</label>
                        <input type="text" name="appTableName" value={formData.appTableName || ''} className="w-full p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-purple-500 outline-none" placeholder="Ex: Tbl_Clientes" onChange={handleChange} />
                    </div>
                </div>
            </div>
          </section>
        )}

        {/* 4. Detalhes Técnicos Comuns (Base e Erros) */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
             <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Database size={20} className="text-slate-500"/> Outras Observações e Troubleshooting
            </h3>
            
            <div className="space-y-4">
                 {!isPBI && (
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-slate-700">Bases (Fontes de Dados)</label>
                        <textarea 
                            name="dataSources"
                            value={formData.dataSources || ''} 
                            rows={3} 
                            className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none" 
                            placeholder="Descreva detalhadamente todas as origens..."
                            onChange={handleChange}
                        />
                    </div>
                 )}

                <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 text-orange-700">
                        <AlertTriangle size={16}/> Cenários de Erro Comuns
                    </label>
                    <textarea 
                        name="troubleshooting"
                        value={formData.troubleshooting || ''} 
                        rows={4} 
                        className="w-full p-2 border border-orange-200 rounded bg-white focus:ring-2 focus:ring-orange-500 outline-none" 
                        placeholder="O que costuma dar errado? Se a carga falhar, o que verificar primeiro?"
                        onChange={handleChange}
                    />
                </div>
            </div>
        </section>

        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
          >
            {isSubmitting && <Loader2 size={18} className="animate-spin" />}
            {id ? 'Atualizar Registro' : 'Salvar Registro'}
          </button>
        </div>
      </form>
    </div>
  );
};