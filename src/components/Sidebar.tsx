import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { areasFor } from '../lib/navigation';
import { useUserRole } from '../lib/roles';
import { ChevronLeft, ChevronRight, LayoutDashboard, Database, BrainCircuit, MessageSquare, ShieldCheck, Settings, HelpCircle, Building2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const areaIcons: Record<string, React.ComponentType<{ size?: number | string }>> = {
    inicio: LayoutDashboard,
    clientes: Database,
    agentes: BrainCircuit,
    canales: MessageSquare,
    equipo: ShieldCheck,
    configuracion: Settings,
    ayuda: HelpCircle,
    plataforma: Building2,
};

interface SidebarProps {
    mobileOpen: boolean;
    onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onClose }) => {
    const [collapsed, setCollapsed] = useState(false);
    const [expandedArea, setExpandedArea] = useState<string | null>('inicio');
    const navigate = useNavigate();
    const { role } = useUserRole();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/jazmio_ingreso', { replace: true });
    };

    const visibleAreas = areasFor(role);

    return (
        <aside
            aria-label="Menú principal"
            className={cn(
                "h-screen bg-white border-r border-outline/10 flex-col transition-all duration-300",
                collapsed ? "md:w-20" : "md:w-72",
                mobileOpen ? "fixed inset-y-0 left-0 z-50 flex w-72" : "hidden md:flex",
            )}
        >
            <div className="p-6 flex items-center justify-between">
                {!collapsed && <span className="font-headline text-2xl font-black text-primary tracking-tighter">JAZM.IO</span>}
                <button
                    type="button"
                    onClick={() => (mobileOpen ? onClose() : setCollapsed(!collapsed))}
                    aria-label={mobileOpen ? 'Cerrar menú' : collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
                    aria-expanded={!collapsed}
                    className="p-2 rounded-lg hover:bg-surface transition-colors text-outline"
                >
                    {mobileOpen ? <ChevronLeft size={20} /> : collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-2 custom-scrollbar">
                {visibleAreas.map((area) => {
                    const Icon = areaIcons[area.id] ?? LayoutDashboard;
                    const open = expandedArea === area.id;
                    return (
                        <div key={area.id} className="space-y-1">
                            <button
                                type="button"
                                aria-expanded={open}
                                aria-controls={`area-${area.id}`}
                                onClick={() => !collapsed && setExpandedArea(open ? null : area.id)}
                                className={cn(
                                    "w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all",
                                    open ? "bg-primary/5 text-primary" : "text-outline hover:bg-surface",
                                    collapsed && "justify-center px-0"
                                )}
                            >
                                <Icon size={22} />
                                {!collapsed && (
                                    <>
                                        <span className="flex-1 text-left font-medium text-sm">{area.title}</span>
                                        <ChevronRight size={16} className={cn("transition-transform", open && "rotate-90")} aria-hidden="true" />
                                    </>
                                )}
                            </button>

                            {!collapsed && open && (
                                <div id={`area-${area.id}`} className="ml-9 space-y-1">
                                    {area.items.map((item) => (
                                        <NavLink
                                            key={item.path}
                                            to={`/${item.path}`}
                                            onClick={onClose}
                                            className={({ isActive }) => cn(
                                                "block px-3 py-1.5 rounded-lg text-xs transition-colors",
                                                isActive ? "bg-primary text-white font-semibold" : "text-outline hover:bg-surface"
                                            )}
                                        >
                                            {item.name}
                                        </NavLink>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-outline/10">
                <button
                    type="button"
                    onClick={handleLogout}
                    className={cn(
                        "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-outline hover:bg-error/5 hover:text-error transition-all",
                        collapsed && "justify-center"
                    )}
                >
                    <span className="material-symbols-outlined" aria-hidden="true">logout</span>
                    {!collapsed && <span className="text-sm font-medium">Cerrar Sesión</span>}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
