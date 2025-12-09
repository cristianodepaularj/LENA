
import React, { useState, useEffect } from 'react';
import { AppView, AppData, Transaction, Client, Service, Appointment, POSPrefill, CartItem } from './types';
import { Dashboard } from './components/Dashboard';
import { ManagementList } from './components/DataTable';
import { ClientManager } from './components/ClientManager';
import { ServiceExecution } from './components/FileUploader';
import { AgendaCalendar } from './components/AgendaCalendar';
import { AIAnalyst } from './components/AIAnalyst';
import { Settings } from './components/Settings';

// Initial Mock Data
const INITIAL_DATA: AppData = {
  clients: [
    { id: 'DSAR', name: 'ROSIMAR GUERRA', whatsapp: '21972886430', birthDate: '1973-08-24', age: 52 },
    { id: 'C2', name: 'MARIA SILVA', whatsapp: '11999999999', birthDate: '1990-01-01', age: 34 }
  ],
  services: [
    { id: 'ASFDS', name: 'CORTE', price: 100.00 },
    { id: 'S2', name: 'ESCOVA', price: 80.00 },
    { id: 'S3', name: 'HIDRATAÇÃO', price: 150.00 }
  ],
  transactions: [
    { 
        id: 'SDFDSF55', 
        date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        clientId: 'DSAR', 
        clientName: 'ROSIMAR GUERRA', 
        total: 100.00, 
        paymentMethod: 'PIX',
        items: [{ serviceId: 'ASFDS', serviceName: 'CORTE', quantity: 1, unitPrice: 100, total: 100 }] 
    }
  ],
  appointments: [],
  // URL fornecida pelo usuário
  webhookUrl: 'https://script.google.com/macros/s/AKfycbydv4cSzQWdxFGsdK1KjuRchmEwdGuxq4qtFI3dbgextwWAQQZqegLsunJ3tno9ccRzkg/exec'
};

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [data, setData] = useState<AppData>(INITIAL_DATA);
  const [posPrefill, setPosPrefill] = useState<POSPrefill | null>(null);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('sheetapp_db_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure appointments array exists and migrate old structure if needed
        if (!parsed.appointments) parsed.appointments = [];
        
        // Basic migration for appointments (single service -> array)
        parsed.appointments = parsed.appointments.map((a: any) => {
            if (!a.services && a.serviceId) {
                return {
                    ...a,
                    services: [{ id: a.serviceId, name: a.serviceName, price: a.price }],
                    totalPrice: a.price
                }
            }
            return a;
        });

        // Ensure webhookUrl is preserved or updated if missing
        if (!parsed.webhookUrl) parsed.webhookUrl = INITIAL_DATA.webhookUrl;

        setData(parsed);
      } catch (e) {
        console.error("Error loading db", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('sheetapp_db_v2', JSON.stringify(data));
  }, [data]);

  // Função para enviar para o Google Sheets
  const sendToGoogleSheet = async (transaction: any) => {
      if (!data.webhookUrl) return;

      try {
          // Formatar dados para a planilha
          const payload = {
              data: new Date(transaction.date).toLocaleDateString('pt-BR') + ' ' + new Date(transaction.date).toLocaleTimeString('pt-BR'),
              cliente: transaction.clientName,
              servicos: transaction.items.map((i: any) => i.serviceName).join(', '),
              total: transaction.total,
              pagamento: transaction.paymentMethod
          };

          // mode: 'no-cors' permite enviar dados para scripts do Google sem erro de CORS
          // (embora não retorne resposta de sucesso legível)
          await fetch(data.webhookUrl, {
              method: 'POST',
              mode: 'no-cors', 
              headers: {
                  'Content-Type': 'application/json',
              },
              body: JSON.stringify(payload)
          });
          console.log("Enviado para planilha!");
      } catch (error) {
          console.error("Erro ao enviar para planilha:", error);
      }
  };

  const handleSaveTransaction = (transaction: any, completedAppointmentId?: string) => {
    const newTransaction: Transaction = {
        ...transaction,
        id: Math.random().toString(36).substr(2, 9)
    };

    // Update transactions and optionally mark appointment as completed
    setData(prev => ({
        ...prev,
        transactions: [...prev.transactions, newTransaction],
        appointments: completedAppointmentId 
            ? prev.appointments.map(a => a.id === completedAppointmentId ? { ...a, status: 'COMPLETED' } : a)
            : prev.appointments
    }));

    // Tenta enviar para a planilha se houver URL configurada
    sendToGoogleSheet(newTransaction);
    
    // Reset and go to dashboard
    setPosPrefill(null);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleSaveAppointment = (appt: Appointment) => {
    setData(prev => ({
        ...prev,
        appointments: [...prev.appointments, appt]
    }));
  };

  const handleCheckoutAppointment = (appt: Appointment) => {
    // Transform appointment services to CartItems
    const cartItems: CartItem[] = appt.services.map(s => ({
        serviceId: s.id,
        serviceName: s.name,
        quantity: 1,
        unitPrice: s.price,
        total: s.price
    }));

    setPosPrefill({
        clientId: appt.clientId,
        items: cartItems,
        appointmentId: appt.id
    });

    setCurrentView(AppView.POS);
  };

  const handleDeleteAppointment = (id: string) => {
    if(!window.confirm("Cancelar agendamento?")) return;
    setData(prev => ({
        ...prev,
        appointments: prev.appointments.filter(a => a.id !== id)
    }));
  };

  const handleSaveClient = (client: Client) => {
    // Check if update or new
    const exists = data.clients.find(c => c.id === client.id);
    if (exists) {
        setData(prev => ({
            ...prev,
            clients: prev.clients.map(c => c.id === client.id ? client : c)
        }));
    } else {
        setData(prev => ({ ...prev, clients: [...prev.clients, client] }));
    }
  };

  const handleAddService = (service: Service) => {
    setData(prev => ({ ...prev, services: [...prev.services, service] }));
  };

  const handleDelete = (id: string, type: string) => {
    if(!window.confirm("Tem certeza?")) return;
    
    if (type === 'client') {
        setData(prev => ({...prev, clients: prev.clients.filter(c => c.id !== id)}));
    } else if (type === 'service') {
        setData(prev => ({...prev, services: prev.services.filter(s => s.id !== id)}));
    }
  };

  const handleSaveUrl = (url: string) => {
      setData(prev => ({ ...prev, webhookUrl: url }));
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard data={data} />;
      case AppView.POS:
        return <ServiceExecution data={data} onSave={handleSaveTransaction} prefill={posPrefill} />;
      case AppView.CLIENTS:
        return <ClientManager data={data} onSaveClient={handleSaveClient} onDeleteClient={(id) => handleDelete(id, 'client')} />;
      case AppView.SERVICES:
        return <ManagementList type={AppView.SERVICES} data={data} onAddService={handleAddService} onDelete={handleDelete} />;
      case AppView.AGENDA:
        return <AgendaCalendar 
                    data={data} 
                    onSaveAppointment={handleSaveAppointment} 
                    onDeleteAppointment={handleDeleteAppointment}
                    onCheckoutAppointment={handleCheckoutAppointment}
               />;
      case AppView.AI:
        return <AIAnalyst data={data} />;
      case AppView.SETTINGS:
        return <Settings currentUrl={data.webhookUrl} onSaveUrl={handleSaveUrl} />;
      default:
        return <Dashboard data={data} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-24 md:pb-0">
      {/* Top Bar */}
      <div className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2" onClick={() => setCurrentView(AppView.DASHBOARD)}>
                <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-indigo-200 shadow-lg cursor-pointer">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
                    </svg>
                </div>
                <div>
                    <h1 className="text-lg font-bold text-gray-800 leading-none cursor-pointer">Salão Gestor</h1>
                    <p className="text-[10px] text-gray-400 font-medium">Controle Total</p>
                </div>
            </div>
            <div className="flex gap-2 items-center">
                <button 
                    onClick={() => setCurrentView(AppView.SERVICES)}
                    className={`p-2 rounded-lg text-sm font-medium hidden md:block ${currentView === AppView.SERVICES ? 'bg-indigo-50 text-indigo-600' : 'text-gray-400'}`}
                >
                    Serviços
                </button>
                <button
                    onClick={() => setCurrentView(AppView.SETTINGS)}
                    className={`p-2 rounded-lg text-gray-400 hover:text-indigo-600 ${currentView === AppView.SETTINGS ? 'bg-indigo-50 text-indigo-600' : ''}`}
                    title="Configurações (Integração Sheets)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </button>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {renderContent()}
      </main>

      {/* Floating Action Button for POS */}
      {currentView !== AppView.POS && (
          <button 
            onClick={() => {
                setPosPrefill(null); // Clear any prefill when manually opening POS
                setCurrentView(AppView.POS);
            }}
            className="fixed bottom-24 right-4 md:hidden bg-indigo-600 text-white p-4 rounded-full shadow-xl z-40 border-4 border-gray-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 pb-safe z-40">
        <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
            <button 
                onClick={() => setCurrentView(AppView.DASHBOARD)}
                className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${currentView === AppView.DASHBOARD ? 'text-indigo-600' : 'text-gray-400'}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                <span className="text-[10px] font-medium">Início</span>
            </button>

            <button 
                onClick={() => setCurrentView(AppView.AGENDA)}
                className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${currentView === AppView.AGENDA ? 'text-indigo-600' : 'text-gray-400'}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-[10px] font-medium">Agenda</span>
            </button>

            <div className="relative -top-5">
                <button 
                    onClick={() => {
                        setPosPrefill(null);
                        setCurrentView(AppView.POS);
                    }}
                    className="bg-indigo-600 text-white p-4 rounded-full shadow-lg shadow-indigo-300"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                </button>
            </div>

            <button 
                onClick={() => setCurrentView(AppView.CLIENTS)}
                className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${currentView === AppView.CLIENTS ? 'text-indigo-600' : 'text-gray-400'}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span className="text-[10px] font-medium">Clientes</span>
            </button>

            <button 
                onClick={() => setCurrentView(AppView.AI)}
                className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${currentView === AppView.AI ? 'text-indigo-600' : 'text-gray-400'}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
                <span className="text-[10px] font-medium">IA</span>
            </button>
        </div>
      </div>
    </div>
  );
}
