import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from './ui/Modal';
import { navAreas, type NavItem } from '../lib/navigation';

/** Búsqueda rápida de pantallas. Se abre con Ctrl+K (o Cmd+K en Mac). */
const CommandPalette: React.FC = () => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setOpen(v => !v);
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, []);

    useEffect(() => { if (!open) setQuery(''); }, [open]);

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();
        const flat = navAreas.flatMap(a => a.items.map(item => ({ area: a.title, item })));
        return flat
            .filter(({ area, item }) => !q || `${area} ${item.name}`.toLowerCase().includes(q))
            .slice(0, 8);
    }, [query]);

    const go = (item: NavItem) => {
        setOpen(false);
        navigate(`/${item.path}`);
    };

    return (
        <Modal open={open} title="Buscar pantalla" onClose={() => setOpen(false)}>
            <label htmlFor="palette-input" className="sr-only">Buscar pantalla</label>
            <input
                id="palette-input"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && results[0]) go(results[0].item); }}
                placeholder="Escribe el nombre de una pantalla"
                autoComplete="off"
                className="w-full rounded-xl border border-outline/30 bg-white px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/40"
            />
            <ul className="mt-3 max-h-72 overflow-y-auto" role="listbox" aria-label="Resultados">
                {results.length === 0 && <li className="px-3 py-2 text-sm text-on-surface-variant">Sin resultados para &quot;{query}&quot;.</li>}
                {results.map(({ area, item }) => (
                    <li key={item.path}>
                        <button type="button" onClick={() => go(item)} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-container-high">
                            <span className="block font-semibold text-on-surface">{item.name}</span>
                            <span className="block text-xs text-on-surface-variant">{area}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </Modal>
    );
};

export default CommandPalette;
