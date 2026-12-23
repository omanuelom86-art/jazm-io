import React, { useEffect, useId, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { validarResultadoLlamada } from '../lib/cadencia';
import { RESULTADOS_LABEL, ResultadoContacto } from '../types/crm';

// Modal para registrar el resultado de una llamada, WhatsApp o visita a un contacto.
// Guarda en call_results. Usa las mismas reglas que la lógica de cadencia.

type Canal = 'llamada' | 'whatsapp' | 'presencial';

const CANALES: { valor: Canal; etiqueta: string }[] = [
  { valor: 'llamada', etiqueta: 'Llamada' },
  { valor: 'whatsapp', etiqueta: 'WhatsApp' },
  { valor: 'presencial', etiqueta: 'Presencial' },
];

interface Props {
  contactId: string;
  leadId?: string | null;
  nombreContacto: string;
  onGuardado: () => void;
  onCerrar: () => void;
}

const RegistrarResultadoLlamada: React.FC<Props> = ({ contactId, leadId = null, nombreContacto, onGuardado, onCerrar }) => {
  const [canal, setCanal] = useState<Canal>('llamada');
  const [resultado, setResultado] = useState<ResultadoContacto | ''>('');
  const [notas, setNotas] = useState('');
  const [errores, setErrores] = useState<string[]>([]);
  const [guardando, setGuardando] = useState(false);
  const tituloId = useId();
  const primerCampo = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    primerCampo.current?.focus();
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !guardando) onCerrar();
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [guardando, onCerrar]);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const erroresValidacion = validarResultadoLlamada({ channel: canal, result: resultado, notes: notas });
    if (!resultado) erroresValidacion.unshift('Elegí un resultado.');
    if (erroresValidacion.length > 0) {
      setErrores(erroresValidacion);
      return;
    }
    setGuardando(true);
    setErrores([]);
    const { error } = await supabase.from('call_results').insert({
      contact_id: contactId,
      lead_id: leadId,
      channel: canal,
      result: resultado,
      notes: notas.trim() || null,
    });
    setGuardando(false);
    if (error) {
      setErrores(['No se pudo guardar el resultado. Revisá la conexión y reintentá.']);
      return;
    }
    onGuardado();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby={tituloId} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <h2 id={tituloId} className="text-xl font-bold text-slate-900">Registrar resultado</h2>
        <p className="mb-5 text-sm text-slate-700">Contacto: {nombreContacto}</p>

        {errores.length > 0 && (
          <div role="alert" className="mb-4 rounded-xl border border-red-700 bg-red-50 px-4 py-3 text-sm text-red-900">
            <ul className="list-disc pl-5">
              {errores.map((er) => <li key={er}>{er}</li>)}
            </ul>
          </div>
        )}

        <form onSubmit={guardar} className="flex flex-col gap-5">
          <fieldset>
            <legend className="mb-2 text-sm font-bold text-slate-900">Canal</legend>
            <div className="flex flex-wrap gap-2">
              {CANALES.map((c, i) => (
                <label key={c.valor} className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-semibold ${canal === c.valor ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-600 text-slate-900'} has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2`}>
                  <input
                    ref={i === 0 ? (el) => { primerCampo.current = el; } : undefined}
                    type="radio"
                    name="canal"
                    value={c.valor}
                    checked={canal === c.valor}
                    onChange={() => setCanal(c.valor)}
                    className="sr-only"
                  />
                  {c.etiqueta}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-bold text-slate-900">Resultado</legend>
            <div className="flex flex-col gap-2">
              {(Object.keys(RESULTADOS_LABEL) as ResultadoContacto[]).map((r) => (
                <label key={r} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-slate-900 ${resultado === r ? 'border-slate-900 bg-slate-100' : 'border-slate-400'} has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2`}>
                  <input type="radio" name="resultado" value={r} checked={resultado === r} onChange={() => setResultado(r)} className="h-4 w-4 accent-slate-900" />
                  {RESULTADOS_LABEL[r]}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor={`${tituloId}-notas`} className="mb-2 block text-sm font-bold text-slate-900">Notas (opcional)</label>
            <textarea
              id={`${tituloId}-notas`}
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              maxLength={500}
              rows={3}
              className="w-full rounded-xl border border-slate-500 px-3 py-2 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            />
            <p className="mt-1 text-right text-xs text-slate-600">{notas.length}/500</p>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={onCerrar} disabled={guardando} className="rounded-lg border border-slate-700 px-4 py-2 font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900">
              {guardando ? 'Guardando…' : 'Guardar resultado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegistrarResultadoLlamada;
