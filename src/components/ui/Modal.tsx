import React, { useEffect, useRef } from 'react';

interface ModalProps {
    open: boolean;
    title: string;
    onClose: () => void;
    children: React.ReactNode;
    footer?: React.ReactNode;
}

/**
 * Ventana modal accesible: se cierra con la X, con Esc o haciendo clic fuera.
 * Al cerrarse devuelve el foco al elemento que la abrió.
 */
const Modal: React.FC<ModalProps> = ({ open, title, onClose, children, footer }) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const titleId = React.useId();
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    // Solo depende de "open": así el foco no salta en cada render.
    useEffect(() => {
        if (!open) return;
        const previous = document.activeElement as HTMLElement | null;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCloseRef.current(); };
        document.addEventListener('keydown', onKey);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const first = panelRef.current?.querySelector<HTMLElement>('input, textarea, select') ?? panelRef.current;
        first?.focus();
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = previousOverflow;
            previous?.focus();
        };
    }, [open]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-on-surface/40" onClick={onClose} aria-hidden="true" />
            <div ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId} className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                <div className="mb-4 flex items-start justify-between gap-4">
                    <h2 id={titleId} className="font-headline text-lg font-bold text-on-surface">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-lg p-1 text-on-surface-variant hover:bg-surface-container-high">
                        <span className="material-symbols-outlined" aria-hidden="true">close</span>
                    </button>
                </div>
                {children}
                {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
            </div>
        </div>
    );
};

export default Modal;
