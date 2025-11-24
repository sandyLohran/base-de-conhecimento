import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getKnowledgeBase, deleteKnowledgeItem } from '../services/storageService';
import { KnowledgeItem, AssetType, Criticality } from '../types';
import { Trash2, ExternalLink, Search, Database, Smartphone, FileText, AlertCircle, ChevronDown, ChevronUp, Eye, Edit } from 'lucide-react';

export const KnowledgeList: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const data = await getKnowledgeBase();
    setItems(data);
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent card click
    if (window.confirm("Tem certeza que deseja excluir este item?")) {
      await deleteKnowledgeItem(id);
      loadItems();
    }
  };

  const handleEdit = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    navigate(`/edit/${id}`);
  };

  const handleView = (id: string) => {
    navigate(`/item/${id}`);
  };

  const toggleExpand = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
        newExpanded.delete(id);
    } else {
        newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  }

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) || 
                          (item.description && item.description.toLowerCase().includes(search.toLowerCase()));
    const matchesType = filterType === 'All' || item.type === filterType;
    return matchesSearch && matchesType;
  });

  const getIcon = (type: AssetType) => {
    switch (type) {
        case AssetType.POWER_BI: return <div className="p-3 bg-yellow-100 text-yellow-700 rounded-lg"><Database size={24} /></div>;
        case AssetType.POWER_APPS: return <div className="p-3 bg-purple-100 text-purple-700 rounded-lg"><Smartphone size={24} /></div>;
        default: return <div className="p-3 bg-slate-100 text-slate-700 rounded-lg"><FileText size={24} /></div>;
    }
  };

  const getCriticalityBadge = (crit: Criticality) => {
    switch(crit) {
      case Criticality.HIGH: return <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1"><AlertCircle size={10}/> Alta</span>
      case Criticality.MEDIUM: return <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full font-medium">Média</span>
      case Criticality.LOW: return <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">Baixa</span>
      default: return null;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-3xl font-bold text-slate-800">Base de Conhecimento</h2>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:flex-initial">
             <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
             <input 
               type="text" 
               placeholder="Buscar ativos..." 
               className="pl-10 p-2 border border-slate-300 rounded-lg w-full md:w-64 focus:ring-2 focus:ring-blue-500 outline-none"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
          </div>
          <select 
            className="p-2 border border-slate-300 rounded-lg bg-white outline-none"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">Todos os Tipos</option>
            {Object.values(AssetType).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredItems.length === 0 ? (
           <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
             <p className="text-slate-500 text-lg">Nenhum item encontrado.</p>
             <Link to="/new" className="text-blue-600 font-medium hover:underline mt-2 inline-block">Criar novo registro</Link>
           </div>
        ) : (
          filteredItems.map(item => (
            <div 
                key={item.id} 
                onClick={() => handleView(item.id)}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
            >
              <div className="flex justify-between items-start">
                <div className="flex gap-4 w-full">
                  {getIcon(item.type)}
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2 mb-1">
                           <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{item.title}</h3>
                           {getCriticalityBadge(item.criticality)}
                        </div>
                        
                        {/* Actions on List Item */}
                        <div className="flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                             <button 
                                onClick={(e) => handleEdit(e, item.id)}
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                                title="Editar"
                              >
                                <Edit size={16} />
                              </button>
                             <button 
                                onClick={(e) => handleDelete(e, item.id)}
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                title="Excluir"
                              >
                                <Trash2 size={16} />
                              </button>
                        </div>
                    </div>
                    
                    <p className="text-sm text-slate-500 mb-2">
                       {item.type} • {item.businessOwner ? `Stakeholder: ${item.businessOwner}` : 'Sem stakeholder'}
                    </p>
                    <p className="text-slate-600 text-sm line-clamp-2 mb-2">{item.description}</p>
                    
                    <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-3">
                         {item.pbiWorkspace && <span className="bg-slate-50 px-2 py-1 rounded"><strong>Workspace:</strong> {item.pbiWorkspace}</span>}
                         {item.appType && <span className="bg-slate-50 px-2 py-1 rounded"><strong>Tipo App:</strong> {item.appType}</span>}
                    </div>

                    {/* Exibição prévia de bases (se houver) */}
                    {item.pbiDataSources && item.pbiDataSources.length > 0 && (
                        <div className="mt-4 border-t pt-3">
                           <button 
                             onClick={(e) => toggleExpand(e, item.id)}
                             className="text-xs font-semibold text-blue-600 flex items-center gap-1 hover:underline"
                           >
                              {expandedItems.has(item.id) ? <ChevronUp size={12}/> : <ChevronDown size={12}/>} 
                              {item.pbiDataSources.length} Bases de Dados Mapeadas
                           </button>
                           
                           {expandedItems.has(item.id) && (
                               <div className="mt-2 border border-slate-100 rounded-lg overflow-hidden bg-slate-50/50" onClick={(e) => e.stopPropagation()}>
                                   <table className="w-full text-xs text-left">
                                       <tbody className="divide-y divide-slate-100">
                                            {item.pbiDataSources.map(ds => (
                                                <tr key={ds.id}>
                                                    <td className="p-2 font-medium text-slate-700">{ds.name}</td>
                                                    <td className="p-2 text-slate-500">{ds.type}</td>
                                                </tr>
                                            ))}
                                       </tbody>
                                   </table>
                               </div>
                           )}
                        </div>
                    )}
                    
                    <div className="mt-4 flex gap-2">
                         <button className="flex items-center gap-1 text-sm bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors font-medium">
                            <Eye size={14} /> Ver Detalhes
                         </button>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};