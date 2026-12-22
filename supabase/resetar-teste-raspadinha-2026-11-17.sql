-- LIMPEZA MANUAL DA RODADA DE TESTE conferida em 17/11/2026.
-- Executar no SQL Editor do mesmo projeto do CRM, como administrador.
-- Remove as 5 inscrições e seus códigos de teste e reabre o cadastro.
-- Mantém o mesmo QR, o dono da campanha e as regras dos prêmios.
-- Uso único: recusa executar se o sorteio ou os participantes mudaram.
-- Não colocar este arquivo na sequência de migrações de instalação.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '30s';

-- Aguarda operações anteriores e impede inscrição/sorteio durante a limpeza.
lock table public.arquiteto_sorteios, public.arquiteto_participantes in access exclusive mode;

do $conferir_teste$
declare
  rodada public.arquiteto_sorteios;
  quantidade bigint;
  assinatura text;
begin
  select * into rodada from public.arquiteto_sorteios
    where campanha = 'bloco-arquitetura-site-2026';
  if not found then raise exception 'A campanha de teste não foi encontrada. Nada foi apagado.'; end if;
  if rodada.sorteado_em is distinct from timestamptz '2026-11-17T17:22:11.616391+00:00' then
    raise exception 'Esta não é a rodada de teste conferida. Nada foi apagado.';
  end if;
  select count(*), md5(coalesce(string_agg(id::text, ',' order by id), ''))
    into quantidade, assinatura from public.arquiteto_participantes
    where campanha = rodada.campanha;
  if quantidade <> 5 or assinatura <> 'c8d0b13dff4e39ea3e158dee080103ff' then
    raise exception 'As inscrições mudaram desde a conferência. Nada foi apagado.';
  end if;
  if exists (select 1 from public.arquiteto_participantes
    where campanha = rodada.campanha and (utilizado_em is not null or entregue_em is not null)) then
    raise exception 'Há benefício utilizado ou entregue. Nada foi apagado.';
  end if;
end;
$conferir_teste$;

-- Exceção administrativa apenas nesta transação. RLS e permissões são mantidos.
-- A referência ao ganhador precisa ser limpa antes de excluir os participantes.
alter table public.arquiteto_sorteios disable trigger arquiteto_preservar_sorteio;
update public.arquiteto_sorteios set ganhador_id = null, sorteado_em = null
  where campanha = 'bloco-arquitetura-site-2026';
delete from public.arquiteto_participantes where campanha = 'bloco-arquitetura-site-2026';
alter table public.arquiteto_sorteios enable trigger arquiteto_preservar_sorteio;

select 'Inscrições abertas. Teste removido.' as resultado,
  (select count(*) from public.arquiteto_participantes where campanha = 'bloco-arquitetura-site-2026') as participantes;
commit;
