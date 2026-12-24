# Seguridad de la base de datos (Supabase) — JAZM.IO

Proyecto revisado: **Jazm.io Google Ia Studio** (`xhkphzofegilciavahrs`). Revisión de solo lectura, 2026-12-23.
Confirmar que este es el proyecto que usa la app en producción (el de "CRM PERSONAL" está inactivo).

## 1. Estado actual (resumen)

| Punto | Resultado |
|---|---|
| RLS (seguridad por fila) | Activa en las **37 tablas**. Buena base. |
| Políticas | 80+ políticas; usan funciones de aprobación de acceso, roles y workspaces. |
| Funciones con SECURITY DEFINER | 28. Las revisadas **validan quién llama** (acceso aprobado, rol o pertenencia al workspace). No encontré fugas. |
| Tablas con RLS y **sin políticas** | 8: `agents`, `inventory`, `limites_uso`, `organizations`, `profiles`, `teams`, `templates`, `audit.record_version`. Nadie de la app puede leerlas (está bien, pero hay que decidir si se usan). |
| Protección contra contraseñas filtradas | **Desactivada.** |
| Frontend vs. base | **Desalineado.** La app usa `whatsapp_connections`, que **no existe**, y no llama ninguna función de acceso (`solicitar_acceso`, `decidir_acceso`). |

**Conclusión:** no hay una fuga abierta confirmada. El riesgo principal es que la app y la base no hablan el mismo idioma, y que nuevos usuarios que se registran no tienen forma de obtener acceso.

## 2. Hallazgos en orden de prioridad

### Crítico (para funcionar)
1. **Solicitud y aprobación de acceso sin pantalla.** Un usuario nuevo se registra, pero la app no le ofrece "solicitar acceso" ni un panel para que el administrador lo apruebe. Resultado: cuenta creada y sin datos. Las funciones existen (`solicitar_acceso`, `decidir_acceso`); falta conectarlas en la app.
2. **WhatsApp apunta a una tabla inexistente.** `whatsapp_connections` no está en la base. La base tiene `whatsapp_numeros`, `whatsapp_instances` y `whatsapp_agente_config`. Hay que cambiar el código de la página de WhatsApp para usar esas tablas (o crear la tabla si se decide otro modelo).

### Alto (seguridad)
3. **Protección contra contraseñas filtradas desactivada.** Se activa en el panel de Supabase: *Authentication → Sign In / Providers → Email → Leaked password protection*. Es un clic, sin riesgo.
4. **28 funciones SECURITY DEFINER ejecutables por usuarios con sesión.** Están validadas, pero es buena práctica que solo las llame quien las necesita. Acción recomendada: quitar la ejecución a `anon` (usuarios sin sesión), que no necesitan ninguna de estas funciones.

### Medio (orden)
5. **8 tablas sin políticas.** Si `profiles` y `limites_uso` (13 filas) se usan, hay que escribirles políticas. Si no, conviene eliminarlas después de confirmar. Las demás (`agents`, `inventory`, `organizations`, `teams`, `templates`) parecen restos de un modelo anterior.

## 3. Plan de pasos (en este orden)

**Paso 1 — hoy, sin riesgo (tú):** activar la protección contra contraseñas filtradas (punto 3).

**Paso 2 — con tu aprobación (yo lo aplico):** quitar la ejecución de funciones a `anon`:
```sql
revoke execute on all functions in schema public from anon;
```
Es seguro porque ninguna función de la app se llama sin sesión. Si algo deja de funcionar, se restaura con `grant execute ... to anon`.

**Paso 3 — código de la app (lo hago yo):**
- Página "Solicitar acceso" para usuarios que se registraron sin aprobación (usa `solicitar_acceso`).
- Panel de accesos solo para administradores (usa `decidir_acceso`).
- Página de WhatsApp conectada a `whatsapp_numeros` y `whatsapp_instances`.

**Paso 4 — limpieza (con tu decisión):** confirmar qué tablas son restos antiguos y eliminarlas, o escribir sus políticas.

**Paso 5 — prueba (con dos cuentas):**
1. Cuenta admin aprobada: ve clientes, puede aprobar accesos.
2. Cuenta nueva sin aprobar: ve la pantalla de solicitud, no ve datos.
3. Cuenta de otro workspace: no ve los clientes del primero.

## 4. Preguntas que necesito que respondas
1. ¿Este proyecto (**Jazm.io Google Ia Studio**) es el de producción? ¿Qué hay en `VITE_SUPABASE_URL` de Vercel?
2. ¿Quién debe poder aprobar accesos? (¿solo tú, o también admins de empresa?)
3. ¿Las tablas `profiles`, `limites_uso`, `agents`, `inventory`, `organizations`, `teams`, `templates` tienen datos que quieras conservar?

## 5. Lo que no puedo hacer por ti
- Activar la protección contra contraseñas filtradas (es en el panel de Supabase).
- Cambiar variables en Vercel.
- Borrar tablas o datos: pido confirmación antes.
