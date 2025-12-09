import React, { useMemo, useState } from 'react';
import { AppData } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell
} from 'recharts';

interface DashboardProps {
  data: AppData;
}

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  // Default to Today
  const todayStr = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);

  const stats = useMemo(() => {
    // Filter transactions based on date range
    const filteredTransactions = data.transactions.filter(t => {
      const tDate = t.date.split('T')[0];
      return tDate >= startDate && tDate <= endDate;
    });

    const totalRevenue = filteredTransactions.reduce((acc, t) => acc + t.total, 0);
    const totalSales = filteredTransactions.length;
    
    // Group by Payment Method
    const paymentMethods: Record<string, number> = {};
    filteredTransactions.forEach(t => {
      paymentMethods[t.paymentMethod] = (paymentMethods[t.paymentMethod] || 0) + t.total;
    });
    const paymentData = Object.keys(paymentMethods).map(key => ({ name: key, value: paymentMethods[key] }));

    // Daily revenue (within the range)
    const dailyRevenue: Record<string, number> = {};
    filteredTransactions.forEach(t => {
        const dateObj = new Date(t.date);
        const dateStr = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        dailyRevenue[dateStr] = (dailyRevenue[dateStr] || 0) + t.total;
    });
    
    const dailyData = Object.keys(dailyRevenue).map(key => ({ name: key, value: dailyRevenue[key] }));

    return { totalRevenue, totalSales, paymentData, dailyData };
  }, [data, startDate, endDate]);

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      
      {/* Date Filter Section */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between">
        <h2 className="font-bold text-gray-700">Período de Análise</h2>
        <div className="flex gap-2 items-center w-full md:w-auto">
          <input 
            type="date" 
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="p-2 border rounded-lg text-sm w-full md:w-auto"
          />
          <span className="text-gray-400">até</span>
          <input 
            type="date" 
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="p-2 border rounded-lg text-sm w-full md:w-auto"
          />
        </div>
      </div>

      {/* Header Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-indigo-600 to-blue-500 p-6 rounded-2xl shadow-lg text-white">
            <p className="text-xs font-semibold opacity-75 uppercase tracking-wider">Faturamento</p>
            <p className="text-3xl font-bold mt-2">
                R$ {stats.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Atendimentos</p>
            <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalSales}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods Pie */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Formas de Pagamento</h3>
          {stats.paymentData.length > 0 ? (
            <>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.paymentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {stats.paymentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip formatter={(value: number) => `R$ ${value.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {stats.paymentData.map((entry, index) => (
                    <div key={index} className="flex items-center gap-1 text-xs text-gray-600">
                        <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                        {entry.name}
                    </div>
                ))}
              </div>
            </>
          ) : (
             <div className="h-64 flex items-center justify-center text-gray-400 text-sm">Sem dados no período</div>
          )}
        </div>

        {/* Daily Sales Bar */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Evolução no Período</h3>
          {stats.dailyData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.dailyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `R$${val}`} />
                  <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
                  <Bar dataKey="value" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400 text-sm">Sem dados no período</div>
          )}
        </div>
      </div>
    </div>
  );
};