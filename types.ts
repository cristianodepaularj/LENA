
export interface Client {
  id: string;
  name: string;
  whatsapp: string;
  birthDate: string; // Format YYYY-MM-DD for easier calculation
  age: number;
}

export interface Service {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Transaction {
  id: string;
  date: string; // ISO format
  clientId: string;
  clientName: string;
  total: number;
  paymentMethod: 'DINHEIRO' | 'PIX' | 'DÉBITO' | 'CRÉDITO';
  items: CartItem[];
}

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  // Mudança: Agora suporta múltiplos serviços
  services: {
      id: string;
      name: string;
      price: number;
  }[];
  totalPrice: number;
  date: string; // ISO Date (YYYY-MM-DD)
  time: string; // HH:mm
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
}

export interface AppData {
  clients: Client[];
  services: Service[];
  transactions: Transaction[];
  appointments: Appointment[];
  webhookUrl?: string; // URL do Google Apps Script
}

// Tipo para pré-preencher o POS vindo da Agenda
export interface POSPrefill {
    clientId: string;
    items: CartItem[];
    appointmentId?: string; // Para marcar como concluído após a venda
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  AGENDA = 'AGENDA', // Calendar View
  POS = 'POS', // "Novo Atendimento" / Checkout
  CLIENTS = 'CLIENTS',
  SERVICES = 'SERVICES',
  AI = 'AI',
  SETTINGS = 'SETTINGS'
}
