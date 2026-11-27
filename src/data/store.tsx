import React, { createContext, useContext, useState } from 'react';

export type QuoteStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected';

export interface QuoteLine {
  description: string;
  qty: number;
  unitCents: number;
}

export interface Quote {
  id: string;
  number: string;
  clientId: string;
  title: string;
  status: QuoteStatus;
  updatedAt: string; // ISO 8601
  validUntil: string; // ISO 8601
  lines: QuoteLine[];
}

export interface Client {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  initials: string;
  color: string;
}

export const STATUS_LABEL: Record<QuoteStatus, string> = {
  draft: 'Borrador',
  sent: 'Enviada',
  viewed: 'Vista',
  accepted: 'Aceptada',
  rejected: 'Rechazada',
};

export const STATUS_COLOR: Record<QuoteStatus, string> = {
  draft: 'medium',
  sent: 'tertiary',
  viewed: 'warning',
  accepted: 'success',
  rejected: 'danger',
};

const initialClients: Client[] = [
  { id: 'c1', name: 'Estudio Marea', contact: 'Laura Peña', phone: '+1 809 555 0147', email: 'laura@estudiomarea.do', initials: 'EM', color: '#2E6A50' },
  { id: 'c2', name: 'Café Ámbar', contact: 'José Almonte', phone: '+1 829 555 0183', email: 'hola@cafeambar.do', initials: 'CA', color: '#C27C0E' },
  { id: 'c3', name: 'Ferretería Los Pinos', contact: 'Ramón Ureña', phone: '+1 809 555 0121', email: 'ventas@lospinos.do', initials: 'LP', color: '#6B4FD6' },
  { id: 'c4', name: 'Clínica Dental Sonríe', contact: 'Dra. Ana Gil', phone: '+1 849 555 0199', email: 'citas@sonrie.do', initials: 'DS', color: '#D23B3B' },
  { id: 'c5', name: 'Hotel Bahía Escondida', contact: 'Marcos Díaz', phone: '+1 809 555 0110', email: 'reservas@bahiaescondida.do', initials: 'HB', color: '#174A39' },
];

const initialQuotes: Quote[] = [
  {
    id: 'q47', number: 'COT-0047', clientId: 'c1', title: 'Rediseño de sitio web', status: 'draft',
    updatedAt: '2026-11-27T13:40:00-04:00', validUntil: '2026-12-12',
    lines: [
      { description: 'Rediseño de sitio web (5 páginas)', qty: 1, unitCents: 3500000 },
      { description: 'Sesión de fotos de producto', qty: 1, unitCents: 950000 },
      { description: 'Hosting y dominio (1 año)', qty: 1, unitCents: 480000 },
    ],
  },
  {
    id: 'q46', number: 'COT-0046', clientId: 'c2', title: 'Menú digital con QR', status: 'sent',
    updatedAt: '2026-11-26T10:15:00-04:00', validUntil: '2026-12-10',
    lines: [
      { description: 'Menú digital responsive', qty: 1, unitCents: 1200000 },
      { description: 'Códigos QR impresos para mesas', qty: 20, unitCents: 15000 },
    ],
  },
  {
    id: 'q45', number: 'COT-0045', clientId: 'c5', title: 'Página de reservas', status: 'sent',
    updatedAt: '2026-11-25T16:02:00-04:00', validUntil: '2026-12-09',
    lines: [
      { description: 'Landing de reservas', qty: 1, unitCents: 2800000 },
      { description: 'Integración con WhatsApp', qty: 1, unitCents: 600000 },
    ],
  },
  {
    id: 'q44', number: 'COT-0044', clientId: 'c3', title: 'Catálogo en línea', status: 'viewed',
    updatedAt: '2026-11-24T09:30:00-04:00', validUntil: '2026-12-08',
    lines: [
      { description: 'Catálogo de 120 productos', qty: 1, unitCents: 4200000 },
      { description: 'Capacitación al personal', qty: 2, unitCents: 250000 },
    ],
  },
  {
    id: 'q43', number: 'COT-0043', clientId: 'c4', title: 'Sistema de citas', status: 'accepted',
    updatedAt: '2026-11-20T11:45:00-04:00', validUntil: '2026-12-04',
    lines: [
      { description: 'Agenda en línea con recordatorios', qty: 1, unitCents: 5500000 },
    ],
  },
  {
    id: 'q42', number: 'COT-0042', clientId: 'c2', title: 'Fotos para redes', status: 'rejected',
    updatedAt: '2026-11-18T15:20:00-04:00', validUntil: '2026-12-02',
    lines: [
      { description: 'Sesión de fotos (30 piezas)', qty: 1, unitCents: 1800000 },
    ],
  },
  {
    id: 'q41', number: 'COT-0041', clientId: 'c1', title: 'Mantenimiento mensual', status: 'accepted',
    updatedAt: '2026-11-15T08:10:00-04:00', validUntil: '2026-11-29',
    lines: [
      { description: 'Mantenimiento web (mensual)', qty: 3, unitCents: 350000 },
    ],
  },
];

export const quoteTotalCents = (q: Quote): number =>
  q.lines.reduce((sum, l) => sum + l.qty * l.unitCents, 0);

export const formatMoney = (cents: number): string =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP', minimumFractionDigits: 0 })
    .format(cents / 100)
    .replace('DOP', 'RD$');

export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat('es-DO', { day: 'numeric', month: 'short' }).format(new Date(iso));

interface StoreValue {
  quotes: Quote[];
  clients: Client[];
  removeQuote: (id: string) => Quote | undefined;
  restoreQuote: (q: Quote) => void;
  duplicateQuote: (id: string) => void;
  /** Simula la consulta al servidor: el cliente abrió o aceptó una cotización. */
  refreshQuotes: () => Promise<string | null>;
  clientById: (id: string) => Client | undefined;
}

const StoreContext = createContext<StoreValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [quotes, setQuotes] = useState<Quote[]>(initialQuotes);
  const [clients] = useState<Client[]>(initialClients);

  const clientById = (id: string) => clients.find((c) => c.id === id);

  const removeQuote = (id: string) => {
    const removed = quotes.find((q) => q.id === id);
    setQuotes((prev) => prev.filter((q) => q.id !== id));
    return removed;
  };

  const restoreQuote = (q: Quote) =>
    setQuotes((prev) => [...prev, q].sort((a, b) => b.number.localeCompare(a.number)));

  const duplicateQuote = (id: string) =>
    setQuotes((prev) => {
      const src = prev.find((q) => q.id === id);
      if (!src) return prev;
      const next = Math.max(...prev.map((q) => Number(q.number.slice(4)))) + 1;
      const copy: Quote = {
        ...src,
        id: `q${next}`,
        number: `COT-${String(next).padStart(4, '0')}`,
        status: 'draft',
        updatedAt: new Date().toISOString(),
      };
      return [copy, ...prev];
    });

  const refreshQuotes = () =>
    new Promise<string | null>((resolve) => {
      setTimeout(() => {
        let message: string | null = null;
        setQuotes((prev) => {
          const sent = prev.find((q) => q.status === 'sent');
          if (!sent) return prev;
          const client = clients.find((c) => c.id === sent.clientId);
          message = `${client?.name ?? 'El cliente'} abrió ${sent.number}`;
          return prev.map((q) =>
            q.id === sent.id ? { ...q, status: 'viewed', updatedAt: new Date().toISOString() } : q
          );
        });
        resolve(message);
      }, 1200);
    });

  return (
    <StoreContext.Provider
      value={{ quotes, clients, removeQuote, restoreQuote, duplicateQuote, refreshQuotes, clientById }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreValue => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
