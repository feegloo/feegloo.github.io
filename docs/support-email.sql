do $$
begin
  if not exists (
    select 1 from vault.secrets where name = 'support_email_webhook_token'
  ) then
    perform vault.create_secret(
      encode(extensions.gen_random_bytes(32), 'hex'),
      'support_email_webhook_token'
    );
  end if;
end;
$$;

create function public.get_support_email_request(request_id uuid, webhook_token text)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select jsonb_build_object('email', request.email, 'message', request.message)
  from public.support_requests as request
  where request.id = request_id
    and request.app = 'HRV Breathing & Meditation'
    and exists (
      select 1 from vault.decrypted_secrets as secret
      where secret.name = 'support_email_webhook_token'
        and secret.decrypted_secret = webhook_token
    );
$$;

revoke all on function public.get_support_email_request(uuid, text)
  from public, anon, authenticated;
grant execute on function public.get_support_email_request(uuid, text) to service_role;

create schema if not exists support_internal;

create function support_internal.notify_support_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  webhook_token text;
begin
  select decrypted_secret into strict webhook_token
  from vault.decrypted_secrets where name = 'support_email_webhook_token';

  perform net.http_post(
    url := 'https://gwfdnwlhonszocjizrnl.supabase.co/functions/v1/support-email',
    body := jsonb_build_object('request_id', new.id),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-support-webhook-token', webhook_token
    ),
    timeout_milliseconds := 30000
  );

  return new;
exception when others then
  raise warning 'Could not enqueue support email for % (%)', new.id, sqlstate;
  return new;
end;
$$;

revoke all on function support_internal.notify_support_request()
  from public, anon, authenticated;

create trigger support_requests_send_email
  after insert on public.support_requests
  for each row
  when (new.app = 'HRV Breathing & Meditation')
  execute function support_internal.notify_support_request();
