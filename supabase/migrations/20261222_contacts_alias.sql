-- Alias interno por contacto: código que usa la app para ligar al cliente
-- sin depender de su nombre. Se usa en lugar del nombre real en cualquier salida externa.
-- Repetible: las columnas, índices y políticas se crean solo si no existen.

alter table public.contacts
  add column if not exists alias text;

-- Rellena los contactos que ya existían.
update public.contacts
   set alias = 'CLI-' || upper(substr(md5(gen_random_uuid()::text), 1, 8))
 where alias is null;

-- Los contactos nuevos reciben un alias automáticamente.
alter table public.contacts
  alter column alias set default ('CLI-' || upper(substr(md5(gen_random_uuid()::text), 1, 8)));

alter table public.contacts
  alter column alias set not null;

-- El alias es único por usuario.
create unique index if not exists contacts_user_alias_key
  on public.contacts (user_id, alias);

-- El alias tiene formato fijo: prefijo CLI- y 8 caracteres hexadecimales en mayúscula.
alter table public.contacts
  drop constraint if exists contacts_alias_format;
alter table public.contacts
  add constraint contacts_alias_format check (alias ~ '^CLI-[0-9A-F]{8}$');
