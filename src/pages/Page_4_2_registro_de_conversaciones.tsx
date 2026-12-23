import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { MensajeWA, agruparConversaciones, filtrarConversaciones, Conversacion } from '../lib/bandeja';
import { PLANTILLAS_APROBADAS, dentroDeVentana } from '../lib/plantillas';

// Bandeja de WhatsApp sobre las tablas en vivo: mensajes_whatsapp y whatsapp_conversaciones.
// Solo lee y marca como leído. No envía mensajes: eso requiere confirmación explícita.

interface FilaMensaje {
  id: string;
  wamid: string;
  telefono: string;
  nombre_perfil: string | null;
  tipo: string;
  texto: string | null;
  fecha: string;
  direccion: string;
}

interface FilaConversacion {
  telefono: string;
  no_leidos: number | null;
}

const Page_4_2_registro_de_conversaciones: React.FC = () => {
  const [mensajes, setMensajes] = useState<MensajeWA[]>([]);
  const [noLeidos, setNoLeidos] = useState<Record<string, number>>({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [borrador, setBorrador] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [avisoEnvio, setAvisoEnvio] = useState<string | null>(null);
  const [plantillaElegida, setPlantillaElegida] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const [msgs, convs] = await Promise.all([
      supabase
        .from('mensajes_whatsapp')
        .select('id, wamid, telefono, nombre_perfil, tipo, texto, fecha, direccion')
        .order('fecha', { ascending: false })
        .limit(1000),
      supabase.from('whatsapp_conversaciones').select('telefono, no_leidos'),
    ]);
    if (msgs.error || convs.error) {
      setError('No se pudieron cargar las conversaciones. Revisá la conexión y reintentá.');
    } else {
      const filas = (msgs.data ?? []) as FilaMensaje[];
      setMensajes(
        filas.map((f) => ({
          id: f.id,
          wa_message_id: f.wamid,
          from_phone: f.telefono,
          from_name: f.nombre_perfil,
          msg_type: f.tipo,
          body: f.texto,
          sent_at: f.fecha,
          assigned_to: null,
          // Solo los entrantes cuentan como sin leer.
          read_at: f.direccion === 'entrante' ? null : f.fecha,
          direccion: f.direccion === 'saliente' ? 'saliente' : 'entrante',
        })),
      );
      const mapa: Record<string, number> = {};
      for (const c of (convs.data ?? []) as FilaConversacion[]) mapa[c.telefono] = c.no_leidos ?? 0;
      setNoLeidos(mapa);
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const conversaciones = useMemo(() => {
    return agruparConversaciones(mensajes).map((c) => ({
      ...c,
      // El contador real viene de whatsapp_conversaciones.no_leidos.
      sinLeer: noLeidos[c.telefono] ?? c.sinLeer,
    }));
  }, [mensajes, noLeidos]);

  const visibles = useMemo(() => filtrarConversaciones(conversaciones, busqueda), [conversaciones, busqueda]);
  const actual: Conversacion | undefined = conversaciones.find((c) => c.telefono === seleccionado);

  const ultimoEntrante = actual?.mensajes.filter((m) => m.direccion !== 'saliente').slice(-1)[0]?.sent_at ?? null;
  const ventanaAbierta = dentroDeVentana(ultimoEntrante);

  const enviar = async () => {
    if (!actual) return;
    const plantilla = PLANTILLAS_APROBADAS.find((p) => p.name === plantillaElegida);
    const texto = borrador.trim();
    if (!plantilla && !texto) return;
    if (!plantilla && !ventanaAbierta) {
      setAvisoEnvio('Pasaron más de 24 horas desde el último mensaje. Elegí una plantilla aprobada.');
      return;
    }
    const resumen = plantilla ? `plantilla "${plantilla.name}"` : `"${texto}"`;
    if (!confirm(`¿Enviar a ${actual.nombre} (${actual.telefono}) ${resumen}?`)) return;
    setEnviando(true);
    setAvisoEnvio(null);
    const { data: sesion } = await supabase.auth.getSession();
    const token = sesion.session?.access_token;
    const res = await fetch('/api/whatsapp/enviar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` },
      body: JSON.stringify({ telefono: actual.telefono, texto: plantilla ? undefined : texto, plantilla: plantilla ? { name: plantilla.name, language: plantilla.language } : undefined }),
    });
    setEnviando(false);
    if (!res.ok) {
      setAvisoEnvio(`No se envió: ${await res.text()}`);
      return;
    }
    setBorrador('');
    setPlantillaElegida('');
    await cargar();
  };

  const abrir = async (c: Conversacion) => {
    setSeleccionado(c.telefono);
    if (!c.sinLeer) return;
    const { error: e } = await supabase
      .from('whatsapp_conversaciones')
      .update({ no_leidos: 0 })
      .eq('telefono', c.telefono);
    if (e) {
      setError('No se pudo marcar como leído. Reintentá.');
      return;
    }
    setNoLeidos((prev) => ({ ...prev, [c.telefono]: 0 }));
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-2">Bandeja de WhatsApp</h1>
        <p className="text-slate-700">Conversaciones recibidas y su historial por contacto.</p>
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
              Todavía no hay mensajes recibidos.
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
              <div className="border-b border-slate-300 pb-4">
                <h2 className="text-xl font-bold text-slate-900">{actual.nombre}</h2>
                <p className="text-sm text-slate-700">Teléfono: {actual.telefono}</p>
              </div>

              <div className="flex flex-col gap-2 border-t border-slate-300 pt-4">
                {!ventanaAbierta && (
                  <p className="text-sm text-slate-800">Fuera de 24 horas: solo se puede enviar una plantilla aprobada.</p>
                )}
                {avisoEnvio && <p role="alert" className="text-sm font-semibold text-red-900">{avisoEnvio}</p>}
                <label htmlFor="plantilla" className="text-sm font-semibold text-slate-900">Plantilla (opcional)</label>
                <select id="plantilla" value={plantillaElegida} onChange={(e) => setPlantillaElegida(e.target.value)} className="rounded-xl border border-slate-500 bg-white px-3 py-2 text-slate-900">
                  <option value="">Sin plantilla: texto libre</option>
                  {PLANTILLAS_APROBADAS.map((p) => <option key={p.name} value={p.name}>{p.descripcion}</option>)}
                </select>
                {PLANTILLAS_APROBADAS.length === 0 && (
                  <p className="text-xs text-slate-700">Todavía no hay plantillas aprobadas por Meta.</p>
                )}
                <label htmlFor="borrador" className="sr-only">Mensaje</label>
                <textarea id="borrador" value={borrador} onChange={(e) => setBorrador(e.target.value)} disabled={!!plantillaElegida || (!ventanaAbierta && !plantillaElegida)} rows={3} placeholder={ventanaAbierta ? 'Escribí el mensaje' : 'Fuera de 24 horas'} className="w-full rounded-xl border border-slate-500 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-600 disabled:opacity-60" />
                <button type="button" onClick={enviar} disabled={enviando || (!borrador.trim() && !plantillaElegida)} className="self-end rounded-xl bg-slate-900 px-5 py-2 font-semibold text-white disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900">
                  {enviando ? 'Enviando…' : 'Enviar'}
                </button>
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
