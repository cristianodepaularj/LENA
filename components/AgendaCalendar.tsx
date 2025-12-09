import React, { useState, useMemo, useEffect } from 'react';
import { AppData, Appointment } from '../types';

interface AgendaCalendarProps {
  data: AppData;
  onSaveAppointment: (appt: Appointment) => void;
  onDeleteAppointment: (id: string) => void;
  onCheckoutAppointment: (appt: Appointment) => void; // Nova prop para checkout
}

export const AgendaCalendar: React.FC<AgendaCalendarProps> = ({ data, onSaveAppointment, onDeleteAppointment, onCheckoutAppointment }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showModal, setShowModal] = useState(false);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  
  // Form State
  const [clientId, setClientId] = useState('');
  const [selectedServices, setSelectedServices] = useState<any[]>([]); // Array de serviços selecionados
  const [currentServiceId, setCurrentServiceId] = useState(''); // Serviço sendo selecionado no dropdown

  // Scroll calendar to selected date on mount
  useEffect(() => {
    const el = document.getElementById(`date-${selectedDate}`);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [selectedDate]);

  // Generate a range of dates for the calendar strip
  const calendarDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    for (let i = -15; i < 45; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, []);

  // Generate time slots 08:00 to 20:00
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let i = 8; i <= 20; i++) {
        slots.push(`${i.toString().padStart(2, '0')}:00`);
        slots.push(`${i.toString().padStart(2, '0')}:30`);
    }
    return slots;
  }, []);

  const appointmentsForDay = useMemo(() => {
    return data.appointments.filter(a => a.date === selectedDate && a.status !== 'CANCELLED');
  }, [data.appointments, selectedDate]);

  const hasAppointment = (dateStr: string) => {
      return data.appointments.some(a => a.date === dateStr && a.status !== 'CANCELLED');
  };

  const handleSlotClick = (time: string) => {
    setSelectedTimeSlot(time);
    setClientId('');
    setSelectedServices([]);
    setCurrentServiceId('');
    setShowModal(true);
  };

  const handleAddService = () => {
      if (!currentServiceId) return;
      const service = data.services.find(s => s.id === currentServiceId);
      if (service) {
          setSelectedServices([...selectedServices, service]);
          setCurrentServiceId('');
      }
  };

  const handleRemoveService = (index: number) => {
      const newServices = [...selectedServices];
      newServices.splice(index, 1);
      setSelectedServices(newServices);
  };

  const handleSave = () => {
    const client = data.clients.find(c => c.id === clientId);

    if (client && selectedServices.length > 0) {
        const totalPrice = selectedServices.reduce((acc, s) => acc + s.price, 0);
        
        const newAppt: Appointment = {
            id: Math.random().toString(36).substr(2, 9),
            clientId: client.id,
            clientName: client.name,
            services: selectedServices.map(s => ({ id: s.id, name: s.name, price: s.price })),
            totalPrice: totalPrice,
            date: selectedDate,
            time: selectedTimeSlot,
            status: 'SCHEDULED'
        };
        onSaveAppointment(newAppt);
        setShowModal(false);
    }
  };

  const getStatusColor = (status: string) => {
      if (status === 'COMPLETED') return 'bg-green-100 text-green-700 border-green-200';
      return 'bg-blue-100 text-blue-700 border-blue-200';
  };

  const formatDateDisplay = (dateStr: string) => {
    const d = new Date(dateStr + 'T12:00:00');
    const dayName = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    const dayNumber = d.getDate();
    return { dayName, dayNumber };
  };

  return (
    <div className="pb-20 animate-in fade-in duration-300">
      
      {/* Calendar Strip Header */}
      <div className="bg-white rounded-b-3xl shadow-sm border-b border-gray-100 sticky top-0 z-20 pb-4 pt-2 -mx-4 sm:mx-0 sm:rounded-2xl px-4 mb-6">
        <div className="flex justify-between items-center mb-4 px-2">
            <h2 className="text-lg font-bold text-gray-800 capitalize">
                {new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </h2>
            <button 
                onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full"
            >
                Hoje
            </button>
        </div>

        {/* Horizontal Scrollable Calendar */}
        <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-hide snap-x">
            {calendarDates.map(dateStr => {
                const { dayName, dayNumber } = formatDateDisplay(dateStr);
                const isSelected = selectedDate === dateStr;
                const isToday = dateStr === new Date().toISOString().split('T')[0];
                const hasAppt = hasAppointment(dateStr);

                return (
                    <button
                        key={dateStr}
                        id={`date-${dateStr}`}
                        onClick={() => setSelectedDate(dateStr)}
                        className={`flex-shrink-0 flex flex-col items-center justify-center w-14 h-20 rounded-2xl transition-all snap-center ${
                            isSelected 
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 scale-105' 
                                : 'bg-gray-50 text-gray-600 border border-gray-100 hover:border-indigo-300'
                        }`}
                    >
                        <span className={`text-xs font-medium capitalize ${isSelected ? 'text-indigo-200' : 'text-gray-400'}`}>
                            {dayName}
                        </span>
                        <span className={`text-xl font-bold ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                            {dayNumber}
                        </span>
                        
                        {/* Status Dot */}
                        <div className="h-1.5 mt-1 flex gap-0.5">
                            {hasAppt && (
                                <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-400'}`}></div>
                            )}
                            {isToday && !isSelected && (
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                            )}
                        </div>
                    </button>
                );
            })}
        </div>
      </div>

      {/* Time Grid */}
      <div className="space-y-3 px-1">
        {timeSlots.map(time => {
            const appt = appointmentsForDay.find(a => a.time === time);
            
            return (
                <div key={time} className="flex gap-4 group">
                    <div className="w-14 text-right text-gray-400 text-sm py-3 font-medium group-hover:text-indigo-500 transition-colors">
                        {time}
                    </div>
                    <div className="flex-1">
                        {appt ? (
                            <div className={`p-3 rounded-xl border flex justify-between items-center shadow-sm relative overflow-hidden ${getStatusColor(appt.status)}`}>
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-current opacity-50"></div>
                                <div className="pl-2">
                                    <p className="font-bold">{appt.clientName}</p>
                                    <div className="text-xs opacity-80 mt-1">
                                        {appt.services.map(s => s.name).join(' + ')}
                                    </div>
                                    <p className="text-xs font-bold mt-1">R$ {appt.totalPrice.toFixed(2)}</p>
                                </div>
                                <div className="flex gap-2">
                                    {appt.status === 'SCHEDULED' && (
                                        <>
                                            <button 
                                                onClick={() => onCheckoutAppointment(appt)} 
                                                className="h-8 px-3 flex items-center justify-center bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors shadow-sm gap-1"
                                                title="Realizar Atendimento"
                                            >
                                                <span className="text-xs font-bold">Cobrar</span>
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            </button>
                                            <button 
                                                onClick={() => onDeleteAppointment(appt.id)}
                                                className="w-8 h-8 flex items-center justify-center bg-white/50 text-red-500 rounded-lg hover:bg-white transition-colors"
                                                title="Cancelar"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </>
                                    )}
                                    {appt.status === 'COMPLETED' && (
                                        <div className="flex items-center gap-1 text-xs font-bold bg-green-200 text-green-800 px-2 py-1 rounded-full">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                            Pago
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <button 
                                onClick={() => handleSlotClick(time)}
                                className="w-full h-full py-3 rounded-xl border border-dashed border-gray-200 hover:bg-indigo-50 hover:border-indigo-200 transition-all flex items-center justify-center text-transparent hover:text-indigo-400 group-hover:border-gray-300"
                            >
                                <span className="flex items-center gap-2 font-medium">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                    Agendar
                                </span>
                            </button>
                        )}
                    </div>
                </div>
            );
        })}
      </div>

      {/* New Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-2xl p-6 animate-in zoom-in-95 duration-200 shadow-2xl flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4 shrink-0">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800">Novo Agendamento</h3>
                        <p className="text-sm text-indigo-600 font-medium">
                            {new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })} às {selectedTimeSlot}
                        </p>
                    </div>
                    <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                
                <div className="space-y-5 overflow-y-auto flex-1">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Cliente</label>
                        <select 
                            value={clientId} 
                            onChange={(e) => setClientId(e.target.value)}
                            className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        >
                            <option value="">Selecione um cliente...</option>
                            {data.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Serviços</label>
                        <div className="flex gap-2 mb-3">
                            <select 
                                value={currentServiceId} 
                                onChange={(e) => setCurrentServiceId(e.target.value)}
                                className="flex-1 p-3 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                            >
                                <option value="">Adicionar serviço...</option>
                                {data.services.map(s => <option key={s.id} value={s.id}>{s.name} - R$ {s.price.toFixed(2)}</option>)}
                            </select>
                            <button 
                                onClick={handleAddService}
                                disabled={!currentServiceId}
                                className="bg-indigo-600 text-white w-12 rounded-xl flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50"
                            >
                                +
                            </button>
                        </div>

                        {/* Lista de serviços selecionados */}
                        <div className="space-y-2">
                            {selectedServices.map((s, idx) => (
                                <div key={idx} className="flex justify-between items-center bg-gray-50 p-2 rounded-lg border border-gray-100 text-sm">
                                    <span>{s.name}</span>
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-gray-600">R$ {s.price.toFixed(2)}</span>
                                        <button onClick={() => handleRemoveService(idx)} className="text-red-400 hover:text-red-600">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {selectedServices.length === 0 && (
                                <p className="text-xs text-gray-400 text-center py-2 border border-dashed border-gray-200 rounded-lg">Nenhum serviço selecionado</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-100 mt-4 shrink-0">
                    <button 
                        onClick={() => setShowModal(false)}
                        className="flex-1 py-3.5 text-gray-600 font-bold hover:bg-gray-100 rounded-xl transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSave}
                        disabled={!clientId || selectedServices.length === 0}
                        className="flex-1 py-3.5 bg-indigo-600 text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
                    >
                        Agendar ({selectedServices.length})
                    </button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};