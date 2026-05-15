-- ConstructIQ AgentOps Supabase schema
-- Run in the Supabase SQL editor after creating the project.

create extension if not exists "uuid-ossp";
create extension if not exists vector;

create type public.ai_workflow as enum (
  'site-report',
  'material-request',
  'qaqc-issue',
  'equipment-allocation',
  'client-update',
  'rag-search',
  'realtime-chat'
);

create type public.approval_status as enum (
  'pending',
  'approved',
  'edited',
  'rejected',
  'sent'
);

create table public.tenants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  full_name text not null,
  role text not null default 'member',
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  client_name text not null,
  status text not null default 'active',
  progress_percent numeric not null default 0 check (progress_percent >= 0 and progress_percent <= 100),
  created_at timestamptz not null default now()
);

create table public.site_reports (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  report_date date not null,
  raw_input text not null,
  ai_output jsonb not null,
  approved_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.material_requests (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  request_text text not null,
  parsed_output jsonb not null,
  status text not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.qaqc_issues (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  category text not null,
  severity text not null,
  location text not null,
  corrective_action text not null,
  status text not null default 'open',
  ai_output jsonb not null,
  created_at timestamptz not null default now()
);

create table public.equipment (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  category text not null,
  status text not null default 'available',
  location text not null,
  utilization_percent numeric not null default 0 check (utilization_percent >= 0 and utilization_percent <= 100),
  hourly_rate numeric not null default 0,
  next_maintenance_date date not null
);

create table public.equipment_rental_requests (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  requested_by uuid references auth.users(id),
  request_text text not null,
  ai_recommendation jsonb not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.project_documents (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  document_type text not null,
  storage_path text not null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.document_chunks (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  document_id uuid not null references public.project_documents(id) on delete cascade,
  document_title text not null,
  section text not null,
  content text not null,
  embedding vector(1536),
  created_at timestamptz not null default now()
);

create table public.ai_actions (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  workflow public.ai_workflow not null,
  title text not null,
  payload jsonb not null,
  status public.approval_status not null default 'pending',
  requested_by text not null,
  assigned_to text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_log (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  actor_id uuid references auth.users(id),
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  before_state jsonb,
  after_state jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.current_tenant_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select tenant_id from public.profiles where id = auth.uid()
$$;

create or replace function public.match_document_chunks(
  query_embedding vector(1536),
  match_count int,
  filter_project_id uuid default null
)
returns table (
  id uuid,
  document_title text,
  section text,
  content text,
  similarity float
)
language sql
stable
as $$
  select
    document_chunks.id,
    document_chunks.document_title,
    document_chunks.section,
    document_chunks.content,
    1 - (document_chunks.embedding <=> query_embedding) as similarity
  from public.document_chunks
  where document_chunks.tenant_id = public.current_tenant_id()
    and (filter_project_id is null or document_chunks.project_id = filter_project_id)
  order by document_chunks.embedding <=> query_embedding
  limit match_count;
$$;

alter table public.tenants enable row level security;
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.site_reports enable row level security;
alter table public.material_requests enable row level security;
alter table public.qaqc_issues enable row level security;
alter table public.equipment enable row level security;
alter table public.equipment_rental_requests enable row level security;
alter table public.project_documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.ai_actions enable row level security;
alter table public.audit_log enable row level security;

create policy "profiles own tenant" on public.profiles
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "tenant members read tenant" on public.tenants
  for select using (id = public.current_tenant_id());

create policy "projects tenant isolation" on public.projects
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "site reports tenant isolation" on public.site_reports
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "material requests tenant isolation" on public.material_requests
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "qaqc issues tenant isolation" on public.qaqc_issues
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "equipment tenant isolation" on public.equipment
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "equipment requests tenant isolation" on public.equipment_rental_requests
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "documents tenant isolation" on public.project_documents
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "document chunks tenant isolation" on public.document_chunks
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "ai actions tenant isolation" on public.ai_actions
  for all using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

create policy "audit log tenant read" on public.audit_log
  for select using (tenant_id = public.current_tenant_id());

create policy "audit log tenant insert" on public.audit_log
  for insert with check (tenant_id = public.current_tenant_id());

create index document_chunks_embedding_idx
  on public.document_chunks using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

create index ai_actions_status_idx on public.ai_actions (tenant_id, status, created_at desc);
create index site_reports_project_date_idx on public.site_reports (tenant_id, project_id, report_date desc);

alter publication supabase_realtime add table public.ai_actions;
alter publication supabase_realtime add table public.qaqc_issues;
alter publication supabase_realtime add table public.material_requests;

insert into storage.buckets (id, name, public)
values ('project-documents', 'project-documents', false)
on conflict (id) do nothing;

create policy "tenant document storage read" on storage.objects
  for select using (
    bucket_id = 'project-documents'
    and split_part(name, '/', 1)::uuid = public.current_tenant_id()
  );

create policy "tenant document storage write" on storage.objects
  for insert with check (
    bucket_id = 'project-documents'
    and split_part(name, '/', 1)::uuid = public.current_tenant_id()
  );
