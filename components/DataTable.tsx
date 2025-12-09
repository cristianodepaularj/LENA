import React, { useState } from 'react';
import { AppData, AppView, Client, Service } from '../types';

interface ManagementListProps {
  type: AppView.CLIENTS | AppView.SERVICES | AppView.AGENDA;
  data: AppData;
  onAddClient?: (c: Client) => void;
  onAddService?: (s: Service) => void;
  onDelete?: (id: string, type: string) => void;
}

export const ManagementList: React.FC<ManagementListProps> = ({ type, data, onAddClient, onAddService, onDelete }) => {
  const [showForm, setShowForm] = useState(false);
  
  // Form States
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPrice, setFormPrice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (type === AppView.CLIENTS && onAddClient) {
        onAddClient({
            id: Math.random().toString(36).substr(2, 9),
            name: formName,
            whatsapp: formPhone,
            age: 0,
            birthDate: ''
        });
    } else if (type === AppView.SERVICES && onAddService) {
        onAddService({
            id: Math.random().toString(36).substr(2, 9),
            name: formName,
            price: parseFloat(formPrice)
        });
    }
    setShowForm(false);
    setFormName('');
    setFormPhone('');
    setFormPrice('');
  };

  const renderContent = () => {
    if (type === AppView.CLIENTS) {
        return (
            <div className="space-y-3">
                {data.clients.map(client => (
                    <div key={client.id} className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div>
                            <h3 className="font-bold text-gray-800">{client.name}</h3>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                {client.whatsapp}
                            </p>
                        </div>
                        {onDelete && <button onClick={() => onDelete(client.id, 'client')} className="text-red-400 text-sm hover:underline">Excluir</button>}
                    </div>
                ))}
            </div>
        );
    }
    if (type === AppView.SERVICES) {
        return (
            <div className="space-y-3">
                {data.services.map(service => (
                    <div key={service.id} className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-bold text-gray-800">{service.name}</h3>
                        <span className="font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">R$ {service.price.toFixed(2)}</span>
                        {onDelete && <button onClick={() => onDelete(service.id, 'service')} className="text-red-400 text-xs ml-2">X</button>}
                    </div>
                ))}
            </div>
        );
    }
    if (type === AppView.AGENDA) {
        // Show History/Transactions (Reverse chronological)
        const sorted = [...data.transactions].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return (
            <div className="space-y-3">
                {sorted.length === 0 && <p className="text-center text-gray-400 py-10">Nenhum atendimento realizado ainda.</p>}
                {sorted.map(t => (
                    <div key={t.id} className="p-4 bg-white rounded-xl shadow-sm border-l-4 border-indigo-500">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h3 className="font-bold text-gray-800">{t.clientName}</h3>
                                <p className="text-xs text-gray-400">{new Date(t.date).toLocaleString('pt-BR')}</p>
                            </div>
                            <span className="font-bold text-green-600">R$ {t.total.toFixed(2)}</span>
                        </div>
                        <div className="text-sm text-gray-600 border-t border-gray-100 pt-2 mt-2">
                            {t.items.map(i => i.serviceName).join(', ')}
                        </div>
                        <div className="mt-2 text-xs font-semibold text-gray-400 uppercase bg-gray-100 inline-block px-2 py-1 rounded">
                            {t.paymentMethod}
                        </div>
                    </div>
                ))}
            </div>
        );
    }
  };

  return (
    <div className="pb-20 animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">
            {type === AppView.CLIENTS && 'Meus Clientes'}
            {type === AppView.SERVICES && 'Meus Serviços'}
            {type === AppView.AGENDA && 'Histórico de Atendimentos'}
        </h2>
        {type !== AppView.AGENDA && (
            <button 
                onClick={() => setShowForm(!showForm)}
                className="bg-indigo-600 text-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-colors"
            >
                {showForm ? '-' : '+'}
            </button>
        )}
      </div>

      {showForm && (
        <div className="mb-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100 animate-in slide-in-from-top-4">
            <h3 className="font-bold text-indigo-900 mb-3">Novo Cadastro</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
                <input 
                    className="w-full p-3 rounded-lg border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Nome"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                />
                {type === AppView.CLIENTS && (
                    <input 
                        className="w-full p-3 rounded-lg border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="WhatsApp"
                        value={formPhone}
                        onChange={e => setFormPhone(e.target.value)}
                    />
                )}
                {type === AppView.SERVICES && (
                    <input 
                        className="w-full p-3 rounded-lg border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Preço (R$)"
                        type="number"
                        step="0.01"
                        required
                        value={formPrice}
                        onChange={e => setFormPrice(e.target.value)}
                    />
                )}
                <button type="submit" className="w-full py-3 bg-indigo-600 text-white font-bold rounded-lg">Salvar</button>
            </form>
        </div>
      )}

      {renderContent()}
    </div>
  );
};
