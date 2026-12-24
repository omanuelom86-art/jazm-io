import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import DynamicIsland from './DynamicIsland';
import CommandPalette from './CommandPalette';
import { supabase } from '../lib/supabase';
import { findNavItem, connectedPaths } from '../lib/navigation';
import { useUserRole } from '../lib/roles';

const DashboardLayout: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();
    const { role, loading: roleLoading } = useUserRole();

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setIsAuthenticated(!!session);
            setIsLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setIsAuthenticated(!!session);
        });

        return () => subscription.unsubscribe();
    }, []);

    // Cierra el menú móvil al cambiar de pantalla.
    useEffect(() => { setMobileMenuOpen(false); }, [location.pathname]);

    if (isLoading) return <div className="flex justify-center items-center h-screen w-screen bg-surface"><p className="animate-pulse text-primary font-bold">Cargando entorno seguro...</p></div>;
    if (!isAuthenticated) return <Navigate to="/jazmio_ingreso" replace />;
    if (roleLoading) return <div className="flex justify-center items-center h-screen w-screen bg-surface"><p className="animate-pulse text-primary font-bold">Cargando permisos...</p></div>;

    const found = findNavItem(location.pathname);
    if (found && !found.area.roles.includes(role)) return <Navigate to="/1_dashboard_ia" replace />;
    const isDemo = !!found && !connectedPaths.has(found.item.path);

    return (
        <div className="flex h-screen w-screen overflow-hidden bg-surface">
            <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
            {mobileMenuOpen && <button type="button" aria-label="Cerrar menú" onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 z-40 bg-on-surface/40 md:hidden" />}

            <div className="flex-1 flex flex-col relative h-screen overflow-hidden">
                <div className="flex items-center gap-3 px-4 pt-4 md:hidden">
                    <button type="button" onClick={() => setMobileMenuOpen(true)} aria-label="Abrir menú" className="rounded-lg bg-white p-2 shadow-sm">
                        <span className="material-symbols-outlined" aria-hidden="true">menu</span>
                    </button>
                    <span className="font-headline text-lg font-black text-primary">JAZM.IO</span>
                </div>

                <DynamicIsland />
                <CommandPalette />

                <main className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar bg-surface/50 backdrop-blur-sm">
                    <div className="max-w-[1600px] mx-auto p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {found && (
                            <nav aria-label="Ruta de navegación" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                                <Link to="/1_dashboard_ia" className="hover:underline">Inicio</Link>
                                <span aria-hidden="true">›</span>
                                <span>{found.area.title}</span>
                                <span aria-hidden="true">›</span>
                                <span aria-current="page" className="font-semibold text-on-surface">{found.item.name}</span>
                                <span className="ml-auto hidden sm:inline">Atajo: Ctrl + K para buscar</span>
                            </nav>
                        )}
                        {isDemo && (
                            <div role="status" className="mb-6 rounded-xl border border-tertiary/30 bg-tertiary/5 px-4 py-3 text-sm text-on-surface">
                                <strong>Vista de ejemplo.</strong> Los datos de esta pantalla son de demostración y todavía no están conectados a tu cuenta.
                            </div>
                        )}
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
