import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Database, Bot, Mic, LogOut } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold tracking-tight text-white">Base de <span className="text-blue-400">Conhecimento</span></h1>
          <p className="text-xs text-slate-400 mt-1">Transferência de Conhecimento</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavLink 
            to="/" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          
          <NavLink 
            to="/new" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <PlusCircle size={20} />
            Novo Registro
          </NavLink>
          
          <NavLink 
            to="/list" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <Database size={20} />
            Base de Dados
          </NavLink>

          <NavLink 
            to="/meetings" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <Mic size={20} />
            Notas de Reunião
          </NavLink>

          <NavLink 
            to="/ai-assistant" 
            className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-purple-600 text-white' : 'text-purple-200 hover:bg-purple-900/50'}`}
          >
            <Bot size={20} />
            Assistente IA
          </NavLink>
        </nav>

        <div className="p-4 border-t border-slate-700 space-y-4">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 w-full text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-sm"
          >
             <LogOut size={16} /> Sair
          </button>
          <div className="flex items-center gap-2 text-xs text-slate-500 px-4">
            <span>v1.2.0</span>
            <span>•</span>
            <span>SQLite</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b px-8 py-4 sticky top-0 z-10 md:hidden flex justify-between items-center">
            <h1 className="font-bold text-slate-800">Base de Conhecimento</h1>
             <button onClick={handleLogout} className="text-slate-500 hover:text-red-500"><LogOut size={20} /></button>
        </header>
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Nav Bottom */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-3 z-50">
        <NavLink to="/" className={({ isActive }) => `p-2 rounded ${isActive ? 'text-blue-600' : 'text-slate-500'}`}><LayoutDashboard /></NavLink>
        <NavLink to="/list" className={({ isActive }) => `p-2 rounded ${isActive ? 'text-blue-600' : 'text-slate-500'}`}><Database /></NavLink>
        <NavLink to="/meetings" className={({ isActive }) => `p-2 rounded ${isActive ? 'text-indigo-600' : 'text-slate-500'}`}><Mic /></NavLink>
        <NavLink to="/ai-assistant" className={({ isActive }) => `p-2 rounded ${isActive ? 'text-purple-600' : 'text-slate-500'}`}><Bot /></NavLink>
      </nav>
    </div>
  );
};