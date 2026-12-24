import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const Page_recuperar_password: React.FC = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleRecovery = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setLoading(true);
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/nueva_contrasena`,
        });
        setLoading(false);
        if (error) {
            setErrorMsg('No se pudo enviar el enlace. Inténtalo de nuevo en unos minutos.');
        } else {
            // Respuesta igual exista o no la cuenta, para no revelar correos registrados.
            setSent(true);
        }
    };

    return (
        <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center p-6 selection:bg-primary-fixed-dim selection:text-on-primary-fixed w-full">

            <header className="fixed top-4 left-1/2 -translate-x-1/2 w-[90%] md:w-[400px] rounded-full z-50 bg-slate-50/80 backdrop-blur-xl shadow-2xl shadow-sky-900/5 flex justify-between items-center px-6 py-3">
                <button type="button" className="flex items-center gap-3" onClick={() => navigate('/jazmio_ingreso')}>
                    <span className="material-symbols-outlined text-primary text-xl" aria-hidden="true">arrow_back</span>
                    <span className="text-sm font-medium text-primary tracking-wide">Volver al Inicio</span>
                </button>
            </header>

            <main className="w-full max-w-[440px] flex flex-col gap-8">
                <div className="flex flex-col items-center md:items-start gap-2">
                    <div className="text-4xl font-black tracking-tighter text-sky-900 mb-2">JAZM.IO</div>
                    <h1 className="font-headline text-2xl font-bold text-on-surface">Recuperar Contraseña</h1>
                    <p className="text-on-surface-variant">Te enviaremos un enlace seguro para restablecer el acceso a tu cuenta.</p>
                </div>

                <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-2xl shadow-sky-900/5 flex flex-col gap-6">
                    {sent ? (
                        <div role="status" className="flex flex-col gap-4">
                            <p className="text-on-surface">Si el correo está registrado, recibirás un enlace de recuperación en unos minutos.</p>
                            <button type="button" onClick={() => navigate('/jazmio_ingreso')} className="bg-primary text-on-primary py-3 rounded-xl font-bold">Volver a iniciar sesión</button>
                        </div>
                    ) : (
                        <form className="flex flex-col gap-5" onSubmit={handleRecovery}>
                            {errorMsg && <div role="alert" className="text-error text-sm font-semibold bg-error-container p-3 rounded-lg text-center">{errorMsg}</div>}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-on-surface-variant ml-1 uppercase tracking-wider" htmlFor="email">Correo Electrónico</label>
                                <div className="relative group">
                                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-xl transition-colors group-focus-within:text-primary" aria-hidden="true">mail</span>
                                    <input value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" className="w-full bg-surface-container-high border-none rounded-xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 transition-all text-on-surface placeholder:text-outline-variant" id="email" placeholder="nombre@ejemplo.com" type="email" required />
                                </div>
                            </div>

                            <button disabled={loading} className="mt-4 disabled:opacity-50 bg-gradient-to-r from-primary to-primary-container text-on-primary py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/20 transition-all flex justify-center items-center gap-3" type="submit">
                                <span>{loading ? 'Enviando...' : 'Enviar Enlace'}</span>
                                {!loading && <span className="material-symbols-outlined" aria-hidden="true">send</span>}
                            </button>
                        </form>
                    )}
                </div>
            </main>

            <div className="fixed top-0 left-0 w-full h-full -z-10 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary-fixed/30 blur-[120px] rounded-full"></div>
            </div>
        </div>
    );
};

export default Page_recuperar_password;
