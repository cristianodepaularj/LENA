import React, { useState, useMemo, useEffect } from 'react';
import { AppData, Client, Service, CartItem, POSPrefill } from '../types';

interface ServiceExecutionProps {
  data: AppData;
  onSave: (transactionData: any, appointmentId?: string) => void;
  prefill?: POSPrefill | null;
}

export const ServiceExecution: React.FC<ServiceExecutionProps> = ({ data, onSave, prefill }) => {
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<string>('PIX');
  
  // Effect to load prefill data (from Agenda)
  useEffect(() => {
    if (prefill) {
        setSelectedClientId(prefill.clientId);
        setCart(prefill.items);
    }
  }, [prefill]);

  const selectedClient = useMemo(() => 
    data.clients.find(c => c.id === selectedClientId), 
  [selectedClientId, data.clients]);

  const selectedService = useMemo(() => 
    data.services.find(s => s.id === selectedServiceId), 
  [selectedServiceId, data.services]);

  const addToCart = () => {
    if (!selectedService) return;
    
    const newItem: CartItem = {
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      quantity: 1,
      unitPrice: selectedService.price,
      total: selectedService.price
    };

    setCart([...cart, newItem]);
    setSelectedServiceId(''); // Reset selection
  };

  const removeFromCart = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.total, 0);

  const handleFinish = () => {
    if (!selectedClient || cart.length === 0) return;

    const transaction = {
      clientId: selectedClient.id,
      clientName: selectedClient.name,
      total: cartTotal,
      paymentMethod,
      items: cart,
      date: new Date().toISOString()
    };

    onSave(transaction, prefill?.appointmentId);
    // Reset form
    setCart([]);
    setSelectedClientId('');
    setPaymentMethod('PIX');
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6">
            {prefill ? 'Finalizar Atendimento (Agenda)' : 'Novo Atendimento'}
        </h2>
        
        {/* Step 1: Select Client */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Cliente</label>
          <select 
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            disabled={!!prefill} // Lock client if coming from agenda
            className={`w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none ${prefill ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            <option value="">Selecione um cliente...</option>
            {data.clients.map(client => (
              <option key={client.id} value={client.id}>{client.name}</option>
            ))}
          </select>
          {selectedClient && (
            <div className="mt-2 text-sm text-green-600 bg-green-50 p-2 rounded-lg inline-block">
               WhatsApp: {selectedClient.whatsapp}
            </div>
          )}
        </div>

        {/* Step 2: Add Services */}
        <div className="mb-6 pb-6 border-b border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">Adicionar Serviço</label>
            <div className="flex gap-2">
                <select 
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                    <option value="">Escolha o serviço...</option>
                    {data.services.map(service => (
                    <option key={service.id} value={service.id}>
                        {service.name} - R$ {service.price.toFixed(2)}
                    </option>
                    ))}
                </select>
                <button 
                    onClick={addToCart}
                    disabled={!selectedServiceId}
                    className="bg-indigo-600 text-white px-4 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                    +
                </button>
            </div>
        </div>

        {/* Step 3: Cart List */}
        <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Itens do Pedido</h3>
            {cart.length === 0 ? (
                <div className="text-center p-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 text-gray-400">
                    Nenhum serviço adicionado
                </div>
            ) : (
                <div className="space-y-3">
                    {cart.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border border-gray-100">
                            <div>
                                <p className="font-medium text-gray-800">{item.serviceName}</p>
                                <p className="text-xs text-gray-500">1x R$ {item.unitPrice.toFixed(2)}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="font-bold text-gray-800">R$ {item.total.toFixed(2)}</span>
                                <button onClick={() => removeFromCart(idx)} className="text-red-400 hover:text-red-600">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 000-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Step 4: Checkout */}
        <div className="bg-gray-900 text-white p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-6">
                <span className="text-gray-400">Total a Pagar</span>
                <span className="text-3xl font-bold">R$ {cartTotal.toFixed(2)}</span>
            </div>
            
            <div className="mb-6">
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">Forma de Pagamento</label>
                <div className="grid grid-cols-2 gap-2">
                    {['DINHEIRO', 'PIX', 'DÉBITO', 'CRÉDITO'].map(method => (
                        <button
                            key={method}
                            onClick={() => setPaymentMethod(method)}
                            className={`py-2 px-4 rounded-lg text-sm font-medium border transition-all ${
                                paymentMethod === method 
                                ? 'bg-white text-gray-900 border-white' 
                                : 'bg-transparent text-gray-400 border-gray-600 hover:border-gray-400'
                            }`}
                        >
                            {method}
                        </button>
                    ))}
                </div>
            </div>

            <button 
                onClick={handleFinish}
                disabled={!selectedClient || cart.length === 0}
                className="w-full py-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-green-500/30"
            >
                Finalizar Venda
            </button>
        </div>
      </div>
    </div>
  );
};