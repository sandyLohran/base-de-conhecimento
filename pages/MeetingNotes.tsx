import React, { useState, useEffect } from 'react';
import { getMeetingNotes, saveMeetingNote, deleteMeetingNote } from '../services/storageService';
import { MeetingSummary } from '../types';
import { Mic, Save, Trash2, Calendar, Users, FileText, Plus, X, Edit2 } from 'lucide-react';

export const MeetingNotes: React.FC = () => {
  const [notes, setNotes] = useState<MeetingSummary[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form State
  const [currentNote, setCurrentNote] = useState<Partial<MeetingSummary>>({
    title: '',
    date: new Date().toISOString().split('T')[0],
    attendees: '',
    content: ''
  });

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    const loaded = await getMeetingNotes();
    // Sort by date desc (although query already does it, good for safety)
    setNotes(loaded);
  };

  const handleEdit = (note: MeetingSummary) => {
    setCurrentNote(note);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Excluir esta anotação?')) {
      await deleteMeetingNote(id);
      loadNotes();
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setCurrentNote({
      title: '',
      date: new Date().toISOString().split('T')[0],
      attendees: '',
      content: ''
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentNote.title || !currentNote.content) return;

    const newNote: MeetingSummary = {
      id: currentNote.id || crypto.randomUUID(),
      title: currentNote.title!,
      date: currentNote.date || new Date().toISOString().split('T')[0],
      attendees: currentNote.attendees || '',
      content: currentNote.content!,
      createdAt: currentNote.createdAt || Date.now()
    };

    await saveMeetingNote(newNote);
    loadNotes();
    handleCancel();
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Notas de Reunião</h2>
          <p className="text-slate-500">Registre resumos de conversas e orientações verbais.</p>
        </div>
        {!isEditing && (
            <button 
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
                <Plus size={20} /> Nova Anotação
            </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form (Visible when editing or adding) */}
        {isEditing && (
            <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-xl border border-blue-200 shadow-lg sticky top-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        {currentNote.id ? <Edit2 size={18} className="text-blue-500"/> : <Mic size={18} className="text-blue-500"/>}
                        {currentNote.id ? 'Editar Anotação' : 'Nova Anotação'}
                    </h3>
                    
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Título do Assunto</label>
                            <input 
                                type="text" 
                                className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Ex: Repasse Financeiro"
                                value={currentNote.title}
                                onChange={e => setCurrentNote({...currentNote, title: e.target.value})}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Data</label>
                                <input 
                                    type="date" 
                                    className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={currentNote.date}
                                    onChange={e => setCurrentNote({...currentNote, date: e.target.value})}
                                />
                            </div>
                             <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase">Participantes</label>
                                <input 
                                    type="text" 
                                    className="w-full p-2 border border-slate-300 rounded bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Quem estava?"
                                    value={currentNote.attendees}
                                    onChange={e => setCurrentNote({...currentNote, attendees: e.target.value})}
                                />
                            </div>
                        </div>

                         <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Resumo / Conteúdo</label>
                            <textarea 
                                className="w-full p-3 border border-slate-300 rounded bg-white h-64 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                placeholder="Descreva aqui as instruções passadas, senhas mencionadas, regras de negócio explicadas..."
                                value={currentNote.content}
                                onChange={e => setCurrentNote({...currentNote, content: e.target.value})}
                                required
                            />
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button 
                                type="button" 
                                onClick={handleCancel}
                                className="flex-1 bg-slate-100 text-slate-600 py-2 rounded-lg font-medium hover:bg-slate-200 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button 
                                type="submit" 
                                className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex justify-center items-center gap-2"
                            >
                                <Save size={18} /> Salvar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* Right Column: List (Expands if form is hidden) */}
        <div className={isEditing ? 'lg:col-span-2' : 'lg:col-span-3'}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {notes.length === 0 ? (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                        <Mic size={48} className="mx-auto text-slate-300 mb-3" />
                        <p className="text-slate-500">Nenhuma anotação registrada.</p>
                        <p className="text-sm text-slate-400">Clique em "Nova Anotação" para começar.</p>
                    </div>
                ) : (
                    notes.map(note => (
                        <div key={note.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group relative">
                            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleEdit(note)} className="p-1.5 text-slate-400 hover:text-blue-600 bg-slate-50 rounded-full">
                                    <Edit2 size={14} />
                                </button>
                                <button onClick={() => handleDelete(note.id)} className="p-1.5 text-slate-400 hover:text-red-600 bg-slate-50 rounded-full">
                                    <Trash2 size={14} />
                                </button>
                            </div>

                            <div className="flex items-start gap-3 mb-3">
                                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg shrink-0">
                                    <FileText size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800">{note.title}</h4>
                                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                        <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(note.date).toLocaleDateString()}</span>
                                        {note.attendees && <span className="flex items-center gap-1"><Users size={12}/> {note.attendees}</span>}
                                    </div>
                                </div>
                            </div>
                            
                            <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded border border-slate-100 whitespace-pre-wrap max-h-40 overflow-y-auto">
                                {note.content}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
      </div>
    </div>
  );
};