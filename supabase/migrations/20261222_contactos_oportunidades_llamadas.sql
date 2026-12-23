-- Contacto (persona) y oportunidad (traslado o voluntaria) separados.
-- Resultado de cada llamada o contacto registrado.
-- Supabase da permisos al rol authenticated sobre tablas nuevas de public.
-- NO aplicar al proyecto en vivo sin revisión. Probar primero en un proyecto de prueba.

CREATE TABLE IF NOT EXISTS public.contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
    cedula TEXT,
    full_name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    origin TEXT,
    current_operator TEXT,
    estimated_balance NUMERIC,
    UNIQUE (user_id, cedula)
);

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own contacts" ON public.contacts;
CREATE POLICY "Users manage own contacts" ON public.contacts
    FOR ALL TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- La tabla leads pasa a ser la oportunidad: se liga a un contacto y a un producto.
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS contact_id UUID REFERENCES public.contacts(id);
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS product TEXT
    CHECK (product IN ('traslado_rop', 'traslado_fcl', 'voluntaria'));

CREATE TABLE IF NOT EXISTS public.call_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    user_id UUID REFERENCES auth.users(id) DEFAULT auth.uid(),
    contact_id UUID REFERENCES public.contacts(id) ON DELETE CASCADE,
    lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
    channel TEXT NOT NULL DEFAULT 'llamada' CHECK (channel IN ('llamada', 'whatsapp', 'presencial')),
    result TEXT NOT NULL CHECK (result IN (
        'contesto_interesado', 'contesto_pide_cita', 'contesto_mas_adelante',
        'contesto_no_interesado', 'no_contesto', 'numero_incorrecto'
    )),
    notes TEXT
);

ALTER TABLE public.call_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own call results" ON public.call_results;
CREATE POLICY "Users manage own call results" ON public.call_results
    FOR ALL TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
