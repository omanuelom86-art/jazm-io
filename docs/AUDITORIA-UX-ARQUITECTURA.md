# Auditoría de arquitectura de información y experiencia — JAZM.IO

Fecha: 2026-12-23. Base: revisión del código de la rama `revision-seguridad-dic-2026`.
Criterios: heurísticas de Nielsen, ley de Hick (pocas opciones por nivel), ley de Jakob (patrones conocidos), divulgación progresiva, WCAG 2.2 AA, y patrones de CRM/SaaS (panel → lista → detalle).

## 1. Diagnóstico en cifras

| Medida | Valor | Lectura |
|---|---|---|
| Entradas en el menú lateral | 33 pantallas en 11 módulos | Demasiadas. Lo recomendable es 5–7 áreas con pestañas. |
| Pantallas en el código | 53 archivos | 16 no tienen ruta y 9 son duplicados de otras. |
| Pantallas con datos reales (Supabase) | 9 de 53 | El resto muestra cifras de demostración. |
| Módulo "Super Administrador" | Visible para todos | Debe mostrarse solo al rol de plataforma. |
| Estados vacío/error/carga | Casi ausentes | Falta en casi todas las pantallas. |

**Problema de fondo:** la app se ve completa, pero 36 de 53 pantallas son maquetas. Un usuario puede creer que sus datos son reales cuando no lo son. Esto pesa más que cualquier detalle visual.

## 2. Estructura propuesta (menú de 7 áreas)

| Área nueva | Pestañas | Qué sustituye (hoy) |
|---|---|---|
| **Inicio** | Resumen · Embudo · Conversión · Insights IA | Dashboard (1.1, 1.2, 1.3, 1.4, Dashboard IA, Dashboard IA duplicado) |
| **Clientes** (CRM) | Tablero · Lista · Campos y etiquetas · Cuestionarios y machotes · Embudos (constructor) | CRM (2.1–2.4), Embudos (3.1 Kanban, 3.2 Filtros, 3.3 Catálogo) |
| **Agentes IA** | Empleados · Efectividad · Conversaciones · Sentimiento · Reglas · Personalización | Rendimiento IA (4.x), Empleados Virtuales (5.x), Reglas IA (6.3) |
| **Canales** | WhatsApp · Redes sociales · Widget web | Redes y WhatsApp (6.x), Widget (8.x) |
| **Equipo y accesos** | Usuarios · Roles y permisos · Auditoría | Equipos (7.x) |
| **Configuración** | Empresa · Notificaciones · Integraciones y API · Mi cuenta | Configuración (9.x), Configuración general, Preferencias |
| **Ayuda** | Documentación · Soporte | Ayuda (11.x), Ayuda y soporte |

Visible solo para el rol de plataforma: **Plataforma** (instancias de empresas, consumo de IA, ingresos y gastos, soporte técnico directo).

Resultado: de 33 entradas a 7 áreas en el menú, con 2–6 pestañas cada una. Cada área cumple la regla de 7 opciones o menos por nivel (ley de Hick).

## 3. Qué falta (patrones básicos que no existen)

**P0 — bloquean el uso real**
1. Cerrar sesión real y menú de usuario (avatar abajo, con perfil y cerrar sesión). Hoy el cierre está en la barra lateral como enlace.
2. Control de rol en el menú: "Plataforma" y "Equipo" solo para el rol correspondiente. Hoy cualquier usuario ve todo.
3. Estados vacío, carga y error en cada pantalla con datos.
4. Marcar como "Sin conectar" o "Ejemplo" las pantallas sin datos reales, en vez de cifras inventadas.
5. Consentimiento y política de privacidad en el registro (Ley 8968 de Costa Rica): hoy el registro no pide aceptar nada.
6. Recuperación de contraseña completa (ya quedó implementada en esta rama; falta probar el correo real).

**P1 — esperados en cualquier CRM**
7. Búsqueda global (atajo Ctrl/Cmd+K) para ir a clientes, agentes o pantallas.
8. Migas de pan (Inicio › Clientes › Tablero) en las subpantallas.
9. Vista de detalle del cliente en panel lateral, con pestañas: Datos · Actividad · Conversaciones · Documentos. Hoy no existe una ficha por cliente.
10. Deshacer en acciones destructivas (aviso con botón "Deshacer" durante 5 segundos) en lugar de pedir confirmación en cada caso.
11. Cambios sin guardar: aviso antes de salir de un formulario o ventana con cambios.
12. Filtros visibles en tableros y listas, y contadores (cuántos resultados hay).
13. Selección múltiple y acciones en lote en listas (cambiar etapa, asignar, eliminar).
14. Exportar a CSV en listas y reportes.
15. Selector de rango de fechas global en los dashboards.
16. Navegación móvil: el menú lateral fijo de 288 px no cabe en celular. Hace falta menú deslizable o barra inferior.
17. Centro de notificaciones (campanita) con los avisos que hoy van a la isla dinámica.
18. Historial de actividad por registro (quién cambió qué y cuándo).

**P2 — mejoras de productividad**
19. Atajos de teclado (N = nuevo, / = buscar, Esc = cerrar).
20. Plantillas de respuesta de WhatsApp con variables ({nombre}, {monto}).
21. Vista de onboarding: primera vez, una lista de 3 pasos (conectar WhatsApp, crear embudo, invitar equipo).
22. Ayuda contextual: un enlace "¿Qué es esto?" en campos complejos (reglas de IA, roles).

## 4. Qué simplificar

| Elemento | Problema | Cambio recomendado |
|---|---|---|
| Menú lateral con 11 módulos y 33 entradas | Cansa y oculta lo importante | Pasar a 7 áreas con pestañas (sección 2) |
| Isla dinámica | Muestra el nombre del proveedor de IA (JAZM.IO, OpenAI, etc.) y mensajes de "pausa para café" | Quitarla para el usuario final. Dejarla solo como aviso de error y de conexión |
| Pantalla de ingreso | Botones de Google y Apple que no funcionan; "Soporte 24/7 disponible" sin soporte real | Quitar los botones falsos; quitar el aviso de soporte hasta tenerlo |
| Dashboards | Varias pantallas con las mismas métricas (embudo aparece en 3 sitios) | Un solo dashboard con 4 cifras clave y un gráfico de embudo |
| Crear trato (kanban) | Tres ventanas seguidas | Un solo formulario con todos los campos |
| Duplicados | Dashboard IA (2 versiones), CRM (2 versiones), Kanban (2), Empleados (2), Equipos (2), Ayuda (3) | Quedarse con una versión de cada una y borrar las demás |

## 5. Qué mover

| Elemento | Dónde está hoy | Dónde debe ir |
|---|---|---|
| Cerrar sesión | Barra lateral, abajo | Menú de usuario (avatar) |
| Super Administrador | Menú principal, visible para todos | Área "Plataforma", solo rol de plataforma |
| Filtros avanzados | Pantalla propia (3.2) | Barra de filtros dentro del tablero y de la lista |
| Catálogo e inventarios | Módulo "Embudos creados" | Módulo propio, o fuera del CRM si el negocio no vende productos (decisión tuya) |
| Constructor de embudos | Pantalla CRM aparte | Pestaña "Embudos" dentro de Clientes |
| Campos y etiquetas | Pantalla CRM aparte | Configuración de Clientes (pestaña) |
| Personalización de IA y reglas | Dos áreas distintas | Pestañas del agente dentro de Agentes IA |
| Widget | Dos pantallas (8.1 y 8.2) | Una pantalla de Canales con pestañas Configuración y Apariencia |
| Mi cuenta / preferencias | Configuración general y preferencias | Menú de usuario |

## 6. Qué convertir en pestañas

Regla aplicada: pantallas que muestran el mismo objeto desde ángulos distintos van en pestañas, no en entradas separadas del menú.

- **Inicio:** Resumen · Embudo · Conversión · Insights IA
- **Clientes:** Tablero · Lista · Embudos · Campos · Cuestionarios
- **Agentes IA:** Empleados · Efectividad · Conversaciones · Sentimiento · Reglas · Personalización · KPIs
- **Canales:** WhatsApp · Redes · Widget (Configuración / Apariencia)
- **Equipo:** Usuarios · Roles · Auditoría
- **Configuración:** Empresa · Notificaciones · Integraciones · Mi cuenta
- **Ayuda:** Documentación · Soporte

Límite recomendado: 7 pestañas por área. Si una área pasa de 7, dividirla.

## 6b. Qué aumentar (lo que hace falta además de lo que hay)

- Ficha de cliente con historial (ya en P1, punto 9).
- Totales y contadores por columna del tablero.
- Estado de conexión visible en Canales (conectado, desconectado, error), con última sincronización.
- Límites de uso de IA visibles en Agentes IA (cuánto se ha consumido del plan).
- Paginación o scroll con encabezado fijo en tablas largas.

## 7. Hoja de ruta sugerida

1. **Semana 1 (P0):** menú de 7 áreas, rol en el menú, estados vacío/error, marcar pantallas de demostración, aviso de privacidad en el registro.
2. **Semana 2:** ficha de cliente con pestañas, búsqueda global, migas, navegación móvil.
3. **Semana 3:** deshacer, filtros en tablero, acciones en lote, exportar CSV, historial de actividad.
4. **Después:** atajos de teclado, plantillas de WhatsApp, onboarding, ayuda contextual.

## 8. Decisiones que necesito de ti

1. ¿El negocio vende productos o solo servicios? (define si "Catálogo e inventarios" se queda en el CRM o sale).
2. ¿Quién usa la app además de ti? (define cuántos roles y si el menú cambia por rol desde ya).
3. ¿Quieres borrar las 16 pantallas duplicadas o conservarlas en el repositorio? (recomendado: borrarlas; quedan en el historial de git).
4. ¿Mantener la isla dinámica para el usuario, o quitarla y usar solo avisos?
5. ¿El menú debe mostrar "Plataforma" a alguien más aparte de ti?
