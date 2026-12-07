-- ============================================================
-- AMIGO SECRETO RIPLEY: 24 Participantes + Módulo de Sorteo
-- Ejecuta este script completo en Supabase -> SQL Editor -> Run
-- ============================================================

-- 1. Cargar los 24 participantes (sin duplicar si ya existen)
insert into participantes (nombre)
select v.nombre
from (
  values
    ('Nikki'),
    ('Cris 2do piso'),
    ('Fran'),
    ('Tania'),
    ('Isabel'),
    ('Pia'),
    ('Barbara'),
    ('Kari'),
    ('Javier'),
    ('Thomas'),
    ('Tomi'),
    ('Rocio'),
    ('Angelica'),
    ('Antonella'),
    ('Veronica'),
    ('Karla'),
    ('Conono'),
    ('Maria Paz'),
    ('Javi'),
    ('Brayan'),
    ('Lucho'),
    ('Cris 3er piso'),
    ('Camila'),
    ('Mati')
) as v(nombre)
where not exists (
  select 1 from participantes p
  where lower(trim(p.nombre)) = lower(trim(v.nombre))
);

-- 2. Configuración del PIN de organizadora (puedes cambiar '2026' por el PIN que quieras)
create table if not exists sorteo_config (
  id int primary key default 1 check (id = 1),
  pin_organizador text not null default '2026'
);

insert into sorteo_config (id, pin_organizador)
values (1, '2026')
on conflict (id) do nothing;

alter table sorteo_config enable row level security;
-- Sin políticas públicas: nadie puede leer el PIN desde el navegador

-- 3. Tabla del sorteo (100% privada: nadie puede leerla directamente)
create table if not exists sorteo (
  id uuid default gen_random_uuid() primary key,
  participante_id uuid references participantes(id) on delete cascade unique not null,
  asignado_id uuid references participantes(id) on delete cascade not null,
  revelado boolean default false not null,
  revelado_at timestamp with time zone,
  token_secreto text default gen_random_uuid()::text unique not null,
  created_at timestamp with time zone default now()
);

alter table sorteo enable row level security;
-- Sin políticas públicas en "sorteo": solo se accede mediante las funciones seguras abajo

-- 4. Función: Estado general del sorteo (NUNCA devuelve a quién le tocó a nadie)
create or replace function estado_sorteo()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total int;
  v_revelados int;
  v_lista jsonb;
begin
  select count(*), count(*) filter (where revelado)
  into v_total, v_revelados
  from sorteo;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'participante_id', s.participante_id,
        'nombre', p.nombre,
        'revelado', s.revelado
      )
      order by p.nombre asc
    ),
    '[]'::jsonb
  )
  into v_lista
  from sorteo s
  join participantes p on p.id = s.participante_id;

  return jsonb_build_object(
    'activo', v_total > 0,
    'total', v_total,
    'revelados', v_revelados,
    'participantes', v_lista
  );
end;
$$;

-- 5. Función: Crear o volver a realizar el sorteo (solo organizadora con PIN)
create or replace function crear_sorteo(pin_input text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
  v_ids uuid[];
  v_n int;
  v_i int;
  v_next int;
begin
  select pin_organizador into v_pin from sorteo_config where id = 1;
  if v_pin is null or trim(pin_input) <> v_pin then
    raise exception 'PIN de organizadora incorrecto';
  end if;

  -- Ordenar todos los participantes al azar
  select array_agg(id order by random()) into v_ids from participantes;
  v_n := coalesce(array_length(v_ids, 1), 0);

  if v_n < 3 then
    raise exception 'Se necesitan al menos 3 participantes para sortear';
  end if;

  -- Limpiar sorteo anterior
  delete from sorteo;

  -- Ciclo aleatorio: garantiza 0 repetidos, 0 auto-asignaciones y 0 pares mutuos
  for v_i in 1..v_n loop
    v_next := case when v_i = v_n then 1 else v_i + 1 end;
    insert into sorteo (participante_id, asignado_id)
    values (v_ids[v_i], v_ids[v_next]);
  end loop;

  return jsonb_build_object('ok', true, 'total', v_n);
end;
$$;

-- 6. Función: Reclamar / abrir el sobre de una persona (solo una vez)
create or replace function reclamar_amigo_secreto(p_participante_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row sorteo%rowtype;
  v_mi_nombre text;
  v_asignado_nombre text;
  v_asignado_notas text;
begin
  select * into v_row
  from sorteo
  where participante_id = p_participante_id
  for update;

  if not found then
    raise exception 'Este participante no está en el sorteo actual';
  end if;

  if v_row.revelado then
    raise exception 'Este sobre ya fue abierto anteriormente';
  end if;

  update sorteo
  set revelado = true,
      revelado_at = now()
  where id = v_row.id;

  select nombre into v_mi_nombre from participantes where id = v_row.participante_id;
  select nombre, notas into v_asignado_nombre, v_asignado_notas
  from participantes where id = v_row.asignado_id;

  return jsonb_build_object(
    'token', v_row.token_secreto,
    'participante_id', v_row.participante_id,
    'participante_nombre', v_mi_nombre,
    'asignado_id', v_row.asignado_id,
    'asignado_nombre', v_asignado_nombre,
    'asignado_notas', coalesce(v_asignado_notas, '')
  );
end;
$$;

-- 7. Función: Volver a consultar tu propio resultado desde tu dispositivo usando tu token
create or replace function consultar_mi_sorteo(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row sorteo%rowtype;
  v_mi_nombre text;
  v_asignado_nombre text;
  v_asignado_notas text;
begin
  select * into v_row
  from sorteo
  where token_secreto = p_token;

  if not found then
    return null;
  end if;

  select nombre into v_mi_nombre from participantes where id = v_row.participante_id;
  select nombre, notas into v_asignado_nombre, v_asignado_notas
  from participantes where id = v_row.asignado_id;

  return jsonb_build_object(
    'token', v_row.token_secreto,
    'participante_id', v_row.participante_id,
    'participante_nombre', v_mi_nombre,
    'asignado_id', v_row.asignado_id,
    'asignado_nombre', v_asignado_nombre,
    'asignado_notas', coalesce(v_asignado_notas, ''),
    'revelado', v_row.revelado
  );
end;
$$;

-- 8. Función: Desbloquear a un participante puntual si tocó mal (solo organizadora)
create or replace function desbloquear_participante(pin_input text, p_participante_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
begin
  select pin_organizador into v_pin from sorteo_config where id = 1;
  if v_pin is null or trim(pin_input) <> v_pin then
    raise exception 'PIN de organizadora incorrecto';
  end if;

  update sorteo
  set revelado = false,
      revelado_at = null,
      token_secreto = gen_random_uuid()::text
  where participante_id = p_participante_id;

  return jsonb_build_object('ok', true);
end;
$$;

-- 9. Función: Reiniciar / borrar el sorteo completo (solo organizadora)
create or replace function reiniciar_sorteo(pin_input text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pin text;
begin
  select pin_organizador into v_pin from sorteo_config where id = 1;
  if v_pin is null or trim(pin_input) <> v_pin then
    raise exception 'PIN de organizadora incorrecto';
  end if;

  delete from sorteo;
  return jsonb_build_object('ok', true);
end;
$$;

-- 10. Permisos de ejecución para el cliente público (anon)
grant execute on function estado_sorteo() to anon, authenticated;
grant execute on function crear_sorteo(text) to anon, authenticated;
grant execute on function reclamar_amigo_secreto(uuid) to anon, authenticated;
grant execute on function consultar_mi_sorteo(text) to anon, authenticated;
grant execute on function desbloquear_participante(text, uuid) to anon, authenticated;
grant execute on function reiniciar_sorteo(text) to anon, authenticated;
