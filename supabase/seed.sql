insert into public.tenants (id, name)
values ('00000000-0000-0000-0000-000000000001', 'ConstructIQ Demo')
on conflict do nothing;

insert into public.projects (
  id,
  tenant_id,
  name,
  client_name,
  progress_percent
)
values
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'Downtown Tower Fit-Out',
    'Northstar Developments',
    68
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    'Rivergate Mall MEP Upgrade',
    'Apex Retail Group',
    41
  )
on conflict do nothing;
