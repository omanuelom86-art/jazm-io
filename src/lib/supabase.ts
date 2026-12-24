import { createClient } from '@supabase/supabase-js';

/**
 * Cliente de Supabase.
 * Los datos se aíslan por usuario con RLS (auth.uid() = user_id).
 * No usar metadatos editables por el usuario (user_metadata) para filtrar datos.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en las variables de entorno.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Id del usuario autenticado (el que usan las políticas RLS).
export const getCurrentUserId = async (): Promise<string | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id ?? null;
};

/**
 * Consulta sobre una tabla. El filtrado por dueño lo hace RLS en Supabase.
 * Uso: const { data } = await supabaseFromTenant('leads').select('*')
 */
export const supabaseFromTenant = (table: string) => {
    return supabase.from(table);
};
