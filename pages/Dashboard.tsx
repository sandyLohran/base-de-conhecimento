import React, { useEffect, useState } from 'react';
import { getKnowledgeBase, exportData } from '../services/storageService';
import { KnowledgeItem, AssetType } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { FileText, Database, ShieldAlert, Download } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [items, setItems] = useState<KnowledgeItem[]>([]);

  useEffect(() => {
    const fetchData = async () => {
        const data = await getKnowledgeBase();
        setItems(data);
    };
    fetchData();
  }, []);

  const handleDownload = async () => {
    const jsonString = await exportData();
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `knowledge-base-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Process data for charts
  const typeCount = items.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.keys(typeCount).map(key => ({
    name: key,
    value: typeCount[key]
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Visão Geral</h2>
          <p className="text-slate-500">Resumo da transferência de conhecimento</p>
        </div>
        <button 
          onClick={handleDownload}
          className="flex items-center gap-2 bg-slate-200 hover:bg-slate-300 text-slate-800 px-4 py-2 rounded-lg transition-colors font-medium"
        >
          <Download size={18} />
          Exportar JSON
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total de Ativos</p>
            <p className="text-2xl font-bold text-slate-800">{items.length}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-lg">
            <Database size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Fontes de Dados</p>
            <p className="text-2xl font-bold text-slate-800">
               {new Set(items.map(i => i.dataSources).filter(d => d.length > 5)).size}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
            <ShieldAlert size={24} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Pontos de Atenção</p>
            <p className="text-2xl font-bold text-slate-800">
                {items.filter(i => i.troubleshooting.length > 10).length}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Distribuição por Tipo</h3>
          {items.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
             <div className="h-full flex items-center justify-center text-slate-400">Nenhum dado cadastrado</div>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96 overflow-y-auto">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Registros Recentes</h3>
          <div className="space-y-4">
            {items.slice(-5).reverse().map(item => (
              <div key={item.id} className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 transition-all">
                <div className={`w-2 h-2 mt-2 rounded-full ${item.type === AssetType.POWER_BI ? 'bg-yellow-500' : 'bg-blue-500'}`} />
                <div>
                  <p className="font-medium text-slate-800">{item.title}</p>
                  <p className="text-sm text-slate-500">{item.type} • {new Date(item.updatedAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {items.length === 0 && <p className="text-slate-400 text-center mt-10">Cadastre um novo ativo para começar.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};