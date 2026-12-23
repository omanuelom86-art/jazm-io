import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  MensajeWA,
  agruparConversaciones,
  filtrarConversaciones,
  Conversacion,
} from '../lib/bandeja';

// Bandeja de WhatsApp: lista de conversaciones, historial del contacto y asignación.
// Solo lee y asigna. No envía mensajes: eso requiere confirmación explícita.

const Page_4_2_registro_de_conversaciones: React.FC = () => {
  const [mensajes, setMensajes] = useState<MensajeWA[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [usuarioId, setUsuarioId] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const { data, error: e } = await supabase
      .from('wa_messages')
      .select('id, wa_message_id, from_phone, from_name, msg_type, body, sent_at, assigned_to, read_at')
      .order('sent_at', { ascending: false })
      .limit(1000);
    if (e) {
      setError('No se pudieron cargar las conversaciones. Revisá la conexión y reintentá.');
    } else {
      setMensajes((data ?? []) as MensajeWA[]);
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
    supabase.auth.getUser().then(({ data }) => setUsuarioId(data.user?.id ?? null));
  }, [cargar]);

  const conversaciones = useMemo(() => agruparConversaciones(mensajes), [mensajes]);
  const visibles = useMemo(() => filtrarConversaciones(conversaciones, busqueda), [conversaciones, busqueda]);
  const actual: Conversacion | undefined = conversaciones.find((c) => c.telefono === seleccionado);

  const abrir = async (c: Conversacion) => {
    setSeleccionado(c.telefono);
    const pendientes = c.mensajes.filter((m) => m.read_at === null).map((m) => m.id);
    if (pendientes.length === 0) return;
    const ahora = new Date().toISOString();
    const { error: e } = await supabase
      .from('wa_messages')
      .update({ read_at: ahora })
      .in('id', pendientes);
    if (e) {
      setError('No se pudo marcar como leído. Reintentá.');
      return;
    }
    setMensajes((prev) => prev.map((m) => (pendientes.includes(m.id) ? { ...m, read_at: ahora } : m)));
  };

  const asignar = async (valor: string | null) => {
    if (!actual) return;
    const ids = actual.mensajes.map((m) => m.id);
    const { error: e } = await supabase.from('wa_messages').update({ assigned_to: valor }).in('id', ids);
    if (e) {
      setError('No se pudo asignar la conversación. Reintentá.');
      return;
    }
    setMensajes((prev) => prev.map((m) => (ids.includes(m.id) ? { ...m, assigned_to: valor } : m)));
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2">Bandeja de WhatsApp</h1>
        <p className="text-slate-700">Conversaciones recibidas, historial por contacto y responsable de cada una.</p>
      </header>

      {error && (
        <div role="alert" className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-red-700 bg-red-50 px-4 py-3 text-red-900">
          <span>{error}</span>
          <button type="button" onClick={cargar} className="rounded-lg border border-red-900 px-3 py-1 font-semibold hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-900">
            Reintentar
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section aria-label="Lista de conversaciones" className="lg:col-span-4 flex flex-col gap-3">
          <label htmlFor="buscar-conversacion" className="sr-only">Buscar por nombre o teléfono</label>
          <input
            id="buscar-conversacion"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o teléfono"
            className="w-full rounded-xl border border-slate-500 bg-white px-4 py-2 text-slate-900 placeholder:text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          />

          {cargando && <p className="text-slate-700" role="status">Cargando conversaciones…</p>}

          {!cargando && !error && conversaciones.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-500 p-6 text-center text-slate-700">
              Todavía no hay mensajes recibidos. Aparecerán aquí cuando un cliente escriba al número conectado.
            </p>
          )}

          {!cargando && conversaciones.length > 0 && visibles.length === 0 && (
            <p className="text-slate-700">Ninguna conversación coincide con la búsqueda.</p>
          )}

          <ul className="flex flex-col gap-2">
            {visibles.map((c) => {
              const activa = c.telefono === seleccionado;
              return (
                <li key={c.telefono}>
                  <button
                    type="button"
                    onClick={() => abrir(c)}
                    aria-current={activa ? 'true' : undefined}
                    className={`w-full text-left rounded-xl border px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                      activa ? 'border-slate-900 bg-slate-100' : 'border-slate-400 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 truncate">{c.nombre}</span>
                      {c.sinLeer > 0 && (
                        <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-bold text-white" aria-label={`${c.sinLeer} sin leer`}>
                          {c.sinLeer}
                        </span>
                      )}
                    </span>
                    <span className="block text-sm text-slate-700 truncate">{c.ultimoTexto}</span>
                    <span className="block text-xs text-slate-600">{new Date(c.ultimaFecha).toLocaleString('es-CR')}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-label="Historial de la conversación" className="lg:col-span-8 rounded-2xl border border-slate-400 bg-white p-6 min-h-[320px]">
          {!actual && <p className="text-slate-700">Elegí una conversación para ver su historial.</p>}

          {actual && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{actual.nombre}</h2>
                  <p className="text-sm text-slate-700">Teléfono: {actual.telefono}</p>
                </div>
                <div className="flex items-center gap-2">
                  {actual.asignadoA ? (
                    <>
                      <span className="text-sm text-slate-800">
                        {actual.asignadoA === usuarioId ? 'Asignada a vos' : 'Asignada a otra persona'}
                      </span>
                      <button type="button" onClick={() => asignar(null)} className="rounded-lg border border-slate-700 px-3 py-1 text-sm font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900">
                        Quitar asignación
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => usuarioId && asignar(usuarioId)} disabled={!usuarioId} className="rounded-lg bg-slate-900 px-3 py-1 text-sm font-semibold text-white disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900">
                      Asignarme
                    </button>
                  )}
                </div>
              </div>

              <ol className="flex flex-col gap-3" aria-label="Mensajes">
                {actual.mensajes.map((m) => (
                  <li key={m.id} className="rounded-xl bg-slate-100 px-4 py-3">
                    <p className="whitespace-pre-wrap break-words text-slate-900">{m.body ?? `[${m.msg_type}]`}</p>
                    <p className="mt-1 text-xs text-slate-700">{new Date(m.sent_at).toLocaleString('es-CR')}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Page_4_2_registro_de_conversaciones;
