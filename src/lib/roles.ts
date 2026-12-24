import { useEffect, useState } from 'react';
import { supabase } from './supabase';

/**
 * Roles de JAZM.IO (de mayor a menor acceso):
 * - plataforma: dueño de la plataforma. Ve todo, incluida el área Plataforma.
 * - admin: administrador de una empresa. Ve todo menos Plataforma.
 * - agente: vendedor/operador. Ve Inicio, Clientes y Ayuda.
 *
 * Quién es quién:
 * - VITE_PLATFORM_ADMIN_EMAILS: correos con rol plataforma.
 * - VITE_ADMIN_EMAILS: correos con rol admin.
 * - app_metadata.role (asignado desde el servidor de Supabase) también cuenta.
 * Sin una de estas marcas, el usuario es agente.
 *
 * Nota: esto oculta el menú en el navegador. La protección real de los datos
 * debe estar en las políticas RLS de Supabase.
 */
export type Role = 'plataforma' | 'admin' | 'agente';

const list = (v: string | undefined) => (v ?? '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
const platformEmails = list(import.meta.env.VITE_PLATFORM_ADMIN_EMAILS);
const adminEmails = list(import.meta.env.VITE_ADMIN_EMAILS);

export function resolveRole(email: string, appRole?: string): Role {
    const e = email.toLowerCase();
    if (platformEmails.includes(e) || appRole === 'plataforma') return 'plataforma';
    if (adminEmails.includes(e) || appRole === 'admin') return 'admin';
    return 'agente';
}

export function useUserRole() {
    const [state, setState] = useState<{ role: Role; email: string; loading: boolean }>({ role: 'agente', email: '', loading: true });
    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            const user = data.user;
            const email = user?.email ?? '';
            const appRole = (user?.app_metadata as { role?: string } | undefined)?.role;
            setState({ role: resolveRole(email, appRole), email, loading: false });
        });
    }, []);
    return state;
}
