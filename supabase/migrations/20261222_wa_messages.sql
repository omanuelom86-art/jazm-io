-- Mensajes entrantes de WhatsApp. Se escriben desde el webhook con la clave de servicio (que salta RLS).
-- wa_message_id es único: si Meta reenvía un mensaje, no se duplica.
-- NO aplicar al proyecto en vivo sin revisión previa.

CREATE TABLE IF NOT EXISTS public.wa_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wa_message_id TEXT NOT NULL UNIQUE,
    phone_number_id TEXT,
    from_phone TEXT NOT NULL,
    from_name TEXT,
    msg_type TEXT NOT NULL,
    body TEXT,
    sent_at TIMESTAMPTZ NOT NULL,
    received_at TIMESTAMPTZ DEFAULT NOW(),
    raw JSONB,
    assigned_to UUID REFERENCES auth.users(id),
    read_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS wa_messages_from_idx ON public.wa_messages (from_phone, sent_at);

ALTER TABLE public.wa_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated read wa_messages" ON public.wa_messages;
CREATE POLICY "Authenticated read wa_messages" ON public.wa_messages
    FOR SELECT TO authenticated USING (true);
