import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { proximaAccion, EventoHistorial } from '../lib/cadencia';
import { RESULTADOS_LABEL, ResultadoContacto } from '../types/crm';
import RegistrarResultadoLlamada from '../components/RegistrarResultadoLlamada';

type Lead = {
    id: string;
    prospecto_id: string | null;
    column_id: string;
    title: string;
    subtitle: string;
    amount: string;
    tag_text: string;
    tag_class: string;
    energy: number;
    energy_color: string;
};

const COLUMNS = [
    { id: 'prospeccion', name: 'Prospección', colorClass: 'bg-primary-container' },
    { id: 'cualificacion', name: 'Cualificación', colorClass: 'bg-primary' },
    { id: 'propuesta', name: 'Propuesta', colorClass: 'bg-secondary' },
    { id: 'negociacion', name: 'Negociación', colorClass: 'bg-tertiary' },
    { id: 'ganada', name: 'Ganada', colorClass: 'bg-secondary' }
];

const Page_3_1_vista_kanban_multi_estado: React.FC = () => {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
    const [totalValue, setTotalValue] = useState(0);
    const [resultados, setResultados] = useState<Record<string, EventoHistorial[]>>({});
    const [registrando, setRegistrando] = useState<{ contactId: string; nombre: string } | null>(null);

    // Resultados de llamada por contacto, para mostrar último resultado y próxima acción.
    const cargarResultados = async (lista: Lead[]) => {
        const ids = [...new Set(lista.map((l) => l.prospecto_id).filter((x): x is string => !!x))];
        if (ids.length === 0) { setResultados({}); return; }
        const { data, error } = await supabase
            .from('call_results')
            .select('prospecto_id, result, created_at')
            .in('prospecto_id', ids)
            .order('created_at', { ascending: true });
        if (error) { console.error('Error cargando resultados:', error); return; }
        const mapa: Record<string, EventoHistorial[]> = {};
        for (const r of (data ?? []) as (EventoHistorial & { prospecto_id: string })[]) {
            (mapa[r.prospecto_id] ??= []).push({ result: r.result as ResultadoContacto, created_at: r.created_at });
        }
        setResultados(mapa);
    };

    // Cargar datos en vivo!
    useEffect(() => {
        const fetchLeads = async () => {
            setLoading(true);
            const { data, error } = await supabase.from('leads').select('*');
            if (error) {
                console.error("Error cargando leads:", error);
            } else if (data) {
                setLeads(data);
                calcularTotal(data);
                cargarResultados(data);
            }
            setLoading(false);
        };
        fetchLeads();
    }, []);

    const calcularTotal = (data: Lead[]) => {
        const total = data.reduce((acc, curr) => {
            const num = parseInt(curr.amount.replace(/[^0-9]/g, '')) || 0;
            return acc + num;
        }, 0);
        setTotalValue(total);
    };

    const buscarContactos = async (texto: string) => {
        const q = texto.trim().replace(/[%_,()]/g, '');
        const { data } = await supabase
            .from('pensiones_prospectos')
            .select('id, nombre_completo, alias')
            .or(`nombre_completo.ilike.%${q}%,alias.ilike.%${q}%`)
            .limit(6);
        return (data ?? []) as { id: string; nombre_completo: string | null; alias: string }[];
    };

    // Contacto opcional: devuelve el id del prospecto elegido o creado, o null si se omite.
    const elegirContacto = async (): Promise<string | null> => {
        const texto = prompt('Contacto (opcional). Escribe nombre o alias para ligarlo. Déjalo vacío para no ligarlo ahora:');
        if (!texto || !texto.trim()) return null;
        const encontrados = await buscarContactos(texto);
        if (encontrados.length === 0) {
            if (!confirm(`No hay contacto con "${texto.trim()}". ¿Crear uno nuevo con ese nombre?`)) return null;
            const { data, error } = await supabase
                .from('pensiones_prospectos')
                .insert([{ nombre_completo: texto.trim(), etapa_embudo: 'nuevo' }])
                .select('id')
                .single();
            if (error || !data) {
                alert('No se pudo crear el contacto: ' + (error?.message ?? 'sin detalle'));
                return null;
            }
            return data.id as string;
        }
        const lista = encontrados.map((c, i) => `${i + 1}. ${c.nombre_completo ?? '(sin nombre)'} · ${c.alias}`).join('\n');
        const eleccion = prompt(`Coincidencias:\n${lista}\n\nEscribe el número a ligar (vacío = no ligar):`);
        const elegido = encontrados[Number(eleccion) - 1];
        return elegido ? elegido.id : null;
    };

    const ligarContacto = async (lead: Lead) => {
        const id = await elegirContacto();
        if (!id) return;
        const { error } = await supabase.from('leads').update({ prospecto_id: id }).eq('id', lead.id);
        if (error) {
            alert('No se pudo ligar el contacto: ' + error.message);
            return;
        }
        const actualizados = leads.map(l => l.id === lead.id ? { ...l, prospecto_id: id } : l);
        setLeads(actualizados);
        cargarResultados(actualizados);
    };

    const handleAddLead = async (columnId: string) => {
        const title = prompt('Nombre de la Empresa / Nuevo Trato:');
        if (!title) return;
        const amountInput = prompt('Monto del contrato (Escribe sólo números, ej. 45000):');
        const subtitle = prompt('Descripción Corta del Servicio:');
        const prospectoId = await elegirContacto();

        const { data: userResponse } = await supabase.auth.getUser();

        if (!userResponse.user) {
            alert('Debes iniciar sesión real primero.');
            return;
        }

        const newLead = {
            title,
            subtitle: subtitle || 'Suscripción o Servicio Nuevo',
            amount: amountInput ? `€${amountInput}` : '€0',
            column_id: columnId,
            tag_text: 'Reciente',
            tag_class: 'text-primary bg-primary-fixed',
            energy: Math.floor(Math.random() * (99 - 50 + 1) + 50),
            energy_color: 'text-secondary',
            user_id: userResponse.user.id,
            prospecto_id: prospectoId
        };

        const { data, error } = await supabase.from('leads').insert([newLead]).select();
        if (error) {
            alert('Error guardando en Supabase: ' + error.message);
        } else if (data) {
            const updatedLeads = [...leads, ...data];
            setLeads(updatedLeads);
            calcularTotal(updatedLeads);
        }
    };

    const onDragStart = (e: React.DragEvent, id: string) => {
        setDraggedLeadId(id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const onDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const onDrop = async (e: React.DragEvent, columnId: string) => {
        e.preventDefault();
        if (!draggedLeadId) return;

        const arrastrado = leads.find(l => l.id === draggedLeadId);
        if (columnId === 'ganada' && arrastrado && !arrastrado.prospecto_id) {
            alert('Para marcar como ganada, primero liga un contacto a esta oportunidad.');
            setDraggedLeadId(null);
            return;
        }

        // Actualización Optimista Visual (Instantáneo para el usuario)
        const updatedLeads = leads.map(lead => lead.id === draggedLeadId ? { ...lead, column_id: columnId } : lead);
        setLeads(updatedLeads);
        setDraggedLeadId(null);

        // Impacto en Base de Datos Real (Automático y sigiloso)
        const { error } = await supabase.from('leads').update({ column_id: columnId }).eq('id', draggedLeadId);
        if (error) {
            alert('Oh no! Hubo un error de sincronización de Supabase: ' + error.message);
        }
    };

    return (
        <div className="w-full h-full flex flex-col">
            {/* Toolbar Inteligente */}
            <section className="px-8 py-4 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <div>
                        <span className="text-[10px] uppercase tracking-widest text-outline font-bold">Valor Total Real</span>
                        <p className="text-xl font-headline font-extrabold text-primary">
                            ₡{totalValue.toLocaleString('es-CR')}
                        </p>
                    </div>
                    <div className="h-8 w-px bg-outline-variant"></div>
                    <div>
                        <span className="text-[10px] uppercase tracking-widest text-outline font-bold">Leads Activos en Servidor</span>
                        <p className="text-xl font-headline font-extrabold text-on-surface">
                            {loading ? '...' : leads.length}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => alert('Función de Filtros lista para enlazarse.')} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-high text-on-surface text-sm font-medium hover:bg-surface-container-highest transition-colors active:scale-95">
                        <span className="material-symbols-outlined text-sm" data-icon="filter_list">filter_list</span>
                        <span>Filtros</span>
                    </button>
                    <button onClick={() => alert('Administración de etapas lista.')} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-high text-on-surface text-sm font-medium hover:bg-surface-container-highest transition-colors active:scale-95">
                        <span className="material-symbols-outlined text-sm" data-icon="view_column">view_column</span>
                        <span>Gestionar Etapas</span>
                    </button>
                </div>
            </section>

            {/* Kanban Board - VIVO Y CONECTADO */}
            <section className="flex-1 overflow-x-auto px-8 pb-8 flex gap-6">
                {COLUMNS.map(col => {
                    const colLeads = leads.filter(l => l.column_id === col.id);
                    return (
                        <div
                            key={col.id}
                            className="flex-shrink-0 w-80 flex flex-col"
                            onDragOver={onDragOver}
                            onDrop={(e) => onDrop(e, col.id)}
                        >
                            <div className="flex items-center justify-between mb-4 px-2">
                                <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${col.colorClass}`}></span>
                                    <h3 className="font-headline font-bold text-sm">{col.name}</h3>
                                    <span className="text-xs font-medium text-outline bg-surface-container px-2 py-0.5 rounded-full">{colLeads.length}</span>
                                </div>
                                <button onClick={() => alert('Opciones de Etapa en Supabase.')} className="text-outline hover:text-primary transition-colors">
                                    <span className="material-symbols-outlined text-sm">more_horiz</span>
                                </button>
                            </div>

                            <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar min-h-[300px] pb-10">
                                {colLeads.map(lead => (
                                    <div
                                        key={lead.id}
                                        draggable="true"
                                        onDragStart={(e) => onDragStart(e, lead.id)}
                                        className={`group bg-surface-container-lowest p-4 rounded-xl shadow-sm hover:shadow-md transition-all border border-transparent hover:border-primary/40 cursor-grab active:cursor-grabbing ${draggedLeadId === lead.id ? 'opacity-50 scale-105 shadow-xl border-primary' : 'opacity-100'}`}
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-tighter ${lead.tag_class}`}>{lead.tag_text}</span>
                                            <div className={`flex items-center gap-1 font-bold text-xs ${lead.energy_color}`}>
                                                <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                                                <span>{lead.energy}</span>
                                            </div>
                                        </div>
                                        <h4 className="font-headline font-bold text-on-surface mb-1 leading-tight">{lead.title}</h4>
                                        <p className="text-xs text-outline mb-2">{lead.subtitle}</p>
                                        {(() => {
                                            const hist = lead.prospecto_id ? resultados[lead.prospecto_id] ?? [] : [];
                                            const ultimo = hist[hist.length - 1];
                                            const accion = lead.prospecto_id ? proximaAccion(hist) : null;
                                            return (
                                                <div className="mb-3 space-y-1 text-xs text-slate-800">
                                                    <p>
                                                        <span className="font-semibold">Último resultado: </span>
                                                        {ultimo ? RESULTADOS_LABEL[ultimo.result] : 'Sin llamadas registradas'}
                                                    </p>
                                                    <p>
                                                        <span className="font-semibold">Próxima acción: </span>
                                                        {!lead.prospecto_id
                                                            ? 'Sin contacto vinculado'
                                                            : accion === null
                                                                ? (hist.length ? 'Cerrado, no insistir' : 'Primer contacto pendiente')
                                                                : accion.accion === 'primer_contacto'
                                                                    ? 'Primer contacto'
                                                                    : `${accion.accion.replace(/_/g, ' ')} · ${accion.fecha.toLocaleDateString('es-CR')}`}
                                                    </p>
                                                </div>
                                            );
                                        })()}
                                        {!lead.prospecto_id && (
                                            <button
                                                type="button"
                                                onClick={() => ligarContacto(lead)}
                                                className="mb-3 w-full rounded-lg border border-dashed border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                                            >
                                                Ligar contacto
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            disabled={!lead.prospecto_id}
                                            onClick={() => lead.prospecto_id && setRegistrando({ contactId: lead.prospecto_id, nombre: lead.title })}
                                            className="mb-3 w-full rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                                        >
                                            Registrar resultado
                                        </button>
                                        <div className="flex items-center justify-between pt-3 border-t border-surface-container">
                                            <p className="font-bold text-sm text-primary">{lead.amount}</p>
                                        </div>
                                    </div>
                                ))}

                                {colLeads.length === 0 && !loading && (
                                    <div className="flex flex-col items-center justify-center h-48 bg-surface-container-low rounded-xl border border-dashed border-outline-variant opacity-60">
                                        <span className="material-symbols-outlined text-3xl mb-2">move_to_inbox</span>
                                        <p className="text-xs font-medium">Arrastre Real Aquí</p>
                                    </div>
                                )}

                                <button onClick={() => handleAddLead(col.id)} className="w-full py-3 border-2 border-dashed border-outline-variant rounded-xl text-outline hover:text-primary-container hover:bg-surface-container-highest hover:border-primary/40 transition-all text-xs font-bold flex items-center justify-center gap-2 mt-4 active:scale-95 shadow-sm">
                                    <span className="material-symbols-outlined text-sm">add</span>
                                    <span>Crear Lead Real Aquí</span>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </section>

            {registrando && (
                <RegistrarResultadoLlamada
                    contactId={registrando.contactId}
                    nombreContacto={registrando.nombre}
                    onGuardado={() => { setRegistrando(null); cargarResultados(leads); }}
                    onCerrar={() => setRegistrando(null)}
                />
            )}
        </div>
    );
};

export default Page_3_1_vista_kanban_multi_estado;
