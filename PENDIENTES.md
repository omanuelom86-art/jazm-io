# Pendientes del CRM (estado al 22 dic 2026)

Rama integrada: feature/crm-pensiones-integrado (une bandeja, enmascarado, alias, cadencia y modal). Sin aplicar a Supabase ni desplegar.

Menú: solo aparecen 9 pantallas (dashboard, fichas, kanban, conversaciones, WhatsApp, usuarios, permisos, preferencias y notificaciones). Las demás tienen su ruta intacta y se reactivan en RUTAS_VISIBLES (src/components/Sidebar.tsx).

## Hecho (en ramas, sin aplicar a producción)
- Webhook de WhatsApp que guarda mensajes entrantes (rama feature/webhook-whatsapp-persistencia).
- Enmascarado de cédula, teléfono, correo y nombre antes de cualquier salida externa (rama feature/enmascarado-datos).
- Alias interno CLI-XXXXXXXX por contacto (migración en rama feature/contacto-oportunidad-resultado-llamada).
- Cadencia de seguimiento y reglas de resultado de llamada, con pruebas (src/lib/cadencia.ts).

## Pendiente
- Aplicar migraciones a Supabase: primero en un proyecto de prueba, luego en producción, con aprobación explícita.
- Guardar mensajes salientes y vista de historial por contacto (bandeja).
- Envío de mensajes desde la bandeja: requiere confirmación explícita antes de enviar a un cliente real.
- Plantillas aprobadas para mensajes fuera de la ventana de 24 horas.
- Conectar el embudo al contacto y al último resultado de llamada.
- Modal de registro de resultado de llamada: hecho (src/components/RegistrarResultadoLlamada.tsx). Falta conectarlo al embudo y probarlo con cuenta de prueba.
- Vista de cadencia en el embudo.
- Limpieza de pantallas: quitar del menú lo que no aplica a pensiones y lo que no tiene datos reales.
- Revisión visual y funcional en navegador, con las skills de diseño y frontend-checklist-rules.
- Carga masiva de bases: solo cuando Oscar la ordene, en el respaldo gratuito del equipo y no en Supabase.
- Proveedor de IA: decisión pendiente; por ahora sin pago.

## Aplicado a la base en vivo (proyecto xhkphzofegilciavahrs), 22 dic 2026
- Migración `alias_interno_y_resultados_llamada`: columna `alias` en `pensiones_prospectos` (CLI-XXXXXXXX, único; 2.499 registros con alias distinto) y tabla `call_results` con RLS y dos políticas (solo usuarios aprobados).
- Bandeja de WhatsApp reescrita para leer `mensajes_whatsapp` y `whatsapp_conversaciones`. Ya no hay asignación de responsable (la tabla en vivo no tiene esa columna).
- Modal de resultado guarda en `call_results.prospecto_id`.

## Pendiente tras aplicar
- El embudo (kanban) no puede vincular tarjetas con prospectos: `leads` en vivo no tiene `contact_id`. El botón queda deshabilitado hasta definir ese vínculo.
- `wa_messages` y su migración (en la rama de webhook) no existen en vivo: el webhook de la rama debe alinearse con `mensajes_whatsapp` antes de desplegarse.
- Seguridad (detectada, sin cambios): 28 funciones SECURITY DEFINER ejecutables por usuarios autenticados; 8 tablas con RLS sin políticas; protección de contraseñas filtradas desactivada.
- Datos personales: `pensiones_prospectos` tiene cédula, teléfono y correo en claro. El enmascarado debe aplicarse antes de cualquier salida hacia la IA.

## Estado al 22 dic 2026 (noche)
Hecho en la base viva (proyecto xhkphzofegilciavahrs):
- `pensiones_prospectos.alias` (CLI-XXXXXXXX, único) y tabla `call_results` con RLS.
- `leads.prospecto_id` (nullable, FK a pensiones_prospectos).
- `leads`: columnas column_id, title, subtitle, amount, tag_text, tag_class, energy, energy_color.
- Restricción `leads_ganada_requiere_contacto`: column_id = 'ganada' exige prospecto_id.
- 8 leads existentes: column_id 'prospeccion', título desde name, monto €0 (pendiente corregir moneda).

Hecho en código (rama feature/crm-pensiones-integrado):
- Bandeja lee mensajes_whatsapp y whatsapp_conversaciones.
- Embudo: contacto opcional al crear, botón Ligar contacto, columna Ganada.
- Webhook guarda en mensajes_whatsapp y actualiza whatsapp_conversaciones (no leídos se suma; con lotes simultáneos del mismo número puede contar de menos).

Pendiente de Oscar:
- Activar "Prevent use of leaked passwords" es de plan Pro: no aplica con costo cero. Alternativa hecha en el registro (HaveIBeenPwned por prefijo).
- Monto de los 8 leads importados: lo carga Oscar a mano.
- Flujo de cambio de contraseña: no existe; la recuperación solo muestra un aviso.

Revisado y sin cambios (advertencias de diseño, no fallas):
- Funciones SECURITY DEFINER: validan rol o correo internamente; ninguna es ejecutable por anon.
- Tablas con RLS sin políticas: bloqueo total para API, no exposición.

Pendiente de prueba real:
- Embudo y bandeja con sesión (no probado en navegador). Webhook: probado con mensaje real de otro número.
- Validación de contraseña filtrada en registro: probada con datos simulados, no contra la API real.
