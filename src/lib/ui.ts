// Sistema de notificaciones y diálogos de JAZM.IO.
// Reemplaza alert(), prompt() y confirm() del navegador, que no se pueden estilar ni son accesibles.

export type ToastType = 'info' | 'success' | 'error';

export interface ToastItem {
    id: number;
    message: string;
    type: ToastType;
}

export interface TextDialogRequest {
    kind: 'text';
    title: string;
    label: string;
    placeholder?: string;
    submitLabel?: string;
    resolve: (value: string | null) => void;
}

export interface ConfirmDialogRequest {
    kind: 'confirm';
    title: string;
    message: string;
    confirmLabel?: string;
    destructive?: boolean;
    resolve: (value: boolean) => void;
}

export type DialogRequest = TextDialogRequest | ConfirmDialogRequest;

type Listener = () => void;
let nextId = 1;
let toasts: ToastItem[] = [];
let dialog: DialogRequest | null = null;
const listeners = new Set<Listener>();

const emit = () => listeners.forEach(l => l());

export const uiStore = {
    subscribe(listener: Listener) {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
    },
    getToasts: () => toasts,
    getDialog: () => dialog,
    dismissToast(id: number) {
        toasts = toasts.filter(t => t.id !== id);
        emit();
    },
    closeDialog(result: { text?: string | null; confirmed?: boolean }) {
        if (!dialog) return;
        const current = dialog;
        dialog = null;
        if (current.kind === 'text') current.resolve(result.text ?? null);
        else current.resolve(!!result.confirmed);
        emit();
    },
};

/** Muestra un aviso breve que se cierra solo y puede cerrarse a mano. */
export function notify(message: string, type: ToastType = 'info') {
    const id = nextId++;
    toasts = [...toasts, { id, message, type }].slice(-4);
    emit();
    const duration = type === 'error' ? 7000 : 4500;
    window.setTimeout(() => uiStore.dismissToast(id), duration);
}

/** Pide un texto al usuario en un diálogo. Devuelve null si cancela. */
export function askText(options: Omit<TextDialogRequest, 'kind' | 'resolve'>): Promise<string | null> {
    return new Promise(resolve => {
        dialog = { kind: 'text', resolve, ...options };
        emit();
    });
}

/** Pide confirmación antes de una acción. Devuelve false si cancela. */
export function confirmAction(options: Omit<ConfirmDialogRequest, 'kind' | 'resolve'>): Promise<boolean> {
    return new Promise(resolve => {
        dialog = { kind: 'confirm', resolve, ...options };
        emit();
    });
}
