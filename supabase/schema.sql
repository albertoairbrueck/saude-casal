-- Banco da área do cliente (Supabase / Postgres). Cole inteiro no SQL Editor do projeto e rode uma vez.
-- Regras principais:
--  * cada cliente só vê os próprios pedidos, e só depois de o escritório aprovar o cadastro;
--  * nada é apagado: pedidos, arquivos e histórico não aceitam DELETE (nem pelo painel do Supabase);
--  * arquivo com o mesmo nome no mesmo pedido vira nova versão (0 = R00, 1 = R01...);
--  * o histórico (eventos) é escrito só pelo próprio banco, nos gatilhos.


create table public.perfis (
  id uuid primary key references auth.users(id),
  email text not null,
  nome text not null default '',
  empresa text not null default '',
  telefone text not null default '',
  papel text not null default 'cliente' check (papel in ('cliente','admin')),
  status text not null default 'pendente' check (status in ('pendente','aprovado','recusado')),
  criado_em timestamptz not null default now()
);

create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.perfis(id),
  titulo text not null check (length(titulo) between 1 and 200),
  tipo text not null default '',
  local_obra text not null default '',
  descricao text not null default '' check (length(descricao) <= 5000),
  prazo_desejado date,
  previsao_entrega date,
  status text not null default 'recebido' check (status in ('recebido','em_andamento','entregue','cancelado')),
  criado_em timestamptz not null default now()
);

create table public.arquivos (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.pedidos(id),
  origem text not null check (origem in ('cliente','escritorio')),
  nome text not null check (length(nome) between 1 and 255),
  versao int not null default 0,
  tamanho_original bigint not null check (tamanho_original >= 0),
  tamanho_guardado bigint not null check (tamanho_guardado >= 0),
  compactado boolean not null default false,
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  chave text not null unique,            -- onde o arquivo está no R2
  enviado_por text not null default '',
  criado_em timestamptz not null default now()
);
create index on public.arquivos (pedido_id, nome, origem);

create table public.eventos (
  id bigint generated always as identity primary key,
  pedido_id uuid not null references public.pedidos(id),
  quando timestamptz not null default now(),
  quem text not null default '',
  texto text not null
);

-- ---------- funções de apoio ----------
create or replace function public.eh_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from perfis where id = auth.uid() and papel = 'admin') $$;
create or replace function public.aprovado() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from perfis where id = auth.uid() and status = 'aprovado') $$;
create or replace function public.meu_nome() returns text language sql stable security definer set search_path = public as
$$ select coalesce((select nome from perfis where id = auth.uid()), 'sistema') $$;
create or replace function public.posso_ver_pedido(p uuid) returns boolean language sql stable security definer set search_path = public as
$$ select eh_admin() or exists (select 1 from pedidos where id = p and cliente_id = auth.uid() and aprovado()) $$;

-- Cadastro novo: cria o perfil como pendente com o que a pessoa digitou.
create or replace function public.novo_usuario() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into perfis (id, email, nome, empresa, telefone)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nome',''), coalesce(new.raw_user_meta_data->>'empresa',''), coalesce(new.raw_user_meta_data->>'telefone',''));
  return new;
end $$;
create trigger ao_criar_usuario after insert on auth.users for each row execute function public.novo_usuario();

-- Cliente não muda o próprio papel nem o status; só o escritório aprova.
create or replace function public.proteger_perfil() returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() vazio = SQL Editor do Supabase (você no painel), que pode tudo.
  if auth.uid() is not null and not eh_admin() and (new.papel <> old.papel or new.status <> old.status or new.email <> old.email) then
    raise exception 'só o escritório muda papel e status';
  end if;
  return new;
end $$;
create trigger antes_de_mudar_perfil before update on public.perfis for each row execute function public.proteger_perfil();

-- Pedido: cliente só cria como "recebido"; só o escritório muda status e previsão.
create or replace function public.proteger_pedido() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.status := 'recebido'; new.previsao_entrega := null; new.cliente_id := coalesce(auth.uid(), new.cliente_id);
  elsif auth.uid() is not null and not eh_admin() then
    raise exception 'só o escritório atualiza o pedido';
  elsif new.cliente_id <> old.cliente_id then
    raise exception 'o cliente do pedido não muda';
  end if;
  return new;
end $$;
create trigger antes_de_gravar_pedido before insert or update on public.pedidos for each row execute function public.proteger_pedido();

create or replace function public.historico_pedido() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into eventos (pedido_id, quem, texto) values (new.id, meu_nome(), 'Pedido criado');
  else
    if new.status <> old.status then insert into eventos (pedido_id, quem, texto) values (new.id, meu_nome(), 'Status: ' ||
      case new.status when 'recebido' then 'Recebido' when 'em_andamento' then 'Em andamento' when 'entregue' then 'Entregue' else 'Cancelado' end); end if;
    if new.previsao_entrega is distinct from old.previsao_entrega then
      insert into eventos (pedido_id, quem, texto) values (new.id, meu_nome(), 'Previsão de entrega: ' || coalesce(to_char(new.previsao_entrega, 'DD/MM/YYYY'), 'sem data'));
    end if;
  end if;
  return new;
end $$;
create trigger depois_de_gravar_pedido after insert or update on public.pedidos for each row execute function public.historico_pedido();

-- Arquivo: origem e versão vêm do banco, não do navegador.
create or replace function public.preparar_arquivo() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.origem := case when eh_admin() then 'escritorio' else 'cliente' end;
  perform pg_advisory_xact_lock(hashtext(new.pedido_id::text || new.nome));
  select coalesce(max(versao) + 1, 0) into new.versao from arquivos where pedido_id = new.pedido_id and nome = new.nome and origem = new.origem;
  new.enviado_por := meu_nome(); new.criado_em := now();
  return new;
end $$;
create trigger antes_de_gravar_arquivo before insert on public.arquivos for each row execute function public.preparar_arquivo();

create or replace function public.historico_arquivo() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into eventos (pedido_id, quem, texto)
  values (new.pedido_id, new.enviado_por, case when new.origem = 'escritorio' then 'Entrega: ' else 'Arquivo: ' end || new.nome || ' R' || lpad(new.versao::text, 2, '0'));
  return new;
end $$;
create trigger depois_de_gravar_arquivo after insert on public.arquivos for each row execute function public.historico_arquivo();

-- Nada se apaga nem se reescreve depois de guardado.
create or replace function public.nunca_apagar() returns trigger language plpgsql as $$
begin raise exception 'registros desta tabela não são apagados nem alterados (%)', tg_table_name; end $$;
create trigger sem_apagar before delete on public.pedidos for each row execute function public.nunca_apagar();
create trigger sem_apagar before delete on public.perfis for each row execute function public.nunca_apagar();
create trigger sem_mudar before update or delete on public.arquivos for each row execute function public.nunca_apagar();
create trigger sem_mudar before update or delete on public.eventos for each row execute function public.nunca_apagar();

-- ---------- regras de acesso (RLS) ----------
alter table public.perfis enable row level security;
alter table public.pedidos enable row level security;
alter table public.arquivos enable row level security;
alter table public.eventos enable row level security;

create policy ver_perfil on public.perfis for select using (id = auth.uid() or eh_admin());
create policy mudar_perfil on public.perfis for update using (id = auth.uid() or eh_admin());

create policy ver_pedido on public.pedidos for select using (eh_admin() or (cliente_id = auth.uid() and aprovado()));
create policy criar_pedido on public.pedidos for insert with check (cliente_id = auth.uid() and aprovado() and not eh_admin());
create policy mudar_pedido on public.pedidos for update using (eh_admin());

create policy ver_arquivo on public.arquivos for select using (posso_ver_pedido(pedido_id));
create policy criar_arquivo on public.arquivos for insert with check (posso_ver_pedido(pedido_id));

create policy ver_evento on public.eventos for select using (posso_ver_pedido(pedido_id));

-- Sem políticas de DELETE: ninguém apaga pelo site. Sem INSERT em eventos: só os gatilhos escrevem.

-- ---------- depois de criar a sua conta pelo site, rode UMA vez trocando o e-mail ----------
-- update public.perfis set papel = 'admin', status = 'aprovado' where email = 'SEU-EMAIL-AQUI';
-- (o SQL Editor não entra como usuário do site, por isso o gatilho proteger_perfil deixa)
