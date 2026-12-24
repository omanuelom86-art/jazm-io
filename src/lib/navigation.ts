// Estructura de navegación de JAZM.IO: 7 áreas, cada una con sus pantallas (pestañas).
// Cada área dice qué roles la ven (ver src/lib/roles.ts).

import type { Role } from './roles';

export interface NavItem { name: string; path: string; }
export interface NavArea { id: string; title: string; roles: Role[]; items: NavItem[]; }

const ALL: Role[] = ['plataforma', 'admin', 'agente'];
const ADMIN: Role[] = ['plataforma', 'admin'];
const PLATFORM: Role[] = ['plataforma'];

export const navAreas: NavArea[] = [
    { id: 'inicio', title: 'Inicio', roles: ALL, items: [
        { name: 'Resumen de Metas', path: '11_resumen_de_metas' },
        { name: 'Insights Predictivos IA', path: '14_insights_predictivos_ia' },
        { name: 'Análisis de Embudo', path: '12_an_lisis_de_embudo' },
        { name: 'Estadísticas de Conversión', path: '13_estad_sticas_de_conversi_n' },
        { name: 'Dashboard IA', path: '1_dashboard_ia' },
    ]},
    { id: 'clientes', title: 'Clientes', roles: ALL, items: [
        { name: 'Tablero Kanban', path: '31_vista_kanban_multi_estado' },
        { name: 'Constructor de Embudos', path: '21_constructor_de_embudos_y_etapas' },
        { name: 'Fichas y Expedientes', path: '22_gesti_n_de_fichas_y_expedientes' },
        { name: 'Campos y Etiquetas', path: '23_campos_y_etiquetas' },
        { name: 'Cuestionarios y Machotes', path: '24_cuestionarios_y_machotes' },
        { name: 'Filtros y Segmentación', path: '32_filtros_avanzados_y_segmentaci_n' },
        { name: 'Catálogo e Inventarios', path: '33_cat_logo_de_productos_e_inventarios' },
    ]},
    { id: 'agentes', title: 'Agentes IA', roles: ADMIN, items: [
        { name: 'Empleados Virtuales', path: '51_selecci_n_de_perfil_de_empleado' },
        { name: 'Personalización IA', path: '52_personalizaci_n_de_caracter_sticas' },
        { name: 'KPIs por Empleado', path: '53_medici_n_de_kpi_por_empleado_ia' },
        { name: 'Efectividad de Agentes', path: '41_estad_sticas_de_efectividad' },
        { name: 'Registro de Conversaciones', path: '42_registro_de_conversaciones' },
        { name: 'Análisis de Sentimiento', path: '43_an_lisis_de_sentimiento' },
        { name: 'Reglas de IA en Chats', path: '63_reglas_de_ia_para_chats' },
    ]},
    { id: 'canales', title: 'Canales', roles: ADMIN, items: [
        { name: 'Integración WhatsApp', path: '61_integraci_n_de_whatsapp_web' },
        { name: 'Panel de Redes Sociales', path: '62_panel_de_redes_sociales' },
        { name: 'Configuración del Widget', path: '81_configuraci_n_de_widget' },
        { name: 'Apariencia del Widget', path: '82_personalizaci_n_visual' },
    ]},
    { id: 'equipo', title: 'Equipo y Accesos', roles: ADMIN, items: [
        { name: 'Gestión de Usuarios', path: '71_administraci_n_de_usuarios_humanos' },
        { name: 'Permisos por Rol', path: '72_definici_n_de_permisos_por_rol' },
        { name: 'Auditoría de Actividad', path: '73_auditor_a_de_actividad' },
    ]},
    { id: 'configuracion', title: 'Configuración', roles: ADMIN, items: [
        { name: 'Monedas y Conversión', path: '34_gesti_n_de_monedas_y_conversi_n' },
        { name: 'Preferencias de Empresa', path: '91_preferencias_de_empresa' },
        { name: 'Notificaciones y Alertas', path: '92_notificaciones_y_alertas' },
        { name: 'Integraciones, API y Webhooks', path: '93_integraciones_api_y_webhooks' },
    ]},
    { id: 'ayuda', title: 'Ayuda', roles: ALL, items: [
        { name: 'Documentación', path: '111_documentaci_n_y_tutoriales' },
        { name: 'Soporte Técnico', path: '112_soporte_t_cnico_directo' },
    ]},
    { id: 'plataforma', title: 'Plataforma', roles: PLATFORM, items: [
        { name: 'Instancias y Empresas', path: '101_gesti_n_de_instancias_y_empresas' },
        { name: 'Consumo de IA', path: '102_monitoreo_de_consumo_de_ia' },
        { name: 'Ingresos y Gastos', path: '103_reportes_de_ingresos_y_gastos' },
    ]},
];

/** Pantallas con datos reales conectados a Supabase. El resto muestra datos de demostración. */
export const connectedPaths = new Set(['1_dashboard_ia', '31_vista_kanban_multi_estado', '51_selecci_n_de_perfil_de_empleado']);

export function areasFor(role: Role): NavArea[] {
    return navAreas.filter(a => a.roles.includes(role));
}

export function findNavItem(pathname: string): { area: NavArea; item: NavItem } | null {
    const clean = pathname.replace(/^\//, '');
    for (const area of navAreas) {
        const item = area.items.find(i => i.path === clean);
        if (item) return { area, item };
    }
    return null;
}
