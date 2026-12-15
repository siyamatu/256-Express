-- 256 EXPRESS core schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;
create type app_role as enum ('client','agent','admin');
create type req_status as enum ('submitted','awaiting_approval','approved','rejected','agent_assigned','collection_scheduled','collected','payment_confirmed','processing','dispatched','in_transit','arrived','awaiting_local_delivery','out_for_delivery','delivered');

create table admins(email text primary key, created_at timestamptz default now());
insert into admins values ('rzgedtech@gmail.com') on conflict do nothing;

create table profiles(id uuid primary key references auth.users on delete cascade,
 role app_role not null default 'client', full_name text not null, email text not null,
 phone text, collection_address text, delivery_address text, suspended boolean default false, created_at timestamptz default now());
create table agents(id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id), name text not null, phone text, email text,
 channels jsonb default '{}', active boolean default true, created_at timestamptz default now());
create table collection_requests(id uuid primary key default gen_random_uuid(), reference text unique not null default 'CR-'||upper(substr(gen_random_uuid()::text,1,8)),
 tracking_number text unique not null default '256-'||upper(substr(gen_random_uuid()::text,1,8)),
 client_id uuid not null references profiles(id), agent_id uuid references agents(id), status req_status not null default 'awaiting_approval',
 collection_address text not null, destination_country text not null check (destination_country in ('Nigeria','Niger')),
 recipient_name text not null, recipient_phone text not null, recipient_address text not null,
 packages int not null check (packages>0), weight_kg numeric check (weight_kg>0), instructions text, admin_comment text,
 collection_date date, created_at timestamptz default now());
create table items(id uuid primary key default gen_random_uuid(), request_id uuid not null references collection_requests on delete cascade, description text not null, photo_path text);
create table deliveries(id uuid primary key default gen_random_uuid(), request_id uuid unique not null references collection_requests, delivered_at timestamptz);
create table tracking_events(id uuid primary key default gen_random_uuid(), request_id uuid not null references collection_requests on delete cascade,
 status req_status not null, comment text, created_by uuid references profiles(id), created_at timestamptz default now());
create table payments(id uuid primary key default gen_random_uuid(), request_id uuid not null references collection_requests, amount numeric not null check (amount>0),
 method text not null default 'CASH' check (method='CASH'), received_by uuid not null references profiles(id), idempotency_key text unique not null, received_at timestamptz not null default now());
create table invoices(id uuid primary key default gen_random_uuid(), serial bigint generated always as identity unique, payment_id uuid unique not null references payments,
 verify_token text unique not null default encode(gen_random_bytes(16),'hex'), created_at timestamptz default now());
create table address_change_requests(id uuid primary key default gen_random_uuid(), request_id uuid not null references collection_requests, client_id uuid not null references profiles,
 original_address text not null, proposed_address text not null, status text not null default 'pending' check (status in ('pending','quoted','approved','rejected','client_confirmed','declined')),
 extra_charge numeric check (extra_charge>=0), admin_note text, created_at timestamptz default now());
create table messages(id uuid primary key default gen_random_uuid(), request_id uuid references collection_requests, sender_id uuid not null references profiles, recipient_id uuid references profiles, body text not null check (length(body)<=2000), created_at timestamptz default now());
create table notifications(id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles, title text not null, body text, read boolean default false, created_at timestamptz default now());
create table audit_logs(id bigint generated always as identity primary key, actor uuid, action text not null, entity text, entity_id text, meta jsonb, created_at timestamptz default now());
create table app_settings(key text primary key, value jsonb not null);
insert into app_settings values ('service_price','{"amount":0,"currency":"DZD"}'),('legal_verification','{"licences_verified":false}') on conflict do nothing;

-- helpers
create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from admins a join auth.users u on lower(u.email)=lower(a.email) where u.id=auth.uid()) $$;
create function my_agent_id() returns uuid language sql stable security definer set search_path=public as $$ select id from agents where user_id=auth.uid() and active $$;

-- auto profile on signup (role is ALWAYS client; admin rights come only from the admins table)
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles(id,full_name,email) values(new.id,coalesce(new.raw_user_meta_data->>'full_name','Client'),new.email); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

-- log each status change as tracking event + audit
create function log_status() returns trigger language plpgsql security definer set search_path=public as
$$ begin if tg_op='INSERT' or new.status<>old.status then
 insert into tracking_events(request_id,status,comment,created_by) values(new.id,new.status,new.admin_comment,auth.uid());
 insert into audit_logs(actor,action,entity,entity_id) values(auth.uid(),'status:'||new.status,'collection_requests',new.id::text); end if; return new; end $$;
create trigger trg_status after insert or update on collection_requests for each row execute function log_status();

-- public milestone tracking (no personal data returned)
create function track_delivery(p_tracking text) returns table(status req_status,created_at timestamptz) language sql security definer set search_path=public as
$$ select e.status,e.created_at from tracking_events e join collection_requests r on r.id=e.request_id where r.tracking_number=p_tracking order by e.created_at $$;
-- public invoice verification (no personal data)
create function verify_invoice(p_token text) returns table(serial bigint,amount numeric,status text,received_at timestamptz) language sql security definer set search_path=public as
$$ select i.serial,p.amount,'PAID',p.received_at from invoices i join payments p on p.id=i.payment_id where i.verify_token=p_token $$;
grant execute on function track_delivery,verify_invoice to anon,authenticated;

-- RLS
do $$ declare t text; begin foreach t in array array['admins','profiles','agents','collection_requests','items','deliveries','tracking_events','payments','invoices','address_change_requests','messages','notifications','audit_logs','app_settings'] loop
 execute format('alter table %I enable row level security',t); end loop; end $$;
create policy admin_all_profiles on profiles for all using(is_admin());
create policy own_profile_read on profiles for select using(id=auth.uid());
create policy own_profile_upd on profiles for update using(id=auth.uid()) with check(id=auth.uid() and role='client' and not suspended);
create policy req_client on collection_requests for select using(client_id=auth.uid());
create policy req_client_ins on collection_requests for insert with check(client_id=auth.uid() and status='awaiting_approval' and agent_id is null);
create policy req_agent on collection_requests for select using(agent_id=my_agent_id());
create policy req_admin on collection_requests for all using(is_admin());
create policy items_client on items for all using(exists(select 1 from collection_requests r where r.id=request_id and r.client_id=auth.uid())) with check(exists(select 1 from collection_requests r where r.id=request_id and r.client_id=auth.uid()));
create policy items_agent on items for select using(exists(select 1 from collection_requests r where r.id=request_id and r.agent_id=my_agent_id()));
create policy items_admin on items for all using(is_admin());
create policy ev_read on tracking_events for select using(is_admin() or exists(select 1 from collection_requests r where r.id=request_id and (r.client_id=auth.uid() or r.agent_id=my_agent_id())));
create policy ev_admin on tracking_events for insert with check(is_admin());
create policy pay_admin on payments for all using(is_admin());
create policy pay_client on payments for select using(exists(select 1 from collection_requests r where r.id=request_id and r.client_id=auth.uid()));
create policy inv_admin on invoices for all using(is_admin());
create policy inv_client on invoices for select using(exists(select 1 from payments p join collection_requests r on r.id=p.request_id where p.id=payment_id and r.client_id=auth.uid()));
create policy acr_client on address_change_requests for select using(client_id=auth.uid());
create policy acr_client_ins on address_change_requests for insert with check(client_id=auth.uid() and status='pending');
create policy acr_admin on address_change_requests for all using(is_admin());
create policy msg_party on messages for select using(sender_id=auth.uid() or recipient_id=auth.uid() or is_admin());
create policy msg_send on messages for insert with check(sender_id=auth.uid());
create policy notif_own on notifications for select using(user_id=auth.uid());
create policy notif_upd on notifications for update using(user_id=auth.uid());
create policy notif_admin on notifications for all using(is_admin());
create policy agents_admin on agents for all using(is_admin());
create policy audit_admin on audit_logs for select using(is_admin());
create policy admins_admin on admins for all using(is_admin());
create policy settings_read on app_settings for select using(true);
create policy settings_admin on app_settings for all using(is_admin());

-- private photo bucket: client writes only into own folder
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('item-photos','item-photos',false,5242880,array['image/jpeg','image/png','image/webp']) on conflict do nothing;
create policy photo_own on storage.objects for all using(bucket_id='item-photos' and (is_admin() or (storage.foldername(name))[1]=auth.uid()::text)) with check(bucket_id='item-photos' and (storage.foldername(name))[1]=auth.uid()::text);
alter publication supabase_realtime add table tracking_events, notifications, messages;
