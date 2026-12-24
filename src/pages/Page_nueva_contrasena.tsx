import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

// Destino del enlace de recuperación: el usuario llega con sesión temporal y define la nueva contraseña.
const Page_nueva_contrasena: React.FC = () => {
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        if (password.length < 12) {
            setErrorMsg('La contraseña debe tener al menos 12 caracteres.');
            return;
        }
        if (password !== confirm) {
            setErrorMsg('Las contraseñas no coinciden.');
            return;
        }
        setLoading(true);
        const { error } = await supabase.auth.updateUser({ password });
        setLoading(false);
        if (error) {
            setErrorMsg('No se pudo cambiar la contraseña. Solicita un enlace nuevo.');
        } else {
            navigate('/1_dashboard_ia');
        }
    };

    return (
        <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center p-6 w-full">
            <main className="w-full max-w-[440px] flex flex-col gap-8">
                <div className="flex flex-col items-center md:items-start gap-2">
                    <div className="text-4xl font-black tracking-tighter text-sky-900 mb-2">JAZM.IO</div>
                    <h1 className="font-headline text-2xl font-bold text-on-surface">Nueva contraseña</h1>
                    <p className="text-on-surface-variant">Usa al menos 12 caracteres.</p>
                </div>
                <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-2xl shadow-sky-900/5">
                    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                        {errorMsg && <div role="alert" className="text-error text-sm font-semibold bg-error-container p-3 rounded-lg text-center">{errorMsg}</div>}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-on-surface-variant ml-1 uppercase tracking-wider" htmlFor="new-password">Nueva contraseña</label>
                            <input id="new-password" type="password" autoComplete="new-password" minLength={12} required value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-surface-container-high border-none rounded-xl py-4 px-4 focus:ring-2 focus:ring-primary/40 text-on-surface" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-on-surface-variant ml-1 uppercase tracking-wider" htmlFor="confirm-password">Repite la contraseña</label>
                            <input id="confirm-password" type="password" autoComplete="new-password" minLength={12} required value={confirm} onChange={e => setConfirm(e.target.value)} className="w-full bg-surface-container-high border-none rounded-xl py-4 px-4 focus:ring-2 focus:ring-primary/40 text-on-surface" />
                        </div>
                        <button disabled={loading} type="submit" className="mt-4 disabled:opacity-50 bg-gradient-to-r from-primary to-primary-container text-on-primary py-4 rounded-xl font-bold text-lg">
                            {loading ? 'Guardando...' : 'Guardar contraseña'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default Page_nueva_contrasena;
