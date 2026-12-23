// Tipos del modelo contacto + oportunidad + resultado de contacto.
// Espejo de supabase/migrations/20261222_contactos_oportunidades_llamadas.sql

export type ProductoOportunidad = 'traslado_rop' | 'traslado_fcl' | 'voluntaria';

export type ResultadoContacto =
  | 'contesto_interesado'
  | 'contesto_pide_cita'
  | 'contesto_mas_adelante'
  | 'contesto_no_interesado'
  | 'no_contesto'
  | 'numero_incorrecto';

export interface Contacto {
  id: string;
  cedula: string | null;
  full_name: string;
  phone: string | null;
  email: string | null;
  origin: string | null;
  current_operator: string | null;
  estimated_balance: number | null;
}

export interface Oportunidad {
  id: string;
  contact_id: string | null;
  product: ProductoOportunidad | null;
  column_id: string;
  title: string;
}

export interface ResultadoLlamada {
  id: string;
  contact_id: string;
  lead_id: string | null;
  channel: 'llamada' | 'whatsapp' | 'presencial';
  result: ResultadoContacto;
  notes: string | null;
  created_at: string;
}

export const RESULTADOS_LABEL: Record<ResultadoContacto, string> = {
  contesto_interesado: 'Contestó, interesado',
  contesto_pide_cita: 'Contestó, pide cita',
  contesto_mas_adelante: 'Contestó, más adelante',
  contesto_no_interesado: 'Contestó, no interesado',
  no_contesto: 'No contestó',
  numero_incorrecto: 'Número incorrecto',
};
