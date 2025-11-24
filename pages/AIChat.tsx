import React, { useState, useRef, useEffect } from 'react';
import { getKnowledgeBase, getMeetingNotes } from '../services/storageService';
import { generateAnswer } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Bot, Send, User, Loader2, Info } from 'lucide-react';

export const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Olá! Eu sou o assistente de transição. Já li toda a base de conhecimento e suas anotações de reunião. O que você gostaria de saber?',
      timestamp: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text: inputValue,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    // Get current knowledge context and meetings (ASYNC)
    const knowledgeBase = await getKnowledgeBase();
    const meetingNotes = await getMeetingNotes();

    if (knowledgeBase.length === 0 && meetingNotes.length === 0) {
       const errorMsg: ChatMessage = {
         id: crypto.randomUUID(),
         role: 'model',
         text: 'A base de conhecimento ainda está vazia. Por favor, adicione registros técnicos ou notas de reunião para que eu possa ajudar.',
         timestamp: Date.now()
       };
       setMessages(prev => [...prev, errorMsg]);
       setIsLoading(false);
       return;
    }

    // Call Gemini with both contexts
    const answer = await generateAnswer(userMsg.text, knowledgeBase, meetingNotes);

    const modelMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'model',
      text: answer,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, modelMsg]);
    setIsLoading(false);
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b bg-slate-50 flex items-center justify-between">
         <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600 text-white rounded-lg">
                <Bot size={20} />
            </div>
            <div>
                <h3 className="font-bold text-slate-800">Knowledge AI Assistant</h3>
                <p className="text-xs text-slate-500">Powered by Gemini 2.5 Flash</p>
            </div>
         </div>
         {!process.env.API_KEY && (
            <div className="flex items-center gap-1 text-xs text-red-500 bg-red-50 px-2 py-1 rounded border border-red-200">
                <Info size={12} />
                <span>API Key ausente</span>
            </div>
         )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && (
              <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                <Bot size={16} />
              </div>
            )}
            
            <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
            }`}>
              {msg.text}
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                <User size={16} />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
            <div className="flex gap-3 justify-start">
                 <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                    <Bot size={16} />
                </div>
                <div className="bg-white p-4 rounded-2xl rounded-bl-none border border-slate-200 flex items-center gap-2 text-slate-500">
                    <Loader2 size={16} className="animate-spin" />
                    <span className="text-xs">Analisando base e notas de reunião...</span>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t">
        <form onSubmit={handleSend} className="flex gap-2">
          <input 
            type="text" 
            className="flex-1 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
            placeholder="Pergunte sobre fontes, regras, ou o que foi dito nas reuniões..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
          />
          <button 
            type="submit" 
            disabled={isLoading || !inputValue.trim()}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white p-3 rounded-lg transition-colors"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};