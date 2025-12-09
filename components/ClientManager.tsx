import React, { useState } from 'react';
import { AppData, Client } from '../types';

interface ClientManagerProps {
  data: AppData;
  onSaveClient: (client: Client) => void;
  onDeleteClient: (id: string) => void;
}

export const ClientManager: React.FC<ClientManagerProps> = ({ data, onSaveClient, onDeleteClient }) => {
  const [tab, setTab] = useState<'LIST' | 'BIRTHDAYS'>('LIST');
  const [isEditing, setIsEditing] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [age, setAge] = useState(0);

  const handleEditClick = (client: Client) => {
    setEditingClient(client);
    setName(client.name);
    setWhatsapp(client.whatsapp);
    setBirthDate(client.birthDate);
    setAge(client.age);
    setIsEditing(true);
  };

  const handleNewClick = () => {
    setEditingClient(null);
    setName('');
    setWhatsapp('');
    setBirthDate('');
    setAge(0);
    setIsEditing(true);
  };

  const calculateAge = (dateString: string) => {
    if (!dateString) return 0;
    const today = new Date();
    const birthDate = new Date(dateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
  };

  const handleDateChange = (val: string) => {
    setBirthDate(val);
    setAge(calculateAge(val));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const client: Client = {
      id: editingClient ? editingClient.id : Math.random().toString(36).substr(2, 9),
      name,
      whatsapp,
      birthDate,
      age
    };
    onSaveClient(client);
    setIsEditing(false);
  };

  const getBirthdays = (period: 'TODAY' | 'MONTH') => {
    const today = new Date();
    const currentMonth = today.getMonth() + 1; // 0-indexed
    const currentDay = today.getDate();

    return data.clients.filter(c => {
        if (!c.birthDate) return false;
        const [y, m, d] = c.birthDate.split('-').map(Number);
        if (period === 'MONTH') return m === currentMonth;
        if (period === 'TODAY') return m === currentMonth && d === currentDay;
        return false;
    });
  };

  const renderList = () => (
    <div className="space-y-3">
        {data.clients.map(client => (
            <div key={client.id} className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:border-indigo-200 transition-colors">
                <div onClick={() => handleEditClick(client)} className="flex-1 cursor-pointer">
                    <h3 className="font-bold text-gray-800">{client.name}</h3>
                    <div className="flex gap-4 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                            {client.whatsapp}
                        </span>
                        {client.age > 0 && <span>{client.age} anos</span>}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <a href={`https://wa.me/55${client.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="p-2 bg-green-100 text-green-600 rounded-full hover:bg-green-200">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-8.683-2.031-.967-.272-.297-.471-.446-.917-.446-.446 0-.967.174-1.488.744s-1.984 1.737-1.984 4.235 2.031 4.931 2.329 5.328c.297.397 4.002 6.113 9.692 8.571 3.911 1.69 4.706 1.354 5.549 1.254.843-.1 2.701-1.103 3.098-2.169.397-1.066.397-1.984.272-2.193z"/></svg>
                    </a>
                    <button onClick={() => onDeleteClient(client.id)} className="p-2 bg-red-50 text-red-400 rounded-full hover:bg-red-100">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                </div>
            </div>
        ))}
    </div>
  );

  const renderBirthdays = () => {
    const todayList = getBirthdays('TODAY');
    const monthList = getBirthdays('MONTH');

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-2">Hoje ({todayList.length})</h3>
                {todayList.length === 0 && <p className="text-gray-400 text-sm">Nenhum aniversariante hoje.</p>}
                {todayList.map(c => (
                     <div key={c.id} className="flex justify-between items-center p-3 bg-indigo-50 border border-indigo-100 rounded-xl mb-2">
                        <span className="font-bold text-indigo-900">{c.name}</span>
                        <a 
                            href={`https://wa.me/55${c.whatsapp.replace(/\D/g,'')}?text=Parabéns ${c.name}! Feliz aniversário! 🎂`} 
                            target="_blank" 
                            className="bg-green-500 text-white px-3 py-1 rounded-lg text-xs font-bold shadow-sm"
                        >
                            Parabéns!
                        </a>
                     </div>
                ))}
            </div>

            <div>
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Este Mês ({monthList.length})</h3>
                {monthList.map(c => (
                     <div key={c.id} className="flex justify-between items-center p-3 bg-white border border-gray-100 rounded-xl mb-2">
                        <div>
                             <span className="font-medium text-gray-800">{c.name}</span>
                             <p className="text-xs text-gray-400">Dia {c.birthDate.split('-')[2]}</p>
                        </div>
                        <a 
                            href={`https://wa.me/55${c.whatsapp.replace(/\D/g,'')}?text=Olá ${c.name}, lembrei que seu aniversário está chegando! 🎂`} 
                            target="_blank" 
                            className="text-green-600 bg-green-50 px-3 py-1 rounded-lg text-xs"
                        >
                            WhatsApp
                        </a>
                     </div>
                ))}
            </div>
        </div>
    )
  };

  return (
    <div className="pb-20 animate-in fade-in duration-300">
      
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-4">
            <button 
                onClick={() => { setTab('LIST'); setIsEditing(false); }}
                className={`text-lg font-bold ${tab === 'LIST' ? 'text-gray-800 border-b-2 border-indigo-600' : 'text-gray-400'}`}
            >
                Clientes
            </button>
            <button 
                onClick={() => { setTab('BIRTHDAYS'); setIsEditing(false); }}
                className={`text-lg font-bold ${tab === 'BIRTHDAYS' ? 'text-gray-800 border-b-2 border-indigo-600' : 'text-gray-400'}`}
            >
                Aniversariantes
            </button>
        </div>
        <button 
            onClick={handleNewClick}
            className="bg-indigo-600 text-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-colors"
        >
            +
        </button>
      </div>

      {/* Edit/Create Form */}
      {isEditing && (
        <div className="mb-6 p-4 bg-white rounded-xl shadow-lg border border-indigo-100 animate-in slide-in-from-top-4">
            <h3 className="font-bold text-indigo-900 mb-3">{editingClient ? 'Editar Cliente' : 'Novo Cliente'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
                <input 
                    className="w-full p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nome Completo"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                />
                <input 
                    className="w-full p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="WhatsApp (apenas números)"
                    required
                    value={whatsapp}
                    onChange={e => setWhatsapp(e.target.value)}
                />
                <div className="flex gap-2">
                    <div className="flex-1">
                        <label className="text-xs text-gray-400 ml-1">Data Nascimento</label>
                        <input 
                            type="date"
                            className="w-full p-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            value={birthDate}
                            onChange={e => handleDateChange(e.target.value)}
                        />
                    </div>
                    <div className="w-24">
                        <label className="text-xs text-gray-400 ml-1">Idade</label>
                        <input 
                            className="w-full p-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-500"
                            placeholder="Idade"
                            value={age}
                            readOnly
                        />
                    </div>
                </div>
                
                <div className="flex gap-2 pt-2">
                    <button type="button" onClick={() => setIsEditing(false)} className="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-lg">Cancelar</button>
                    <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-lg">Salvar</button>
                </div>
            </form>
        </div>
      )}

      {/* Content */}
      {tab === 'LIST' ? renderList() : renderBirthdays()}

    </div>
  );
};