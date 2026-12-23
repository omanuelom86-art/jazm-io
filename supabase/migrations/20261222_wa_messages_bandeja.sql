-- Permite a los usuarios autenticados asignar conversaciones y marcarlas como leídas.
-- Solo se pueden cambiar assigned_to y read_at; el resto de columnas sigue solo lectura.
-- Repetible. NO aplicar al proyecto en vivo sin revisión previa.

DROP POLICY IF EXISTS "Authenticated update wa_messages bandeja" ON public.wa_messages;
CREATE POLICY "Authenticated update wa_messages bandeja" ON public.wa_messages
    FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

REVOKE UPDATE ON public.wa_messages FROM authenticated;
GRANT UPDATE (assigned_to, read_at) ON public.wa_messages TO authenticated;
