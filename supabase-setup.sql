-- Ejecutar en Supabase -> SQL Editor
create table if not exists public.consultas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nombre text not null,
  email text not null,
  telefono text,
  tipo_cliente text not null,
  servicio text not null,
  mensaje text not null,
  estado text not null default 'pendiente'
);

alter table public.consultas enable row level security;
-- Sin políticas públicas: solo la función de servidor con SERVICE_ROLE_KEY inserta registros.
