import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Modal from './Modal';
import { uiStore } from '../../lib/ui';

const toastStyles: Record<string, string> = {
    info: 'bg-on-surface text-white',
    success: 'bg-secondary text-white',
    error: 'bg-error text-white',
};

/** Monta las notificaciones y los diálogos de la app. Va una sola vez en App. */
const UIHost: React.FC = () => {
    const toasts = useSyncExternalStore(uiStore.subscribe, uiStore.getToasts);
    const dialog = useSyncExternalStore(uiStore.subscribe, uiStore.getDialog);
    const [text, setText] = useState('');

    useEffect(() => { setText(''); }, [dialog]);

    const close = () => uiStore.closeDialog(dialog?.kind === 'text' ? { text: null } : { confirmed: false });

    return (
        <>
            <div className="pointer-events-none fixed bottom-6 right-6 z-[110] flex w-80 flex-col gap-3" aria-live="polite">
                {toasts.map(t => (
                    <div key={t.id} role={t.type === 'error' ? 'alert' : 'status'} className={`pointer-events-auto flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm shadow-lg ${toastStyles[t.type]}`}>
                        <span>{t.message}</span>
                        <button type="button" aria-label="Cerrar aviso" onClick={() => uiStore.dismissToast(t.id)} className="shrink-0 opacity-80 hover:opacity-100">
                            <span className="material-symbols-outlined text-base" aria-hidden="true">close</span>
                        </button>
                    </div>
                ))}
            </div>

            {dialog?.kind === 'text' && (
                <Modal open title={dialog.title} onClose={close} footer={
                    <>
                        <button type="button" onClick={close} className="rounded-xl px-4 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high">Cancelar</button>
                        <button type="submit" form="jazm-text-dialog" disabled={!text.trim()} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-on-primary disabled:opacity-50">{dialog.submitLabel ?? 'Guardar'}</button>
                    </>
                }>
                    <form id="jazm-text-dialog" onSubmit={e => { e.preventDefault(); if (text.trim()) uiStore.closeDialog({ text: text.trim() }); }}>
                        <label htmlFor="jazm-text-input" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{dialog.label}</label>
                        <input id="jazm-text-input" value={text} onChange={e => setText(e.target.value)} placeholder={dialog.placeholder} autoComplete="off" className="w-full rounded-xl border border-outline/30 bg-white px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/40" />
                    </form>
                </Modal>
            )}

            {dialog?.kind === 'confirm' && (
                <Modal open title={dialog.title} onClose={close} footer={
                    <>
                        <button type="button" onClick={close} className="rounded-xl px-4 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high">Cancelar</button>
                        <button type="button" onClick={() => uiStore.closeDialog({ confirmed: true })} className={`rounded-xl px-4 py-2 text-sm font-bold text-white ${dialog.destructive ? 'bg-error' : 'bg-primary'}`}>{dialog.confirmLabel ?? 'Confirmar'}</button>
                    </>
                }>
                    <p className="text-sm text-on-surface-variant">{dialog.message}</p>
                </Modal>
            )}
        </>
    );
};

export default UIHost;
