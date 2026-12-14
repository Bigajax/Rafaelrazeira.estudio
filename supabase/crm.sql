-- ============================================================
-- CRM DE PROSPECÇÃO — schema completo
-- Cole este arquivo inteiro em: Supabase → SQL Editor → Run.
-- Ele é idempotente: rodar duas vezes não quebra nem duplica nada.
-- ============================================================
--
-- POR QUE TODA TABELA COMEÇA COM `crm_`
--
-- Já existe uma `public.leads` neste projeto: é a captura do site, escrita
-- pelo servidor em /api/lead, com colunas de formulário (pagina, vende,
-- produtos, investimento…) e sem policy nenhuma de RLS. Ela não é um lead de
-- pipeline, é um envio de formulário.
--
-- O CRM precisa de uma tabela de leads com outra vida: estágio, posição,
-- próximo passo, dono. Chamá-la de `leads` significaria migrar a tabela do
-- site ou perder o histórico dela. O prefixo evita as duas coisas e deixa
-- claro no painel do Supabase o que é captura e o que é operação.
--
-- As duas se encontram num lugar só: /api/lead grava a captura em `leads` e
-- em seguida joga o mesmo contato em `crm_leads` (regra 7 do escopo, "inbound
-- entra sozinho"). Ver a seção INBOUND no fim deste arquivo.
--
-- ------------------------------------------------------------
-- QUEM PODE LER O QUÊ
--
-- O CRM é de usuário único, mas o RLS é escrito como se não fosse: toda
-- tabela tem `owner_id` e toda policy compara com `auth.uid()`. Não é
-- burocracia. `anon` é a chave que vive no navegador, e sem policy por dono
-- qualquer pessoa com a chave publicável leria o pipeline inteiro do estúdio,
-- com telefone e ticket de cada cliente. O custo de escrever assim é uma
-- coluna; o custo de não escrever é a lista de clientes na rua.
-- ============================================================


-- ============================================================
-- 1. LEADS
-- ============================================================
create table if not exists public.crm_leads (
  id uuid primary key default gen_random_uuid(),

  -- `default auth.uid()` faz o dono se preencher sozinho quando a inserção
  -- vem do navegador logado. Quando vem do servidor (a rota /api/lead usa a
  -- service role key, que não tem usuário), o dono precisa ir explícito.
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,

  nome text not null,
  empresa text,
  instagram text,
  -- Guardado SÓ EM DÍGITOS ("44991246187"), nunca com máscara. É o que
  -- permite o índice único lá embaixo funcionar como trava de duplicata: o
  -- mesmo número digitado como "(44) 99124-6187" e como "44 99124 6187" tem
  -- que colidir, e só colide se a forma armazenada for uma só.
  whatsapp text,
  -- Guardado em minúsculas, pelo mesmo motivo.
  email text,
  nicho text,
  cidade text,

  tipo_projeto text check (tipo_projeto in ('vitrine','ecommerce','landing','site')),
  ticket_estimado numeric,

  origem text not null default 'prospeccao'
    check (origem in ('prospeccao','indicacao','trafego_pago','inbound','evento')),
  -- `set null` e não `cascade`: apagar quem indicou não pode levar junto o
  -- lead indicado, que é um negócio próprio e possivelmente já ganho.
  indicado_por uuid references public.crm_leads(id) on delete set null,

  estagio text not null default 'lista'
    check (estagio in ('lista','contatado','follow_up','conversa','previa','proposta','negociacao','geladeira','ganho','perdido')),
  -- numérica de propósito: reordenar por arrastar vira "média entre o vizinho
  -- de cima e o de baixo", uma linha alterada em vez da coluna inteira.
  posicao numeric not null default 1000,

  proximo_passo text,
  proxima_acao_em date,
  ultimo_toque_em timestamptz,
  entrou_no_estagio_em timestamptz not null default now(),

  motivo_perda text
    check (motivo_perda in ('preco','sem_interesse','sem_resposta','timing','fechou_com_outro','fora_do_perfil','desistiu')),
  valor_fechado numeric,
  fechado_em date,

  notas text,

  -- O DOSSIÊ DA PESQUISA COM IA (16/08/2026): o que a rota
  -- /api/crm/pesquisa escreve depois de pesquisar o negócio na web.
  -- jsonb e não colunas porque o dossiê é um documento de leitura (resumo,
  -- achados, gancho, mensagem pronta, fontes) que nunca entra em filtro
  -- nem em índice; o formato vive em lib/crm/tipos.ts (type Dossie).
  dossie jsonb,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- ============================================================
-- 2. INTERAÇÕES — a linha do tempo de toques
-- ============================================================
create table if not exists public.crm_interacoes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lead_id uuid not null references public.crm_leads(id) on delete cascade,
  canal text not null check (canal in ('whatsapp','instagram','ligacao','email','reuniao','proposta')),
  direcao text not null check (direcao in ('saida','entrada')),
  resumo text,
  created_at timestamptz not null default now()
);


-- ============================================================
-- 3. TEMPLATES DE MENSAGEM
-- ============================================================
create table if not exists public.crm_templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null,
  canal text not null default 'whatsapp',
  categoria text
    check (categoria in ('abertura_fria','abertura_morna','segundo_toque','follow_up','encerramento','indicacao','objecao','previa','proposta','reativacao')),
  conteudo text not null,
  ordem int not null default 0
);


-- ============================================================
-- 4. METAS
-- ============================================================
create table if not exists public.crm_metas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  toques_semana int not null default 50,
  atualizado_em timestamptz not null default now()
);

-- Uma linha de meta por dono. Sem isto, salvar a meta duas vezes cria duas
-- metas e a tela passa a mostrar a que o Postgres devolver primeiro.
create unique index if not exists crm_metas_owner_uniq on public.crm_metas (owner_id);


-- ============================================================
-- 5. TRIGGERS
-- ============================================================

-- ---------- 5.1 registrar toque atualiza o lead ----------
-- Regra 6 do escopo. Mora aqui e não no aplicativo porque `ultimo_toque_em`
-- é uma consequência mecânica de existir uma interação: qualquer caminho que
-- insira um toque (a tela, o botão de WhatsApp, a rota de inbound) tem que
-- deixar o lead consistente, e um trigger é o único lugar que garante isso
-- para os três de uma vez.
create or replace function public.crm_toque_no_lead()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.crm_leads
     set ultimo_toque_em = greatest(coalesce(ultimo_toque_em, new.created_at), new.created_at)
   where id = new.lead_id;
  return new;
end;
$$;

drop trigger if exists crm_interacoes_toque on public.crm_interacoes;
create trigger crm_interacoes_toque
  after insert on public.crm_interacoes
  for each row execute function public.crm_toque_no_lead();


-- ---------- 5.2 e 5.3 relógios do lead ----------
-- Os dois pedidos (resetar `entrou_no_estagio_em` na troca de estágio e tocar
-- `updated_at` em toda alteração) viram UM trigger BEFORE UPDATE de
-- propósito. Como dois triggers separados na mesma tabela e no mesmo evento,
-- a ordem de execução passa a ser a ordem alfabética do nome, que é uma
-- dependência invisível: basta alguém renomear um deles para o comportamento
-- mudar sem que nenhuma linha de lógica tenha sido tocada.
create or replace function public.crm_relogios_do_lead()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();

  -- `is distinct from` e não `<>`: estágio é not null hoje, mas `<>` devolve
  -- null (e não true) se um dos lados for nulo, e o reset simplesmente não
  -- aconteceria em silêncio.
  if new.estagio is distinct from old.estagio then
    new.entrou_no_estagio_em := now();
  end if;

  return new;
end;
$$;

drop trigger if exists crm_leads_relogios on public.crm_leads;
create trigger crm_leads_relogios
  before update on public.crm_leads
  for each row execute function public.crm_relogios_do_lead();


-- ============================================================
-- 6. ÍNDICES
--
-- Todos começam por `owner_id` porque o RLS injeta `owner_id = auth.uid()`
-- em TODA consulta: um índice em `(estagio, posicao)` sem o dono na frente
-- obriga o Postgres a filtrar o dono depois de varrer o índice.
-- ============================================================
create index if not exists crm_leads_quadro_idx
  on public.crm_leads (owner_id, estagio, posicao);

create index if not exists crm_leads_agenda_idx
  on public.crm_leads (owner_id, proxima_acao_em);

create index if not exists crm_interacoes_timeline_idx
  on public.crm_interacoes (lead_id, created_at desc);

-- ---------- as travas de duplicata ----------
-- Regra 7: "não duplicar: se já existir lead com mesmo whatsapp ou email".
-- A checagem também é feita no aplicativo, para dar mensagem decente, mas ela
-- é uma leitura seguida de uma escrita: dois formulários enviados no mesmo
-- segundo passam os dois pela checagem e criam os dois. O índice único é o
-- que fecha essa fresta, e o código trata o erro 23505 como "já existe".
-- Parcial (`where … <> ''`) porque lead sem telefone é comum e vários nulos
-- não colidem entre si, mas várias strings vazias colidiriam.
create unique index if not exists crm_leads_whatsapp_uniq
  on public.crm_leads (owner_id, whatsapp)
  where whatsapp is not null and whatsapp <> '';

create unique index if not exists crm_leads_email_uniq
  on public.crm_leads (owner_id, email)
  where email is not null and email <> '';


-- ============================================================
-- 7. RLS
-- ============================================================
alter table public.crm_leads      enable row level security;
alter table public.crm_interacoes enable row level security;
alter table public.crm_templates  enable row level security;
alter table public.crm_metas      enable row level security;

-- `for all` com `using` (o que dá para ler/alterar/apagar) e `with check`
-- (o que dá para gravar). Sem o `with check`, um usuário logado poderia
-- inserir uma linha com o owner_id de outra pessoa: passaria na escrita e
-- sumiria da própria tela, que é o pior dos dois mundos.
drop policy if exists crm_leads_dono on public.crm_leads;
create policy crm_leads_dono on public.crm_leads
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists crm_interacoes_dono on public.crm_interacoes;
create policy crm_interacoes_dono on public.crm_interacoes
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists crm_templates_dono on public.crm_templates;
create policy crm_templates_dono on public.crm_templates
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists crm_metas_dono on public.crm_metas;
create policy crm_metas_dono on public.crm_metas
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- Nenhuma policy para `anon`, em nenhuma das quatro: sem sessão, o banco não
-- devolve linha nenhuma, aconteça o que acontecer com o middleware.


-- ============================================================
-- 8. A VISÃO DO PAINEL
--
-- Três números que o card do lead precisa e que só a tabela de interações
-- sabe. Vêm de uma view e não de três consultas na tela porque o kanban
-- mostra até oito colunas de cards de uma vez: seriam centenas de idas ao
-- banco para desenhar uma tela.
--
-- `security_invoker = on` é o que mantém o RLS honesto: sem ele a view roda
-- com os poderes de quem a criou (você, o dono do projeto) e passaria por
-- cima das policies de todo mundo. Com ele, a view enxerga exatamente o que
-- quem consulta enxergaria.
-- ============================================================
create or replace view public.crm_leads_painel
with (security_invoker = on) as
select
  l.*,
  (select count(*) from public.crm_interacoes i where i.lead_id = l.id) as toques,
  (select count(*) from public.crm_interacoes i where i.lead_id = l.id and i.direcao = 'entrada') as toques_entrada,
  -- REGRA DOS 2 RETORNOS: quantas saídas existem DEPOIS da última entrada.
  -- Contar "saídas consecutivas no fim da lista" desse jeito é exato e cabe
  -- numa subconsulta: se nunca houve entrada, o `-infinity` faz a conta valer
  -- para o histórico inteiro.
  (select count(*)
     from public.crm_interacoes i
    where i.lead_id = l.id
      and i.direcao = 'saida'
      and i.created_at > coalesce(
            (select max(e.created_at) from public.crm_interacoes e
              where e.lead_id = l.id and e.direcao = 'entrada'),
            '-infinity'::timestamptz)
  ) as saidas_seguidas
from public.crm_leads l;


-- ============================================================
-- 9. SEMENTES — a meta e os primeiros templates
--
-- Rodam para todo usuário que ainda não tem linha, então são seguras de
-- reexecutar e já deixam o CRM utilizável no primeiro login. Os textos são
-- ponto de partida para editar em /crm/templates, não escritura.
-- ============================================================
insert into public.crm_metas (owner_id, toques_semana)
select u.id, 50
  from auth.users u
 where not exists (select 1 from public.crm_metas m where m.owner_id = u.id);

insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select u.id, t.titulo, 'whatsapp', t.categoria, t.conteudo, t.ordem
  from auth.users u
 cross join (values
   -- O PRIMEIRO TOQUE NÃO VENDE, ELE PERGUNTA. Duas linhas, uma pergunta,
   -- sem apresentação, sem oferta e sem link: é o que cabe inteiro na
   -- notificação do WhatsApp, e é na notificação que a pessoa decide se
   -- abre. A apresentação e a oferta moram no 'segundo_toque'.
   ('Primeiro toque, só a pergunta', 'abertura_fria',
    'oi, {saudacao}! entrei no perfil da {empresa} procurando {nicho} e não achei onde ver os preços. é só por aqui no direct mesmo?',
    1),
   ('Depois de curtir ou comentar', 'abertura_morna',
    'oi {nome}, {saudacao}! vi que você passou por aqui. posso te fazer uma pergunta rápida sobre a {empresa}?',
    2),
   -- Só depois da resposta. Aqui o comprimento lê como cuidado, e é o
   -- único lugar onde o link do exemplo não vira etiqueta de anúncio.
   ('Segundo toque, depois que responder', 'segundo_toque',
    'ah, entendi! é que eu faço site aqui de Maringá e entrei pra ver as coisas de vocês antes de perguntar. sem uma página com tudo organizado, quem só ia dar uma olhada acaba te chamando no WhatsApp, e boa parte desiste antes. posso montar uma prévia da {empresa} pra você ver, sem compromisso e sem cobrar nada por isso. quer?',
    3),
   -- ---------- A ESCADA DO SILÊNCIO ----------
   -- A ORDEM DESTES DOIS É A ESCADA (ver `degrauDoSilencio`): o primeiro
   -- follow-up é o primeiro retorno, o segundo é o segundo. Nenhum deles
   -- insiste, porque insistir é o que faz virar contato arquivado sem ler.
   --
   -- Retorno 1, uns 2 ou 3 dias depois: TROCA A PERGUNTA. Não pergunta se
   -- viu a mensagem (isso só faz lembrar que escolheu não responder), não
   -- cobra e não repete o pitch. Dá um motivo digno para o silêncio.
   ('Retorno 1, a hora ruim (2 a 3 dias)', 'follow_up',
    '{nome}, {saudacao}! acho que te peguei numa hora corrida. era uma dúvida rápida só, sem pressa nenhuma: quando sobrar um minuto aí me diz',
    4),
   -- Retorno 2, uns 4 a 6 dias depois: PARA DE PEDIR E MOSTRA. Sem
   -- pergunta no fim, de propósito: a mensagem inteira é um presente, e
   -- presente com pergunta colada vira cobrança. É o único retorno em que
   -- o link é bem-vindo, porque agora ele é a prova e não a isca. Trocar
   -- [link] pelo projeto do portfólio mais parecido com o negócio dela.
   ('Retorno 2, mostra em vez de pedir (4 a 6 dias)', 'follow_up',
    '{nome}, não vou mais te encher, prometo. só te deixo isto aqui pra você ver o tipo de coisa que eu faço: é uma loja daqui da região que hoje vende pela própria página. [link] se um dia a {empresa} quiser algo assim, é só me chamar que eu monto uma prévia sem cobrar nada.',
    5),
   -- E A SAÍDA. Encerrar não é mais um retorno, é a decisão de parar, e
   -- por isso tem categoria própria. É também a mensagem que mais recebe
   -- resposta em prospecção, justamente porque tira o peso de responder.
   -- Nada de "última chance": isso é a mesma insistência de gravata.
   ('Retorno 3, a saída honrosa (8 a 10 dias)', 'encerramento',
    '{nome}, {saudacao}. vou parar de te chamar pra não virar chateação. deixo meu contato salvo aqui: se um dia a {empresa} precisar de site, me manda mensagem que eu te atendo na hora. sucesso aí!',
    6),
   -- Daqui para baixo a conversa já está aberta, e por isso estes
   -- continuam compridos e caprichados: depois de uma resposta, texto
   -- longo lê como cuidado; antes dela, lê como mala direta.
   ('Chegou por indicação', 'indicacao',
    'Oi, {nome}! Fiquei sabendo da {empresa} por indicação, e por isso já chego direto ao ponto: faço site e loja virtual para negócios como o seu, com prazo fechado e preço fechado. Quer ver dois exemplos e o que costuma custar?',
    7),
   ('Quando o preço trava', 'objecao',
    '{nome}, entendo. O valor é fechado e não tem surpresa depois: escopo, prazo e preço saem por escrito antes de começar. Se o momento não permite agora, dá para começar por uma landing page e evoluir para o site completo depois. Quer que eu monte assim?',
    8),
   -- ---------- A PRÉVIA, que é a etapa que ganha o cliente ----------
   -- Ela existia no funil e não existia em texto nenhum, então a hora mais
   -- importante do processo era improvisada toda vez. Duas coisas
   -- carregam esta mensagem: convidar a CRITICAR (crítica é conversa, e
   -- elogio educado é fim de papo) e repetir que é de graça, porque a
   -- pergunta silenciosa de quem recebe é sempre "quanto isso vai custar".
   ('Mandando a prévia', 'previa',
    '{nome}, ficou pronta! esta é a prévia da {empresa}: [link]. pode abrir no celular e clicar em tudo, é uma página de verdade. como eu fiz sem compromisso, me diz sem dó o que você mudaria: cor, texto, ordem das coisas, o que for. e se não gostar, não tem problema nenhum e não te custa nada.',
    9),
   -- Sumiu DEPOIS de ver a prévia é outro silêncio: essa pessoa já
   -- investiu atenção, e quase sempre o que trava é preço ou tempo. A
   -- mensagem nomeia isso primeiro, para ela não precisar dizer.
   ('Prévia mandada, sem resposta', 'previa',
    '{nome}, {saudacao}! e a prévia, o que você achou? pode falar o que não gostou, é pra isso que ela existe. e se o que travou foi preço ou o momento, me fala também, que aí a gente vê um caminho menor pra começar.',
    10),
   ('Enviando a proposta', 'proposta',
    'Prontinho, {nome}. A proposta da {empresa} está aqui: [link]. Ela vale por 7 dias, tem o escopo item a item e as formas de pagamento no fim. Qualquer dúvida me chama por aqui mesmo que eu respondo na hora.',
    11),
   -- Proposta no vácuo NÃO é a escada do silêncio: aqui a pessoa já falou
   -- com você, já viu preço, e sumir costuma ser dúvida não dita. Oferecer
   -- a saída ("me diz que não") é o que destrava, porque a maioria some
   -- por não saber como recusar.
   ('Proposta sem resposta', 'proposta',
    '{nome}, {saudacao}! a proposta da {empresa} vence sexta e eu não quero que ela caduque por esquecimento. se ficou alguma dúvida, me pergunta; e se a resposta for não, pode me dizer sem cerimônia que eu não fico chateado, de verdade.',
    12),
   ('Reativar contato antigo', 'reativacao',
    '{Saudacao}, {nome}! Faz um tempo que a gente conversou sobre o site da {empresa} e eu lembrei de você agora. Mudou alguma coisa aí desde então? Se ainda fizer sentido, consigo te encaixar no calendário deste mês.',
    13)
 ) as t(titulo, categoria, conteudo, ordem)
 where not exists (select 1 from public.crm_templates x where x.owner_id = u.id);


-- ============================================================
-- 10. INBOUND — o que o servidor precisa para escrever aqui
--
-- /api/lead roda com a service role key, que ignora o RLS mas também não tem
-- usuário: `auth.uid()` é nulo lá, e o `default` do owner_id não resolve.
-- Por isso a rota manda o dono explícito, lido da variável de ambiente
-- CRM_OWNER_ID.
--
-- Pegue o valor rodando isto e copiando o id (é o mesmo uuid que o login do
-- CRM usa; se aparecer mais de uma linha, use a do e-mail com que você entra):
--
--   select id, email from auth.users;
--
-- e cadastre em Vercel → Settings → Environment Variables:
--
--   CRM_OWNER_ID=<o uuid>
--
-- Sem a variável, a captura do site continua funcionando igual e só a cópia
-- no CRM é pulada, com um aviso no log. Nunca o contrário: o lead do site
-- não pode se perder por causa de uma configuração do CRM.
-- ============================================================


-- ============================================================
-- ⚠️ MIGRAÇÃO (15/08/2026) — a etapa PRÉVIA entrou no funil.
--
-- Rode este bloco se você já executou este arquivo antes. Quem estiver
-- criando o banco agora não precisa de nada: o `create table` lá em cima
-- ainda não conhece 'previa', e é este bloco que ensina.
--
-- O QUE ELA É: o Rafael desenha uma prévia do site e manda para a pessoa
-- ver, sem cobrar. É uma etapa de verdade do processo dele, e ela estava
-- acontecendo escondida dentro de "Conversa": um lead que já viu o próprio
-- site desenhado tem uma temperatura completamente diferente de um lead
-- que só trocou mensagens, e o quadro mostrava os dois iguais.
--
-- ONDE ELA ENTRA: entre Conversa e Proposta. Mostra, depois cobra. Se um
-- dia a ordem mudar (prévia como ferramenta de fechamento, depois da
-- proposta), o que muda é a ordem do array ESTAGIOS em lib/crm/tipos.ts:
-- o banco não guarda ordem nenhuma, só o conjunto de valores aceitos.
--
-- POR QUE `not valid` e depois `validate`: sem isso o Postgres trava a
-- tabela inteira enquanto confere linha por linha. Com o volume de um
-- estúdio solo a diferença é imperceptível, mas o hábito é o certo.
-- ============================================================
-- ⚠️ A LISTA ABAIXO INCLUI 'geladeira', que é de 20/08 e não de 15/08, e
-- isso é de propósito. Pela regra escrita no bloco de 19/08: este arquivo
-- roda inteiro toda vez, então um `check` de um bloco antigo não pode ser
-- mais estreito do que um bloco de baixo precisa. Escrito com as nove
-- etapas daquela data, o primeiro lead que fosse para a geladeira faria
-- esta linha derrubar o arquivo na próxima execução, e nada depois dela
-- seria aplicado. Restrição é estado de HOJE; o histórico é o comentário.
alter table public.crm_leads drop constraint if exists crm_leads_estagio_check;

alter table public.crm_leads
  add constraint crm_leads_estagio_check
  check (estagio in ('lista','contatado','follow_up','conversa','previa','proposta','negociacao','geladeira','ganho','perdido'))
  not valid;

alter table public.crm_leads validate constraint crm_leads_estagio_check;


-- ============================================================
-- ⚠️ MIGRAÇÃO (16/08/2026) — o DOSSIÊ da pesquisa com IA.
--
-- Rode este bloco se você já executou este arquivo antes. Quem estiver
-- criando o banco agora não precisa: o `create table` lá em cima já
-- conhece a coluna.
--
-- O QUE ELE É: quando um lead entra, a rota /api/crm/pesquisa manda a IA
-- pesquisar o negócio na web e escreve aqui o dossiê (resumo, presença
-- digital, dor, gancho, primeira mensagem pronta, fontes). A ficha e o
-- modal de mensagem leem daqui.
--
-- POR QUE A VIEW É DERRUBADA E RECRIADA: ela seleciona `l.*`, e o
-- Postgres congela a lista de colunas de uma view no momento do create.
-- `create or replace` recusa coluna nova no meio da lista, então o
-- caminho é drop + create com o MESMO corpo da seção 8. Nenhum dado se
-- perde: view não guarda nada.
-- ============================================================
alter table public.crm_leads add column if not exists dossie jsonb;

drop view if exists public.crm_leads_painel;

create view public.crm_leads_painel
with (security_invoker = on) as
select
  l.*,
  (select count(*) from public.crm_interacoes i where i.lead_id = l.id) as toques,
  (select count(*) from public.crm_interacoes i where i.lead_id = l.id and i.direcao = 'entrada') as toques_entrada,
  (select count(*)
     from public.crm_interacoes i
    where i.lead_id = l.id
      and i.direcao = 'saida'
      and i.created_at > coalesce(
            (select max(e.created_at) from public.crm_interacoes e
              where e.lead_id = l.id and e.direcao = 'entrada'),
            '-infinity'::timestamptz)
  ) as saidas_seguidas
from public.crm_leads l;


-- ============================================================
-- ⚠️ MIGRAÇÃO (19/08/2026) — os DOIS TOQUES e a saudação do relógio.
--
-- Rode este bloco se você já executou este arquivo antes. Quem estiver
-- criando o banco agora não precisa: a seção 3 já nasce assim.
--
-- POR QUE. Duas coisas estavam matando a mensagem antes de ela ser lida.
--
-- 1. O PRIMEIRO TOQUE VENDIA. Na lista de conversas do WhatsApp cabem
--    duas linhas, e era ali, na notificação, que a pessoa via "aqui é o
--    Rafael, do estúdio de web design" com um cartão de preview embaixo e
--    entendia propaganda antes de abrir. Agora a oferta, a apresentação e
--    o link do exemplo moram no SEGUNDO toque, que só existe depois de uma
--    resposta; o primeiro é uma pergunta curta sobre o negócio da pessoa.
--    Daí a categoria nova 'segundo_toque': ela não é follow-up, que é
--    insistir sem resposta, é o contrário disso.
--
-- 2. A SAUDAÇÃO ENVELHECIA. O texto nasce na pesquisa e é mandado horas
--    ou dias depois, então "boa tarde" escrito à mão chegava às nove da
--    manhã e entregava na primeira linha que o texto era pronto. A
--    variável {saudacao} ({Saudacao} para abrir frase) resolve no fuso de
--    Maringá no instante do envio, e não tem lacuna possível.
--
-- OS TEMPLATES EDITADOS À MÃO SÃO PRESERVADOS: o update só toca as linhas
-- cujo conteúdo ainda é exatamente o texto semeado. Quem reescreveu o seu
-- fica com o seu, e o de baixo entra do lado.
-- ============================================================
-- ⚠️ AQUI HAVIA UM `check` QUE QUEBRAVA O ARQUIVO INTEIRO (removido em
-- 20/08). Ele reescrevia `crm_templates_categoria_check` com as OITO
-- categorias que existiam nesta manhã, e o bloco de 19/08 setenta linhas
-- abaixo alarga a lista para dez e insere templates em 'encerramento' e
-- 'previa'. Rodar o arquivo pela segunda vez morria exatamente aqui:
--
--   ERROR: 23514: check constraint "crm_templates_categoria_check" of
--   relation "crm_templates" is violated by some row
--
-- e como o editor do Supabase roda tudo numa transação só, NADA depois
-- disto era aplicado, migração nova inclusive.
--
-- A REGRA QUE ISSO DEIXA, e que vale para as próximas: este arquivo é
-- rodado INTEIRO, de cima a baixo, toda vez. Então um `check` escrito num
-- bloco antigo não pode ser mais estreito do que um bloco de baixo precisa.
-- Ou ele já nasce com a lista final, ou ele não existe. Restrição é estado
-- de HOJE, não registro histórico; o registro histórico é este comentário.
--
-- Nada se perdeu ao tirar: a lista de dez está no `create table` da seção 3
-- e no bloco da segunda migração de 19/08. O que este bloco veio fazer de
-- verdade são os UPDATEs de texto logo abaixo.

-- 2.1 o primeiro toque, encurtado
update public.crm_templates
   set titulo = 'Primeiro toque, só a pergunta',
       conteudo = 'oi, {saudacao}! entrei no perfil da {empresa} procurando {nicho} e não achei onde ver os preços. é só por aqui no direct mesmo?'
 where categoria = 'abertura_fria'
   and conteudo like 'Oi, {nome}! Aqui é o Rafael, do estúdio de web design em Maringá.%';

update public.crm_templates
   set conteudo = 'oi {nome}, {saudacao}! vi que você passou por aqui. posso te fazer uma pergunta rápida sobre a {empresa}?'
 where categoria = 'abertura_morna'
   and conteudo like 'Oi, {nome}! Vi que você acompanha o estúdio por aqui.%';

-- 2.2 o follow-up perde o nome "segundo toque", que agora é de outro
update public.crm_templates
   set titulo = 'Subindo a conversa, sem resposta',
       conteudo = '{nome}, {saudacao}. só subindo aqui pra não sumir na sua lista. se não for a hora, me diz que eu te procuro mais pra frente'
 where categoria = 'follow_up'
   and conteudo like 'Oi, {nome}, tudo certo? Só subindo a conversa aqui%';

-- 2.3 a saudação do texto de reativação vira variável
update public.crm_templates
   set conteudo = replace(conteudo, 'Oi, {nome}! Faz um tempo', '{Saudacao}, {nome}! Faz um tempo')
 where categoria = 'reativacao'
   and conteudo like 'Oi, {nome}! Faz um tempo%';

-- 2.4 o segundo toque, que não existia
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, 'Segundo toque, depois que responder', 'whatsapp', 'segundo_toque',
       'ah, entendi! é que eu faço site aqui de Maringá e entrei pra ver as coisas de vocês antes de perguntar. sem uma página com tudo organizado, quem só ia dar uma olhada acaba te chamando no WhatsApp, e boa parte desiste antes. posso montar uma prévia da {empresa} pra você ver, sem compromisso e sem cobrar nada por isso. quer?',
       3
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.categoria = 'segundo_toque');


-- ============================================================
-- ⚠️ MIGRAÇÃO (19/08/2026, a segunda do dia) — a ESCADA DO SILÊNCIO,
--    a PRÉVIA e a proposta no vácuo.
--
-- Rode este bloco se você já executou este arquivo antes. Quem estiver
-- criando o banco agora não precisa: a seção 3 já nasce assim.
--
-- POR QUE. O quadro tinha 32 leads em Contatado e ZERO respostas, com um
-- único template de follow-up dizendo "só subindo aqui pra não sumir na
-- sua lista". Mandar isso três vezes é a forma mais rápida de virar o
-- contato que a pessoa arquiva sem ler: cada mensagem custa alguma coisa
-- para quem recebe e não traz nada de novo. Agora cada retorno tem um
-- trabalho diferente, e nenhum deles é insistir:
--
--   Retorno 1 (2 a 3 dias) ... troca a pergunta, dá um motivo digno para
--                              o silêncio, não cobra e não repete o pitch.
--   Retorno 2 (4 a 6 dias) ... para de pedir e MOSTRA: uma prova do
--                              trabalho, de graça, sem pergunta no fim.
--   Retorno 3 (8 a 10 dias) .. encerra. Categoria própria ('encerramento')
--                              porque parar é uma decisão, não mais um
--                              retorno, e essa é a mensagem que mais
--                              recebe resposta em prospecção.
--
-- E DUAS ETAPAS QUE NÃO TINHAM TEXTO NENHUM: a PRÉVIA (a etapa que ganha
-- o cliente neste estúdio, improvisada toda vez até hoje) e a PROPOSTA NO
-- VÁCUO, que não é o mesmo silêncio de quem nunca falou com você.
--
-- A ORDEM IMPORTA AGORA: `degrauDoSilencio` (lib/crm/regras.ts) escolhe o
-- retorno pela POSIÇÃO do template dentro da categoria, e a lista chega
-- ordenada por `ordem`. Por isso o bloco termina renumerando tudo. Se você
-- tinha uma ordem própria, ela é refeita aqui: é o preço de o CRM saber
-- qual degrau é a vez.
-- ============================================================
alter table public.crm_templates drop constraint if exists crm_templates_categoria_check;
alter table public.crm_templates
  add constraint crm_templates_categoria_check
  check (categoria in ('abertura_fria','abertura_morna','segundo_toque','follow_up','encerramento','indicacao','objecao','previa','proposta','reativacao'));

-- 3.1 o retorno 1 no lugar do "só subindo aqui"
update public.crm_templates
   set titulo = 'Retorno 1, a hora ruim (2 a 3 dias)',
       conteudo = '{nome}, {saudacao}! acho que te peguei numa hora corrida. era uma dúvida rápida só, sem pressa nenhuma: quando sobrar um minuto aí me diz'
 where categoria = 'follow_up'
   and (conteudo like '{nome}, {saudacao}. só subindo aqui%'
     or conteudo like 'Oi, {nome}, tudo certo? Só subindo a conversa aqui%');

-- 3.2 os cinco que não existiam, um por dono que já tem templates
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select d.owner_id, n.titulo, 'whatsapp', n.categoria, n.conteudo, n.ordem
  from (select distinct owner_id from public.crm_templates) d
 cross join (values
   ('Retorno 2, mostra em vez de pedir (4 a 6 dias)', 'follow_up',
    '{nome}, não vou mais te encher, prometo. só te deixo isto aqui pra você ver o tipo de coisa que eu faço: é uma loja daqui da região que hoje vende pela própria página. [link] se um dia a {empresa} quiser algo assim, é só me chamar que eu monto uma prévia sem cobrar nada.',
    5),
   ('Retorno 3, a saída honrosa (8 a 10 dias)', 'encerramento',
    '{nome}, {saudacao}. vou parar de te chamar pra não virar chateação. deixo meu contato salvo aqui: se um dia a {empresa} precisar de site, me manda mensagem que eu te atendo na hora. sucesso aí!',
    6),
   ('Mandando a prévia', 'previa',
    '{nome}, ficou pronta! esta é a prévia da {empresa}: [link]. pode abrir no celular e clicar em tudo, é uma página de verdade. como eu fiz sem compromisso, me diz sem dó o que você mudaria: cor, texto, ordem das coisas, o que for. e se não gostar, não tem problema nenhum e não te custa nada.',
    9),
   ('Prévia mandada, sem resposta', 'previa',
    '{nome}, {saudacao}! e a prévia, o que você achou? pode falar o que não gostou, é pra isso que ela existe. e se o que travou foi preço ou o momento, me fala também, que aí a gente vê um caminho menor pra começar.',
    10),
   ('Proposta sem resposta', 'proposta',
    '{nome}, {saudacao}! a proposta da {empresa} vence sexta e eu não quero que ela caduque por esquecimento. se ficou alguma dúvida, me pergunta; e se a resposta for não, pode me dizer sem cerimônia que eu não fico chateado, de verdade.',
    12)
 ) as n(titulo, categoria, conteudo, ordem)
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = d.owner_id and x.titulo = n.titulo);

-- 3.3 a numeração, refeita pela categoria (e não pelo valor antigo, que
--     variava conforme quais migrações cada banco já tinha rodado). Os
--     dois `case` internos desempatam as categorias com dois templates.
update public.crm_templates
   set ordem = case categoria
     when 'abertura_fria'  then 1
     when 'abertura_morna' then 2
     when 'segundo_toque'  then 3
     when 'follow_up'      then case when titulo like 'Retorno 2%' then 5 else 4 end
     when 'encerramento'   then 6
     when 'indicacao'      then 7
     when 'objecao'        then 8
     when 'previa'         then case when titulo like 'Prévia mandada%' then 10 else 9 end
     when 'proposta'       then case when titulo like 'Proposta sem resposta%' then 12 else 11 end
     when 'reativacao'     then 13
     else ordem
   end
 where categoria is not null;


-- ============================================================
-- ⚠️ MIGRAÇÃO (20/08/2026) — a GELADEIRA e o "não tem interesse".
--
-- Rode este bloco se você já executou este arquivo antes. Quem estiver
-- criando o banco agora precisa dele do mesmo jeito: os `check` da seção
-- 1 já conhecem os dois valores novos, mas rodar isto de novo não custa
-- nada e não muda nada.
--
-- SE VOCÊ CHEGOU AQUI PELO ERRO "check constraint
-- crm_templates_categoria_check ... is violated by some row": era o bloco
-- de 19/08, que reescrevia aquela restrição com uma lista velha e mais
-- estreita. Está resolvido no próprio bloco, com a explicação inteira.
--
-- POR QUE. "Me responderam" era um balde só para dois fatos opostos: "me
-- conta mais" e "não me chama mais". O trilho do funil lia os dois igual e
-- promovia os dois para Conversa, então quem tinha acabado de dizer não
-- voltava na fila do dia seguinte com o passo "Responder a conversa". O
-- CRM mandava insistir com quem já tinha recusado, que é a coisa mais cara
-- que uma ferramenta de prospecção pode fazer.
--
-- Agora o toque de entrada tem TEOR, e cada teor tem um destino:
--
--   quer saber mais .. Conversa    (o trilho de sempre)
--   não é a hora ..... GELADEIRA   (novo)
--   é não ............ Perdido, com motivo
--
-- 1. A GELADEIRA. "Agora não, me chame mais pra frente" é uma resposta, e
--    ela não tinha lugar nenhum: virava Conversa (mentira, a conversa
--    acabou) ou virava Perdido (mentira maior, ele volta em outubro).
--    Ela é o único estágio dos dois lados da linha: ATIVA, então
--    `painelHoje` a lê e devolve o lead na data marcada com o passo de
--    reativação já escrito; e FORA DO QUADRO, porque coluna é o que se
--    trabalha todo dia. Ela mora nas placas do fim, junto com ganho e
--    perdido, com filete tracejado: é a única saída de onde se volta.
--
--    A ORDEM da coluna no quadro continua saindo de ESTAGIOS em
--    lib/crm/tipos.ts, não daqui: o banco guarda o conjunto de valores
--    aceitos, nunca a sequência.
--
-- 2. `sem_interesse` NÃO é `desistiu`. Desistir é ter tido um projeto e
--    largar; quem responde "não tenho interesse" a uma abordagem fria
--    nunca teve projeto nenhum. No mesmo balde, o gráfico de motivos das
--    métricas deixaria de responder a única pergunta que ele faz.
--
-- POR QUE `not valid` e depois `validate`: sem isso o Postgres trava a
-- tabela inteira enquanto confere linha por linha.
-- ============================================================
alter table public.crm_leads drop constraint if exists crm_leads_estagio_check;

alter table public.crm_leads
  add constraint crm_leads_estagio_check
  check (estagio in ('lista','contatado','follow_up','conversa','previa','proposta','negociacao','geladeira','ganho','perdido'))
  not valid;

alter table public.crm_leads validate constraint crm_leads_estagio_check;

alter table public.crm_leads drop constraint if exists crm_leads_motivo_perda_check;

alter table public.crm_leads
  add constraint crm_leads_motivo_perda_check
  check (motivo_perda in ('preco','sem_interesse','sem_resposta','timing','fechou_com_outro','fora_do_perfil','desistiu'))
  not valid;

alter table public.crm_leads validate constraint crm_leads_motivo_perda_check;


-- ============================================================
-- ⚠️ MIGRAÇÃO (20/08/2026, a segunda do dia) — o CAIXA.
--    Três tabelas novas: crm_contratos, crm_parcelas, crm_recebimentos.
--
-- Rode este bloco. Ele é autossuficiente: cria as tabelas, os índices, o
-- RLS e os gatilhos de relógio, e roda quantas vezes você quiser.
--
-- POR QUE. Hoje um pagamento aprovado existe em UM lugar só: o painel do
-- Mercado Pago. A rota /api/proposta-pagamento monta um `external_reference`
-- com toda a informação certa e joga fora; não há webhook; o checkout
-- desenha um "✓" e não grava nada; não há sequer um log no caminho de
-- sucesso. O único registro de venda no CRM é `crm_leads.valor_fechado`, um
-- número digitado à mão.
--
-- Resultado prático: o CRM sabe que a ArraZou fechou por R$ 999 e NÃO sabe
-- que ela pagou R$ 500 e deve R$ 499 desde o dia 18. Cobrar a segunda
-- parcela é a conversa mais fácil e mais esquecida do estúdio, e ela não
-- está em fila nenhuma.
--
-- ------------------------------------------------------------
-- TRÊS TABELAS, E CADA UMA É UMA LISTA DIFERENTE
--
--   crm_contratos ...... o que foi COMBINADO      (R$ 999, em duas etapas)
--   crm_parcelas ....... o que é ESPERADO, e quando
--   crm_recebimentos ... o dinheiro que CHEGOU
--
-- A terceira é a que quase não nasceu, e ela é a mais importante das três.
-- Com o `mp_payment_id` morando na parcela, a idempotência do webhook
-- dependeria de ELE ACHAR A PARCELA: quando o pagamento não bate com
-- nenhuma (o cliente pagou a entrada no minuto seguinte a receber a
-- proposta, antes de o contrato existir), o webhook não teria onde
-- registrar "já vi este pagamento", e o Mercado Pago, que reenvia por
-- horas, seria atendido com dinheiro descartado em silêncio, várias vezes.
--
-- Com o razão de caixa separado, o webhook GRAVA PRIMEIRO E ENTENDE
-- DEPOIS: a linha entra com `parcela_id` nulo e aparece na bandeja
-- "dinheiro sem dono", para ser amarrada em dois cliques. De quebra ela
-- resolve outras três coisas que uma parcela sozinha não resolve: pagamento
-- parcial, estorno (o cartão em serviço sofre chargeback, e o CHECKOUT.md
-- já avisa disso) e recebimento que não pertence a parcela nenhuma.
--
-- ------------------------------------------------------------
-- CARTÃO PARCELADO NÃO É PARCELA A RECEBER
--
-- Quando o cliente paga R$ 800 em 4x no cartão, o Mercado Pago repassa ao
-- estúdio de uma vez; quem parcela é o banco DELE. O `maxParcelas` da
-- tabela PROPOSTAS descreve como o cliente paga, não o cronograma do que
-- entra aqui. Por isso a unidade da parcela é o ITEM da proposta:
--
--   entrada_pix R$ 199 + saldo_card R$ 800 em 4x  →  DUAS parcelas
--   avista_pix R$ 899                             →  UMA parcela
--
-- Errar isto multiplica o plano inteiro por quatro.
--
-- ------------------------------------------------------------
-- O QUE NÃO É COLUNA
--
-- "Atrasado" e "quitado" são derivados, pela mesma regra que já vale para
-- `urgencia()` e `temperatura()` em lib/crm/regras.ts: atrasado é parcela
-- viva com `vence_em` no passado, e quitado é a soma dos recebimentos
-- batendo o valor. Guardados, virariam estado para manter sincronizado, e
-- um dia estariam errados. Cancelado, esse sim, é DECISÃO, e por isso é
-- guardado.
--
-- ------------------------------------------------------------
-- E NENHUMA COLUNA NOVA EM `crm_leads`, de propósito
--
-- `crm_leads_painel` é `select l.*`, e o Postgres congela a lista de
-- colunas de uma view no momento do create: coluna nova ali obriga a
-- derrubar e recriar a view com o corpo duplicado, que é o próximo lugar
-- onde duas cópias divergem. Já custou uma migração em 16/08. O contrato
-- aponta para o lead, nunca o contrário.
-- ============================================================

create table if not exists public.crm_contratos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lead_id uuid not null references public.crm_leads(id) on delete cascade,

  -- "Vitrine Digital ArraZou". O nome do PROJETO e não o do cliente: o
  -- cliente já está no lead, e um dia são dois contratos para o mesmo nome.
  titulo text not null,

  -- A PONTE COM O CHECKOUT: a mesma chave da constante PROPOSTAS em
  -- lib/propostas.js, que é quem cobra o cliente de verdade. É por ela que
  -- o webhook do Mercado Pago acha este contrato. Nula quando a venda não
  -- passou por proposta nenhuma (Pix na chave direta, indicação, permuta).
  proposta_slug text,

  -- 'projeto' é tudo hoje. 'recorrencia' é o buraco por onde a mensalidade
  -- entra depois: as quatro colunas abaixo nascem nulas e não custam nada,
  -- e no dia D o único código novo é um laço que gera as parcelas do ciclo.
  -- Nem a fila do Hoje, nem a tela do Caixa, nem o webhook mudam uma linha.
  tipo text not null default 'projeto' check (tipo in ('projeto','recorrencia')),
  valor_total numeric check (valor_total >= 0),
  valor_ciclo numeric check (valor_ciclo >= 0),
  ciclo text check (ciclo in ('mensal','trimestral','anual')),
  -- até 28 porque nem todo mês tem 29, 30 ou 31, e uma mensalidade que some
  -- em fevereiro é pior do que uma que vence três dias antes.
  dia_vencimento int check (dia_vencimento between 1 and 28),
  vigente_ate date,

  status text not null default 'ativo' check (status in ('ativo','cancelado')),
  assinado_em date,
  notas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.crm_parcelas (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  contrato_id uuid not null references public.crm_contratos(id) on delete cascade,
  -- DESNORMALIZADO de propósito: a fila do dia e a ficha filtram parcela por
  -- lead, e sem esta coluna toda leitura do painel Hoje vira um join a mais
  -- na consulta mais quente da ferramenta.
  lead_id uuid not null references public.crm_leads(id) on delete cascade,

  numero int not null default 1,
  de int,                        -- o "de" de "2 de 4"; nulo em recorrência
  -- "Entrada", "Saldo na entrega", "2ª parcela". Escrito e não calculado:
  -- "1 de 2" não diz o que a parcela É, e é o rótulo que a pessoa lê na
  -- hora de cobrar.
  rotulo text not null,

  valor numeric not null check (valor > 0),
  vence_em date not null,

  -- De qual item do checkout ela nasceu ('entrada_pix', 'saldo_card'…).
  -- Slug acha o contrato, item acha a parcela: são as duas metades da
  -- amarração automática.
  item_slug text,
  metodo_previsto text
    -- `permuta` porque a proposta da vérít.lab aceita peças como parte do
    -- pagamento: é recebimento que não é dinheiro, e fingir que não existe
    -- faria o contrato nunca quitar.
    check (metodo_previsto in ('pix','cartao','boleto','transferencia','dinheiro','permuta')),

  -- QUANDO EU QUERO SER COBRADO por ela, que é o `proxima_acao_em` da
  -- parcela: decisão, não derivação. É o que os botões +3d/+7d empurram
  -- sem mentir sobre a data de vencimento, que é um fato combinado com o
  -- cliente. Nulo = cobre no dia do vencimento.
  cobrar_em date,
  -- Deixou de ser devida sem sumir do histórico. Data e não booleano: saber
  -- QUANDO deixou de valer é o que permite reconstruir um mês fechado.
  cancelada_em date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.crm_recebimentos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,

  -- ⚠️ OS DOIS SÃO NULOS ATÉ ALGUÉM AMARRAR, e é exatamente isso que deixa
  -- o webhook gravar sem entender. Ver a nota longa lá em cima.
  parcela_id uuid references public.crm_parcelas(id) on delete set null,
  lead_id uuid references public.crm_leads(id) on delete set null,

  -- O que o cliente pagou. É este que quita a parcela.
  valor numeric not null check (valor > 0),
  -- O que sobrou depois da taxa do Mercado Pago (~1% no Pix, ~5% no
  -- cartão). Dois fatos diferentes, nenhum derivado do outro: o cliente
  -- quitou R$ 999 e no bolso entraram R$ 949.
  valor_liquido numeric,
  -- NO FUSO DE MARINGÁ, sempre. O servidor da Vercel roda em UTC e um Pix
  -- pago às 22h de sexta é sábado lá: sem isso, todo pagamento depois das
  -- 21h cai no dia seguinte, e na virada do mês cai no mês seguinte.
  recebido_em date not null,

  metodo text not null
    check (metodo in ('pix','cartao','boleto','transferencia','dinheiro','permuta')),
  origem text not null default 'manual' check (origem in ('manual','mercadopago')),

  mp_payment_id text,
  mp_status text,
  mp_external_reference text,
  -- Estorno e chargeback: a partir daqui a linha para de contar em toda
  -- soma de "recebido". Sem ela, o mês fecha com dinheiro que voltou.
  estornado_em date,
  -- A resposta do Mercado Pago inteira, para conferência. Quando o número
  -- não bater com o extrato, a verdade está aqui e não na memória de
  -- ninguém.
  bruto jsonb,

  notas text,
  created_at timestamptz not null default now()
);

-- ---------- índices ----------
-- Os de leitura começam por owner_id, pela regra da seção 6: o RLS injeta
-- `owner_id = auth.uid()` em toda consulta, e índice que não começa por ele
-- não é usado.
create index if not exists crm_contratos_lead_idx    on public.crm_contratos (owner_id, lead_id);
create index if not exists crm_contratos_slug_idx    on public.crm_contratos (owner_id, proposta_slug);
create index if not exists crm_parcelas_agenda_idx   on public.crm_parcelas (owner_id, vence_em);
create index if not exists crm_parcelas_lead_idx     on public.crm_parcelas (owner_id, lead_id);
create index if not exists crm_parcelas_contrato_idx on public.crm_parcelas (contrato_id, numero);
create index if not exists crm_receb_caixa_idx       on public.crm_recebimentos (owner_id, recebido_em desc);
create index if not exists crm_receb_parcela_idx     on public.crm_recebimentos (owner_id, parcela_id);

-- ⚠️ A TRAVA DE IDEMPOTÊNCIA DO WEBHOOK, e ela não é otimização: é a única
-- coisa que impede duas notificações simultâneas do Mercado Pago de virarem
-- dois recebimentos. O MP manda várias do mesmo pagamento na transição de
-- `pending` para `approved` e reenvia com backoff por horas; um "consulta e
-- depois insere" na aplicação perde essa corrida. Quem decide é o banco.
--
-- Não confundir com o `X-Idempotency-Key` que já existe em
-- proposta-pagamento.js: aquele protege contra COBRAR duas vezes, este
-- contra CONTABILIZAR duas vezes.
create unique index if not exists crm_receb_mp_uniq
  on public.crm_recebimentos (owner_id, mp_payment_id)
  where mp_payment_id is not null;

-- ---------- RLS ----------
alter table public.crm_contratos    enable row level security;
alter table public.crm_parcelas     enable row level security;
alter table public.crm_recebimentos enable row level security;

drop policy if exists crm_contratos_dono on public.crm_contratos;
create policy crm_contratos_dono on public.crm_contratos
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists crm_parcelas_dono on public.crm_parcelas;
create policy crm_parcelas_dono on public.crm_parcelas
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists crm_recebimentos_dono on public.crm_recebimentos;
create policy crm_recebimentos_dono on public.crm_recebimentos
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- ---------- o relógio ----------
-- Genérica, ao contrário de `crm_relogios_do_lead()` da seção 5, que carrega
-- a regra do `entrou_no_estagio_em` junto. Aqui não há nada além do
-- updated_at, e duas funções idênticas com nomes diferentes seriam duas para
-- manter.
create or replace function public.crm_relogio()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists crm_contratos_relogio on public.crm_contratos;
create trigger crm_contratos_relogio
  before update on public.crm_contratos
  for each row execute function public.crm_relogio();

drop trigger if exists crm_parcelas_relogio on public.crm_parcelas;
create trigger crm_parcelas_relogio
  before update on public.crm_parcelas
  for each row execute function public.crm_relogio();



-- ============================================================
-- ⚠️ OS DOIS CONTRATOS QUE JÁ ESTAVAM FECHADOS (20/08/2026)
--
-- Rode DEPOIS do bloco do Caixa logo acima. É idempotente: rodar de novo
-- não duplica lead, contrato, parcela nem recebimento.
--
--   PR Grife ......... R$ 450, à vista, JÁ PAGO
--   Xavier's Sports .. R$ 999 = entrada de R$ 199 (JÁ PAGA)
--                      + 4 x R$ 200, a primeira vencendo em 22/08
--
-- ------------------------------------------------------------
-- ELE CRIA O LEAD SE NÃO ACHAR, e a primeira versão não criava.
--
-- Ela procurava o lead por nome, e quando não achava dava `raise notice` e
-- seguia. O problema é que os dois clientes são ANTERIORES ao CRM: as
-- propostas deles são de julho, o CRM nasceu em 15/08, e nenhum dos dois
-- foi garimpado. Resultado: o bloco rodou sem erro nenhum, não criou nada,
-- e "deu certo" no SQL Editor — porque `raise notice` sai no log e passa
-- batido. Um bloco que não faz nada e não reclama é pior do que um que
-- falha.
--
-- Agora o lead nasce junto, já em `ganho`. Os dados vêm de
-- data/portfolio.ts, que é onde os dois já estavam descritos.
--
-- ------------------------------------------------------------
-- ⚠️ AS 4x DA XAVIER'S SÃO QUATRO COBRANÇAS, NÃO UMA NO CARTÃO. Se fosse
-- cartão parcelado, o Mercado Pago repassaria de uma vez e seria UMA
-- parcela de R$ 800. Como a cobrança é mês a mês, são quatro linhas, e cada
-- uma aparece na fila do dia no dia de vencer. O `item_slug` delas fica
-- NULO de propósito: elas não nasceram de um botão do checkout, e amarrá-las
-- ao `saldo_card` faria o webhook dar baixa na parcela errada se alguém um
-- dia clicasse naquele botão.
--
-- ⚠️ AS DATAS DE PAGAMENTO SÃO UM CHUTE: 20/08, o dia em que isto foi
-- escrito. Se o Pix caiu em outro dia, troque as duas variáveis logo abaixo
-- ANTES de rodar: é a data que decide em que mês o dinheiro conta no caixa.
-- ============================================================
do $$
declare
  -- os dois lugares para mexer, se as datas forem outras
  d_pago_prgrife date := date '2026-08-20';
  d_pago_xavier  date := date '2026-08-20';

  v_lead     uuid;
  v_dono     uuid;
  v_contrato uuid;
  v_parcela  uuid;
begin
  -- O dono é quem já tem leads aqui, e não o primeiro de `auth.users`: num
  -- banco com mais de uma conta, a segunda regra escolheria a errada e o
  -- RLS esconderia tudo do Rafael sem dizer por quê.
  select owner_id into v_dono
    from public.crm_leads
   group by owner_id
   order by count(*) desc
   limit 1;

  if v_dono is null then
    select id into v_dono from auth.users order by created_at limit 1;
  end if;

  -- ============ PR GRIFE ============
  select id into v_lead
    from public.crm_leads
   where owner_id = v_dono
     and (nome ilike '%pr%grife%' or empresa ilike '%pr%grife%')
   order by created_at
   limit 1;

  if v_lead is null then
    insert into public.crm_leads
      (owner_id, nome, empresa, nicho, cidade, tipo_projeto, origem, estagio)
    values
      (v_dono, 'PR Grife', 'PR Grife', 'moda e vestuário', 'Maringá',
       'vitrine', 'prospeccao', 'ganho')
    returning id into v_lead;
  end if;

  select id into v_contrato
    from public.crm_contratos
   where lead_id = v_lead and titulo = 'Vitrine Digital PR Grife';

  if v_contrato is null then
    insert into public.crm_contratos
      (owner_id, lead_id, titulo, proposta_slug, tipo, valor_total, assinado_em, notas)
    values
      (v_dono, v_lead, 'Vitrine Digital PR Grife', 'pr-grife', 'projeto', 450,
       d_pago_prgrife, 'Fechado antes do Caixa existir; lançado à mão em 20/08.')
    returning id into v_contrato;

    insert into public.crm_parcelas
      (owner_id, contrato_id, lead_id, numero, de, rotulo, valor, vence_em, metodo_previsto)
    values
      (v_dono, v_contrato, v_lead, 1, 1, 'À vista', 450, d_pago_prgrife, 'pix')
    returning id into v_parcela;

    insert into public.crm_recebimentos
      (owner_id, parcela_id, lead_id, valor, recebido_em, metodo, origem, notas)
    values
      (v_dono, v_parcela, v_lead, 450, d_pago_prgrife, 'pix', 'manual',
       'Pagamento à vista, lançado à mão na criação do Caixa.');
  end if;

  -- O lead vira ganho e carimba o valor, exatamente como a ação
  -- `fecharContrato` faz na tela: o contrato é a fonte e `valor_fechado` é o
  -- espelho dele. Ganho sai da agenda, senão o negócio fechado reaparece na
  -- fila do dia seguinte como pendência.
  update public.crm_leads
     set estagio = 'ganho', valor_fechado = 450, fechado_em = d_pago_prgrife,
         proxima_acao_em = null, proximo_passo = null, motivo_perda = null
   where id = v_lead and (estagio <> 'ganho' or valor_fechado is distinct from 450);

  -- ============ XAVIER'S SPORTS ============
  v_lead := null; v_contrato := null; v_parcela := null;

  select id into v_lead
    from public.crm_leads
   where owner_id = v_dono
     and (nome ilike '%xavier%' or empresa ilike '%xavier%')
   order by created_at
   limit 1;

  if v_lead is null then
    insert into public.crm_leads
      (owner_id, nome, empresa, nicho, cidade, tipo_projeto, origem, estagio)
    values
      (v_dono, 'Xavier''s Sports', 'Xavier''s Sports',
       'camisas de futebol', null, 'vitrine', 'prospeccao', 'ganho')
    returning id into v_lead;
  end if;

  select id into v_contrato
    from public.crm_contratos
   where lead_id = v_lead and titulo = 'Vitrine Digital Xavier''s Sports';

  if v_contrato is null then
    insert into public.crm_contratos
      (owner_id, lead_id, titulo, proposta_slug, tipo, valor_total, assinado_em, notas)
    values
      (v_dono, v_lead, 'Vitrine Digital Xavier''s Sports', 'xavier-sports', 'projeto', 999,
       d_pago_xavier,
       'Fechado antes do Caixa existir; lançado à mão em 20/08. As 4x de R$ 200 são cobranças mensais, não parcelamento de cartão.')
    returning id into v_contrato;

    -- A entrada, já paga. `item_slug` aponta para o botão real da proposta:
    -- se um dia alguém pagar a entrada de novo pelo checkout, o webhook acha
    -- esta parcela em vez de inventar uma órfã.
    insert into public.crm_parcelas
      (owner_id, contrato_id, lead_id, numero, de, rotulo, valor, vence_em, item_slug, metodo_previsto)
    values
      (v_dono, v_contrato, v_lead, 1, 5, 'Entrada', 199, d_pago_xavier, 'entrada_pix', 'pix')
    returning id into v_parcela;

    insert into public.crm_recebimentos
      (owner_id, parcela_id, lead_id, valor, recebido_em, metodo, origem, notas)
    values
      (v_dono, v_parcela, v_lead, 199, d_pago_xavier, 'pix', 'manual',
       'Entrada paga à vista, lançada à mão na criação do Caixa.');

    insert into public.crm_parcelas
      (owner_id, contrato_id, lead_id, numero, de, rotulo, valor, vence_em, metodo_previsto)
    select v_dono, v_contrato, v_lead, n.numero, 5, n.rotulo, 200, n.vence, 'pix'
      from (values
        (2, '2ª parcela', date '2026-08-22'),
        (3, '3ª parcela', date '2026-09-22'),
        (4, '4ª parcela', date '2026-10-22'),
        (5, '5ª parcela', date '2026-11-22')
      ) as n(numero, rotulo, vence);
  end if;

  update public.crm_leads
     set estagio = 'ganho', valor_fechado = 999, fechado_em = d_pago_xavier,
         proxima_acao_em = null, proximo_passo = null, motivo_perda = null
   where id = v_lead and (estagio <> 'ganho' or valor_fechado is distinct from 999);
end $$;

-- ============================================================
-- A CONFERÊNCIA — e ela é o ponto, não enfeite.
--
-- O bloco acima fala por `raise notice`, que sai no log e ninguém lê: foi
-- exatamente assim que a primeira versão rodou "com sucesso" sem criar nada.
-- Este `select` devolve LINHAS, e linha o SQL Editor mostra na tela.
--
-- Tem que sair duas: PR Grife com 1 parcela e R$ 450 recebidos, e Xavier's
-- Sports com 5 parcelas e R$ 199 recebidos. Se sair vazio, nada entrou.
-- ============================================================
select
  l.nome                                as cliente,
  c.titulo                              as contrato,
  c.valor_total,
  (select count(*) from public.crm_parcelas p
    where p.contrato_id = c.id)         as parcelas,
  (select coalesce(sum(r.valor), 0)
     from public.crm_recebimentos r
     join public.crm_parcelas p2 on p2.id = r.parcela_id
    where p2.contrato_id = c.id
      and r.estornado_em is null)       as recebido
from public.crm_contratos c
join public.crm_leads l on l.id = c.lead_id
order by c.created_at;


-- ============================================================
-- ⚠️ MIGRAÇÃO (18/09/2026) — DE QUAL ANÚNCIO O LEAD VEIO.
--
-- Rode este bloco no SQL Editor se você já executou este arquivo antes.
--
-- O QUE ELA É: `campanha` e `anuncio` são o `utm_campaign` e o
-- `utm_content` que a pessoa trouxe no clique, copiados pela /api/lead
-- quando o card nasce (pages/api/lead.js, seção INBOUND). Até aqui os
-- dois ficavam só na tabela `leads`, e no /crm um lead da campanha era
-- igual a qualquer prospecção: "Tráfego pago" sem dizer de qual anúncio.
-- Com 46 cards de anúncio no quadro e três criativos rodando, a pergunta
-- "qual anúncio traz lead que fecha" não tinha onde ser respondida.
--
-- POR QUE SÃO COLUNAS EM `crm_leads`, APESAR DA NOTA DE 20/08: aquela nota
-- vale para o que aponta PARA o lead (contrato, parcela). A atribuição não
-- aponta para o lead, ela É do lead, como `origem` já é. Uma tabela ao
-- lado obrigaria um join em memória em três telas (Hoje, quadro, ficha)
-- para desenhar uma etiqueta de dez letras. O preço é o mesmo de 16/08:
-- a view é derrubada e recriada com o MESMO corpo da seção 8, porque o
-- Postgres congela a lista de colunas dela no create.
--
-- E O ACERTO DO QUE JÁ EXISTE: os 46 cards de antes desta migração nascem
-- com as duas colunas vazias. Quem preenche é `scripts/acertar-anuncios-crm.mjs`,
-- que lê a tabela `leads`, casa pelo WhatsApp e também cria o card dos
-- leads anteriores a 01/09 (quando o CRM_OWNER_ID ainda não existia em
-- produção e o formulário não virava card).
-- ============================================================
alter table public.crm_leads add column if not exists campanha text;
alter table public.crm_leads add column if not exists anuncio  text;

drop view if exists public.crm_leads_painel;

create view public.crm_leads_painel
with (security_invoker = on) as
select
  l.*,
  (select count(*) from public.crm_interacoes i where i.lead_id = l.id) as toques,
  (select count(*) from public.crm_interacoes i where i.lead_id = l.id and i.direcao = 'entrada') as toques_entrada,
  (select count(*)
     from public.crm_interacoes i
    where i.lead_id = l.id
      and i.direcao = 'saida'
      and i.created_at > coalesce(
            (select max(e.created_at) from public.crm_interacoes e
              where e.lead_id = l.id and e.direcao = 'entrada'),
            '-infinity'::timestamptz)
  ) as saidas_seguidas
from public.crm_leads l;

-- A conferência: tem que sair UMA linha com as duas colunas novas.
select column_name, data_type
  from information_schema.columns
 where table_schema = 'public' and table_name = 'crm_leads'
   and column_name in ('campanha', 'anuncio');


-- ============================================================
-- ⚠️ MIGRAÇÃO (18/09/2026, a segunda do dia) — OS TOQUES DA PRÉVIA
--    SEM O PREÇO NA FRENTE.
--
-- O caso Maison Priscila: a prévia foi entregue com o link e "para
-- ficar sua: R$ 999... fica no ar até quarta" na MESMA mensagem, e a
-- resposta foi "você falou que faria de graça, por isso eu coloquei
-- que eu queria, não por esse valor". O grátis virou isca aos olhos
-- dela. Daqui em diante:
--   1. a abertura de quem chegou pelo anúncio NÃO tem preço nem prazo:
--      só o que eu vi no perfil, "te mando hoje, é sua", e a pergunta
--      que só o dono responde;
--   2. a entrega da prévia é em DUAS mensagens: a primeira é só o
--      presente (link numa bolha só dele, o que tem dentro, "é sua,
--      sem custo", pergunta de dono); a segunda, o preço, só sai
--      depois que a pessoa reagiu, e diz "colocar no seu domínio",
--      nunca "para ficar sua";
--   3. a prévia sem resposta volta com NOVIDADE (peças a mais, troca do
--      topo), nunca com "e aí, o que achou?";
--   4. sem colchete para preencher à mão: {instagram} vem do cadastro e
--      {link}, {pecas}, {destaques} e {topo} vêm da oficina (o bloco 11 de
--      producao.sql cria a coluna previa_url). Ver lib/crm/regras.ts.
-- Já aplicado no banco em 18/09 por script; este bloco é o registro e
-- serve para quem rodar o arquivo do zero.
-- ============================================================
update public.crm_templates
   set titulo = 'Chegou pelo anúncio: sem preço, com pergunta de dono',
       conteudo = E'Fala, {nome}! Chegou aqui, já abri o {instagram}.\nVou montar a prévia da sua vitrine hoje mesmo, com as fotos do seu Instagram. De graça e sem compromisso.\nSó me diz uma coisa pra eu começar certo: qual peça mais vende aí? Começo por ela.'
 where categoria = 'abertura_morna'
   and titulo like 'Chegou pelo anúncio%';

update public.crm_templates
   set titulo = 'Prévia pronta, mensagem 1: só o presente',
       conteudo = E'{nome}, ficou pronta a sua vitrine: {link}\nSão {pecas} peças do seu Instagram, com {destaques} no topo, e o pedido já cai pronto no WhatsApp. Abre no celular. É sua, sem custo.\nDas 6 peças do topo, qual você trocaria?',
       ordem = 9
 where categoria = 'previa'
   and titulo in ('Mandando a prévia', 'Prévia pronta, mensagem 1: só o presente');

update public.crm_templates
   set titulo = 'Prévia sem resposta: volta com novidade',
       conteudo = E'{nome}, {saudacao}! atualizei a sua vitrine com o que apareceu de novo no seu feed e deixei {topo} no topo: {link}\nficou alguma peça de fora?',
       ordem = 11
 where categoria = 'previa'
   and titulo in ('Prévia mandada, sem resposta', 'Prévia sem resposta: volta com novidade');

insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, 'Prévia, mensagem 2: o preço (só depois que responder)', 'whatsapp', 'previa',
       'Hoje o botão "Pedir" ainda cai comigo, porque é a amostra. Pra colocar no seu domínio, com o pedido caindo no SEU WhatsApp e o painel pra você trocar preço e foto sozinha, é R$ 999 uma vez, sem mensalidade: R$ 199 pra começar e o resto na entrega, no cartão em até 4x ou no Pix. Fica pronta em 5 dias úteis.',
       10
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.categoria = 'previa'
      and x.titulo = 'Prévia, mensagem 2: o preço (só depois que responder)');

-- ============================================================
-- 21/09/2026: A ABERTURA DE QUEM VEIO DO ANÚNCIO DIZ QUEM SOU
-- Quem preenche o formulário na página (sem abrir o WhatsApp) recebe
-- dias depois uma mensagem de número desconhecido dizendo "chegou aqui",
-- e não sabe o que chegou onde. A primeira linha agora se apresenta e
-- devolve as duas palavras que a pessoa viu na tela ("vitrine grátis",
-- "anúncio do Instagram"). Já aplicado no banco por script; o bloco fica
-- de registro. Esse template virou o primeiro disparo dos cards com
-- origem trafego_pago (degrauDoSilencio em lib/crm/regras.ts).
-- ============================================================
update public.crm_templates
   set titulo = 'Chegou pelo anúncio: quem sou e o que ela pediu',
       conteudo = E'Fala, {nome}! Aqui é o Rafael, do estúdio. Você pediu a vitrine grátis da {instagram} no anúncio do Instagram, e já abri o seu perfil.\nVou montar a prévia hoje mesmo, com as fotos do seu Instagram. De graça e sem compromisso.\nSó me diz uma coisa pra eu começar certo: qual peça mais vende aí? Começo por ela.'
 where categoria = 'abertura_morna'
   and titulo like 'Chegou pelo anúncio%';

-- ============================================================
-- 21/09/2026: O @ QUE NÃO ABRIU
-- O cadastro do anúncio chega às vezes com um @ que a Meta não acha
-- (conta pessoal, @ errado, "RID"); a /api/lead marca o card com a nota
-- "@ NÃO CONFERIDO NA META". O primeiro toque desse card não é a
-- apresentação de sempre, é pedir o @ certo. A escada escolhe este
-- template sozinha quando a nota está lá (degrauDoSilencio). Já aplicado
-- no banco por script; o bloco fica de registro.
-- ============================================================
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, 'Chegou pelo anúncio, mas o @ não abriu', 'whatsapp', 'abertura_morna',
       E'Fala, {nome}! Aqui é o Rafael, do estúdio. Você pediu a vitrine grátis no anúncio do Instagram, mas o {instagram} que veio no cadastro não abriu aqui.\nMe manda o @ certo da loja (ou o link do perfil) que eu já começo a prévia hoje, de graça e sem compromisso.',
       2
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = 'Chegou pelo anúncio, mas o @ não abriu');

-- ============================================================
-- 28/09/2026: DISSE QUE IA FAZER E SUMIU
-- O caso da VAYLW: o Luis gostou da prévia, disse na sexta que ia fazer,
-- e na segunda ainda não tinha voltado. A primeira versão fechava com
-- "te mando o Pix dos R$ 199 e começo", e o Rafael barrou: "muito
-- insistivo o pix". Ficou assim: retoma o que a pessoa disse (sem
-- cobrar), pede UM dado que a produção precisa de verdade (o número que
-- recebe os pedidos, que toda loja tem que confirmar) e termina na
-- pergunta. O Pix sai só na resposta dela, junto com o "começo hoje".
-- Ordem 12, no fim da categoria: não mexe nos índices 0 e 1 que
-- `templateDaEtapa` usa. Já aplicado no banco por script; o bloco fica
-- de registro.
-- ============================================================
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, 'Disse que ia fazer e sumiu: um dado, sem Pix', 'whatsapp', 'previa',
       'Oi, {nome}! Você falou que ia fazer a vitrine da {instagram}, então já vou deixando tudo pronto pra ligar no seu número. Só me confirma uma coisa: os pedidos caem neste WhatsApp aqui mesmo, ou em outro número?',
       12
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = 'Disse que ia fazer e sumiu: um dado, sem Pix');

-- ============================================================
-- 01/10/2026: LOJA DE CELULAR, DIRETO NA PRÉVIA
-- As 40 lojas de celular do garimpo (Cascavel, Google Maps, quase
-- nenhuma com @) recebiam a abertura fria de sempre: fingia ser cliente
-- que "entrou no perfil", e a prévia só aparecia no terceiro toque. O
-- Rafael pediu direto: quem sou, a prévia grátis já na primeira
-- mensagem, sem preço e sem prazo, e UM dado que vira o destaque da
-- prévia (o aparelho que mais sai). A escada escolhe este texto pelo
-- título (TITULO_LOJA_DE_CELULAR em lib/crm/regras.ts) quando o nicho
-- fala de celular. Ordem 2: não mexe no índice 0 da abertura fria, que
-- é o das outras lojas. Já aplicado no banco por script; o bloco fica de
-- registro.
-- ============================================================
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, 'Loja de celular: direto na prévia', 'whatsapp', 'abertura_fria',
       E'Oi, {saudacao}! Aqui é o Rafael, eu faço vitrine digital pra loja.\nAchei a {empresa} no Google e quero montar uma prévia de graça pra vocês: os aparelhos com foto e preço, e o pedido caindo direto no WhatsApp da loja. Sem compromisso.\n\nQual aparelho mais sai aí? Começo por ele.',
       2
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = 'Loja de celular: direto na prévia');

-- ============================================================
-- 09/10/2026: AMOSTRA PRONTA, CONDIÇÃO ÚNICA DE R$ 899
-- Havia cerca de 46 vitrines de amostra no ar na Vercel, com o card
-- parado em Prévia, Contatado ou Follow-up. O Rafael decidiu voltar a
-- todas UMA vez, com uma proposta só, e tirar do ar quem não seguir.
-- O motivo do desconto é verdadeiro e vale para todas: a vitrine já
-- está montada. É o degrau de 10% (R$ 899); o piso de R$ 799 fica
-- guardado para quem travar. O cartão entra a pedido do Rafael, com
-- "com os juros do cartão" para o 12x não ler como sem juros. Termina
-- numa escolha entre duas respostas ("fecho ou tiro do ar?"): as duas
-- contam como resposta, e nenhuma tem prazo. Já aplicado no banco por
-- script; o bloco fica de registro.
-- ============================================================
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, 'Amostra pronta: condição única R$ 899', 'whatsapp', 'previa',
       E'Oi, {nome}! A vitrine da {instagram} que eu montei continua no ar:\n\n{link}\n\nComo ela já está pronta, fiz uma condição só pra quem tem a amostra montada: R$ 899 em vez de R$ 999. Dá pra fazer R$ 199 pra começar e o resto na entrega, ou parcelar no cartão em até 12x (com os juros do cartão). Eu ligo no WhatsApp da loja, coloco no nome de vocês e entrego um painel pra cadastrar as peças sozinhos. Sem mensalidade.\n\nFecho a de vocês, ou posso tirar do ar?',
       13
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = 'Amostra pronta: condição única R$ 899');


-- ============================================================
-- 01/11/2026: A LEITURA DE 212 CONVERSAS DO WHATSAPP
-- A abertura e a entrega funcionam; o funil morre no preço (cerca de 40
-- receberam o valor e nenhuma fechou pela conversa). O que muda:
--   1. a abertura diz "prévia do site da sua loja" (seis lojas
--      perguntaram "isso é site?");
--   2. #9 e #10 alcançam o modelo da nota (a amostra honesta de 24/09 e a
--      entrada de 50% de 28/10); o preço leva o painel junto e termina em
--      pergunta; o 10% e a R$ 899 também em metade na entrada;
--   3. sai prazo da proposta ("vale por 7 dias", "vence sexta"); "Quando
--      o preço trava" corta a ENTRADA, não oferece landing page;
--   4. seis textos novos para o que se repetiu nas conversas: o botão
--      "quero colocar no ar" da amostra, o elogio sem pergunta, "consigo
--      atualizar?", "dá pra comprar no site?", "vou ver com o sócio" e
--      "é mensal?". Ordem depois dos que já existiam, para não mexer nos
--      índices que a escada e a etapa usam.
-- Já aplicado no banco por script; o bloco fica de registro.
-- Ver 6 Diário/leitura-whatsapp-2026-11-01 no cofre.
-- ============================================================
update public.crm_templates
   set conteudo = E'Fala, {nome}! Aqui é o Rafael, do estúdio. Você pediu a vitrine grátis da {instagram} no anúncio do Instagram, e já abri o seu perfil.\nVou montar hoje uma prévia do site da sua loja, com as fotos do seu Instagram. De graça e sem compromisso.\nSó me diz uma coisa pra eu começar certo: qual peça mais vende aí? Começo por ela.'
 where titulo = E'Chegou pelo anúncio: quem sou e o que ela pediu';

update public.crm_templates
   set conteudo = E'Oi, {nome}! A vitrine da {empresa} ficou pronta, montei com as fotos do Instagram de vocês:\n\n{link}\n\nTem algum modelo chegando agora que vocês querem ver aí? Por enquanto é uma amostra: pra funcionar no número de vocês tem um investimento, se fizer sentido te passo como funciona.'
 where titulo = E'Prévia pronta, mensagem 1: só o presente';

update public.crm_templates
   set conteudo = E'Funciona assim: a vitrine vai pro ar no nome de vocês, com o pedido caindo no WhatsApp da loja. Vem um painel no celular pra cadastrar, trocar preço e marcar o que vendeu, sem depender de mim.\nÉ R$ 999 uma vez só, sem mensalidade: metade pra começar e o resto na entrega.\nQuer que eu já separe a de vocês?'
 where titulo = E'Prévia, mensagem 2: o preço (só depois que responder)';

update public.crm_templates
   set conteudo = E'Oi, {nome}! A vitrine da {instagram} que eu montei continua no ar:\n\n{link}\n\nComo ela já está pronta, fiz uma condição só pra quem tem a amostra montada: R$ 899 em vez de R$ 999. Dá pra fazer metade pra começar e o resto na entrega, ou parcelar no cartão em até 12x (com os juros do cartão). Eu ligo no WhatsApp da loja, coloco no nome de vocês e entrego um painel pra cadastrar as peças sozinhos. Sem mensalidade.\n\nFecho a de vocês, ou posso tirar do ar?'
 where titulo = E'Amostra pronta: condição única R$ 899';

update public.crm_templates
   set conteudo = E'{nome}, consigo fazer com 10% de desconto por [o motivo deste caso]: a vitrine sai por R$ 899 em vez de R$ 999, uma vez só, sem mensalidade. Fica R$ 450 pra começar e R$ 449 na entrega, no Pix. O resto não muda: o pedido caindo no seu WhatsApp e o painel pra você trocar preço e foto sem depender de ninguém.'
 where titulo = E'Desconto de 10% (escreva o motivo deste caso)';

update public.crm_templates
   set conteudo = E'{nome}, entendo. O valor é esse, uma vez só e sem mensalidade. Mas a entrada eu faço em R$ 100 e o resto na entrega, depois que a vitrine estiver no ar do jeito que você aprovar.'
 where titulo = E'Quando o preço trava';

update public.crm_templates
   set conteudo = E'Prontinho, {nome}. A proposta da {empresa} está aqui: [link]. Tem o escopo item a item e as formas de pagamento no fim. Qualquer dúvida me chama por aqui mesmo que eu respondo.'
 where titulo = E'Enviando a proposta';

update public.crm_templates
   set conteudo = E'{nome}, {saudacao}! a proposta da {empresa} continua aqui do mesmo jeito. se ficou alguma dúvida, me pergunta; e se a resposta for não, pode me dizer sem cerimônia que eu não fico chateado, de verdade.'
 where titulo = E'Proposta sem resposta';

update public.crm_templates
   set titulo = E'Reativar contato antigo (mais de 30 dias)'
 where titulo = E'Reativar contato antigo';

insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Quero colocar no ar: o botão da amostra', 'whatsapp', 'previa',
       E'Que bom! Pra colocar a da {empresa} no ar no número de vocês: R$ 999 uma vez só, sem mensalidade, metade pra começar e o resto na entrega. Te mando o Pix da entrada e já começo?',
       14
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = E'Quero colocar no ar: o botão da amostra');

insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Gostou e não perguntou: o próximo passo', 'whatsapp', 'previa',
       E'Que bom que gostou! Quer que eu te passe como funciona pra ela rodar no número de vocês?',
       15
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = E'Gostou e não perguntou: o próximo passo');

insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Eu consigo atualizar? O painel', 'whatsapp', 'previa',
       E'Consegue sim: vem um painel no celular. Tira a foto, coloca nome, preço e numeração, salva, e a peça aparece no site na hora. Acabou um número, é só marcar que ele some do site.',
       16
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = E'Eu consigo atualizar? O painel');

insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Dá pra comprar direto no site? A compra fecha no WhatsApp', 'whatsapp', 'previa',
       E'Nessa vitrine a compra fecha no WhatsApp: o cliente escolhe a peça e o tamanho, e o pedido chega pronto pra vocês, com o modelo e o número. O pagamento vocês combinam na conversa, do jeito que já fazem hoje. Sem carrinho e sem cadastro pro cliente.',
       17
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = E'Dá pra comprar direto no site? A compra fecha no WhatsApp');

insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Vou ver com o sócio: o resumo pra encaminhar', 'whatsapp', 'objecao',
       E'Pra facilitar, deixo aqui pronto pra você só encaminhar:\n\nA vitrine da {empresa}: {link}\nÉ o site da loja, com as peças, foto e preço. O cliente escolhe e o pedido chega pronto no WhatsApp. Vem um painel pra cadastrar e trocar as peças pelo celular.\nR$ 999 uma vez só, sem mensalidade: metade pra começar e o resto na entrega.\n\nVocês conversam quando? Te chamo depois disso.',
       11
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = E'Vou ver com o sócio: o resumo pra encaminhar');

insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'É mensal? (só se a pessoa perguntar)', 'whatsapp', 'objecao',
       E'Não é mensal: é uma vez só, você paga e acabou. O único custo à parte é o domínio, o endereço .com.br, R$ 40 por ano no registro.br, no seu nome.',
       12
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = E'É mensal? (só se a pessoa perguntar)');

-- ============================================================
-- 01/11/2026: A VOLTA DA BLACK FRIDAY (sazonal, apagar depois de 18/11)
-- Para as amostras no ar sem fechamento. Nada de "promoção de Black":
-- o preço não muda (o lote de R$ 899 de outubro teve uma resposta, e cortar
-- o total confirma que o número é mole). A Black entra como a data em que
-- a loja quer estar no ar: urgência da loja, não do relógio. 18/11 é o
-- último dia para receber as peças e entregar até 26/11 (5 dias úteis, com
-- o feriado de 20/11), véspera da Black de 27/11.
-- Duas versões porque o CRM não registra quem já viu o preço: a A puxa a
-- mensagem 2 normal; a B termina na pergunta que fecha a mensagem do preço.
-- Já aplicado no banco por script; o bloco fica de registro.
-- Ver 6 Diário/leitura-anuncios-2026-11-01 no cofre.
-- ============================================================
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Black Friday: amostra no ar, ainda não viu o preço', 'whatsapp', 'previa',
       E'Oi, {nome}! A vitrine da {empresa} continua no ar:\n\n{link}\n\nSe quiserem ela rodando no número de vocês pra Black Friday, ainda dá tempo: fica pronta em 5 dias úteis depois que vocês me passam as peças. E o aviso do topo vocês mesmos trocam pelo painel, dá pra colocar a oferta de Black sem depender de mim.\n\nQuer que eu te passe como funciona?',
       18
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = E'Black Friday: amostra no ar, ainda não viu o preço');

insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Black Friday: amostra no ar, já viu o preço', 'whatsapp', 'previa',
       E'Oi, {nome}! A vitrine da {empresa} continua no ar:\n\n{link}\n\nLembrei de vocês por causa da Black Friday: se quiserem ela rodando no número da loja até lá, ainda dá tempo. Eu entrego em 5 dias úteis depois que vocês me passam as peças.\n\nQuer que eu já separe a de vocês?',
       19
  from (select distinct owner_id from public.crm_templates) t
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = E'Black Friday: amostra no ar, já viu o preço');

-- ============================================================
-- 03/11/2026: A BLACK VIRA R$ 799 (substitui o bloco de 01/11 acima)
-- O Rafael decidiu que o R$ 799 à vista, último degrau da escada, vira a
-- oferta de Black até 30/11, sempre ao lado do normal (R$ 999, metade na
-- entrada). Caso que causou: a Pantera Sneakers e a Paraíso Perdido pediram
-- condição de Black. Os dois templates de 01/11 trocam de título e de texto;
-- o título novo começa com "Black R$ 799", que o CRM lê como preço visto e
-- como Black enviada (lib/crm/atendimento.ts). A aba Black do Atendimento
-- lista quem tem o passo "Black: ..." (16 lojas marcadas em 03/11).
-- Já aplicado no banco por script; o bloco fica de registro.
-- Regra no cofre: 2 Regras da casa/entrada-199-regra, "A condição de Black".
-- ============================================================
update public.crm_templates
   set titulo = E'Black R$ 799 até 30/11: já viu o preço',
       conteudo = E'Oi, {nome}! 🔥 Fiz uma condição de Black pra quem já tem a amostra pronta, e lembrei de vocês:\n\n{link}\n\nA vitrine da {empresa} no ar no número de vocês por R$ 799 à vista no Pix, em vez de R$ 999. Se preferir dividir, fica o normal: metade pra começar e o resto na entrega.\n\nVale até 30/11. Quer que eu separe a de vocês?'
 where titulo = E'Black Friday: amostra no ar, já viu o preço';

update public.crm_templates
   set titulo = E'Black R$ 799 até 30/11: só a amostra',
       conteudo = E'Oi, {nome}! 🔥 A vitrine da {empresa} continua no ar:\n\n{link}\n\nNesta Black dá pra colocar ela no número de vocês, com o pedido caindo no WhatsApp da loja e um painel no celular pra cadastrar os modelos sozinhos.\n\nAté 30/11, é R$ 799 à vista no Pix, uma vez só, sem mensalidade. Ou R$ 999, com metade pra começar e o resto na entrega.\n\nQuer que eu deixe a de vocês pronta?'
 where titulo = E'Black Friday: amostra no ar, ainda não viu o preço';

-- 03/11/2026, à tarde: o Rafael pediu o texto "mais simples e conversível" e
-- todas as amostras ativas na Black (108 leads: as 16 da manhã e mais 92,
-- fora a Camisaria VIP, que disse não, e a Pantera, já em conversa). A
-- condição normal (R$ 999, metade na entrada) sai do texto porque vai no
-- banner, que o "Mandar mensagem" copia junto (public/assets/crm/black-799.png).
-- Já aplicado no banco por script.
update public.crm_templates
   set conteudo = E'Oi, {nome}! 🔥 Fiz uma condição de Black pra vocês: a vitrine da {empresa} no ar por R$ 799 à vista, em vez de R$ 999.\n\n{link}\n\nVale até 30/11. Bora colocar a de vocês no ar?'
 where titulo = E'Black R$ 799 até 30/11: já viu o preço';

update public.crm_templates
   set conteudo = E'Oi, {nome}! 🔥 A vitrine da {empresa} continua pronta:\n\n{link}\n\nNa Black, ela vai pro ar no WhatsApp de vocês por R$ 799 à vista, sem mensalidade. Vale até 30/11.\n\nQuer que eu coloque a de vocês no ar?'
 where titulo = E'Black R$ 799 até 30/11: só a amostra';

-- 04/11/2026 (pedido do Rafael): os dois textos da Black ficam iguais ao da
-- transmissão comercial do WhatsApp, sem nome (muitos leads só têm o @).
-- JÁ APLICADO no banco em 04/11; fica aqui como registro.
update crm_templates
   set conteudo = E'Oi! 🔥 Fiz uma condição de Black pra vocês: a vitrine que eu montei da loja de vocês vai pro ar por R$ 799 à vista, em vez de R$ 999.\n\n{link}\n\nVale até 30/11.'
 where titulo in (E'Black R$ 799 até 30/11: já viu o preço', E'Black R$ 799 até 30/11: só a amostra');

-- ============================================================
-- 06/11/2026: A ABERTURA FRIA DA LOJA ONLINE
-- O Rafael achou fraco o primeiro contato da prospecção ativa. A sugerida
-- da pesquisa para a Silvana Pelegrini fingia ser cliente ("queria ver as
-- peças antes de passar aí"), o que a regra de 01/10 proíbe. Depois de uma
-- pesquisa (mensagem curta, o motivo dito, um pedido só, uma saída leve), ele
-- escolheu duas aberturas que falam da Loja online e um segundo toque. A
-- amostra só é montada DEPOIS do sim: montar loja para quem não pediu dá
-- trabalho demais. Nenhuma cita caso nem número, porque o checkout ainda não
-- está no ar em loja nenhuma. Ordem 3, 4 e 4: não mexe no índice 0 de cada
-- categoria. Já aplicado no banco por script; o bloco fica de registro.
-- ============================================================
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, v.titulo, 'whatsapp', v.categoria, v.conteudo, v.ordem
  from (select distinct owner_id from public.crm_templates) t
 cross join (values
   ('Loja online: o que eu faço, com saída', 'abertura_fria',
    E'Oi, {saudacao}! Aqui é o Rafael, de Maringá.\nEu faço loja online pra loja como a sua: a cliente escolhe a peça e o tamanho, paga no Pix ou no cartão, e o pedido cai no seu painel.\n\nPosso te mostrar como ficaria com as suas peças? Se não for a hora, tranquilo.',
    3),
   ('Loja online: achei no Google', 'abertura_fria',
    E'Oi, {saudacao}! Achei a sua loja procurando {nicho} em {cidade}.\nEu faço loja online pra cliente pagar direto no site, sem passar pelo direct.\n\nPosso te mostrar como funciona?',
    4),
   ('Loja online: depois do sim, a amostra', 'segundo_toque',
    E'Então deixa eu montar uma amostra com as suas peças, aí você vê como fica antes de decidir.\n\nQual peça mais sai aí? Começo por ela.',
    4)
 ) as v(titulo, categoria, conteudo, ordem)
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = v.titulo);

-- ============================================================
-- 10/11/2026: A VOLTA DEPOIS DO PREÇO
-- A revisão do CRM mediu 98 pessoas que viram o preço, 45 sem nenhum toque
-- depois dele e 93 com a Black de 04/11 sem resposta, com o passo "Black:
-- cobrar a resposta" vencido e nenhum texto para essa volta: o modal sugeria
-- a "Prévia sem resposta: volta com novidade". A regra da casa proíbe
-- cobranças em sequência depois do preço, então é UMA volta, com a saída
-- aberta e um dado de produção no fim. Os títulos começam por "Depois do
-- preço:" e "Depois da Black:" de propósito: é por eles que a fila sabe que
-- a volta saiu (ehVoltaDoPreco em lib/crm/atendimento.ts), e eles NÃO podem
-- começar como um título de preço, senão o relógio reinicia. Textos aprovados
-- pelo Rafael em 10/11. Já aplicado no banco por script; fica de registro.
-- ============================================================
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, v.titulo, 'whatsapp', v.categoria, v.conteudo, v.ordem
  from (select distinct owner_id from public.crm_templates) t
 cross join (values
   ('Depois do preço: uma volta, com a saída', 'previa',
    E'Oi, {nome}! Volto uma vez só pra não virar chateação. A vitrine da {instagram} continua no ar:\n\n{link}\n\nSe não for a hora, me fala sem cerimônia que eu tiro do ar. Se for, os pedidos caem neste número mesmo?',
    20),
   ('Depois da Black: uma volta, com a data', 'previa',
    E'Oi, {nome}! Volto uma vez só: a condição de Black da vitrine da {instagram}, R$ 799 à vista, vale até 30/11.\n\nSe não for a hora, me fala sem cerimônia que eu tiro do ar. Se for, os pedidos caem neste número mesmo?',
    21)
 ) as v(titulo, categoria, conteudo, ordem)
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = v.titulo);

-- ============================================================
-- 10/11/2026: OS TEXTOS DA LOJA ONLINE
-- Quem chegava pelo anúncio da /loja-online recebia a abertura da vitrine
-- ("Você pediu a vitrine grátis"), e não existia entrega, preço nem volta
-- para o degrau de R$ 1.990 + R$ 249,90 por mês. O Rafael pediu opções e
-- aprovou estas, com o nome "Loja online". O preço diz os dois valores de
-- cara: a mensalidade é obrigatória e não pode aparecer depois. Sem caso e
-- sem número de venda, porque o checkout não está no ar em loja nenhuma.
-- Os títulos são lidos pelo código: TITULO_ANUNCIO_LOJA_ONLINE e
-- TITULO_AMOSTRA_LOJA_ONLINE em lib/crm/regras.ts, RESUMOS_DE_PRECO e
-- TITULO_VOLTA_DA_LOJA_ONLINE em lib/crm/atendimento.ts. Renomear aqui pede
-- a mesma troca lá. Já aplicado no banco por script; fica de registro.
-- ============================================================
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, v.titulo, 'whatsapp', v.categoria, v.conteudo, v.ordem
  from (select distinct owner_id from public.crm_templates) t
 cross join (values
   (E'Loja online: chegou pelo anúncio, a amostra', 'abertura_morna',
    E'Fala, {nome}! Aqui é o Rafael, do estúdio. Você pediu a amostra da loja online da {instagram} no anúncio, já abri o perfil de vocês.\n\nMonto com as peças de vocês e te mando até amanhã.\n\nQual peça mais sai aí? Começo por ela.',
    3),
   (E'Loja online: amostra pronta, só o presente', 'previa',
    E'Oi, {nome}! A amostra da loja online da {empresa} ficou pronta, montei com as fotos do Instagram de vocês:\n\n{link}\n\nQual peça eu deixo em primeiro? Por enquanto é uma amostra: pra ela vender no nome de vocês tem um investimento, se fizer sentido te passo como funciona.',
    22),
   (E'Loja online: o preço (só depois que responder)', 'previa',
    E'São dois valores: R$ 1.990 pra montar a loja (Pix ou até 12x no cartão, com os juros do cartão) e R$ 249,90 por mês depois que ela estiver no ar.\n\nO mensal cobre o sistema rodando, o relatório das vendas e o suporte quando precisar.\n\nTe mando a proposta com tudo escrito?',
    23),
   (E'Loja online: quem já tem a vitrine (R$ 991)', 'previa',
    E'Oi, {nome}! Dá pra cliente pagar direto na vitrine da {empresa}: Pix, cartão e frete calculado, sem passar pelo WhatsApp.\n\nComo vocês já têm a vitrine, fica R$ 991 pra ligar, mais R$ 249,90 por mês depois de entregue.\n\nQuer ver como fica na de vocês?',
    24),
   (E'Depois do preço: a amostra da loja online', 'previa',
    E'Oi, {nome}! A amostra da loja online da {empresa} ainda tá no ar:\n\n{link}\n\nDeixo mais uns dias ou pode tirar?',
    25),
   (E'Loja online: por que tem mensalidade? (só se perguntar)', 'objecao',
    E'A vitrine é uma vez só porque o pedido fecha no WhatsApp. Na loja online o pagamento passa pelo site, então tem sistema rodando todo dia. É isso que o mensal paga, junto com o relatório e o suporte.',
    13)
 ) as v(titulo, categoria, conteudo, ordem)
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = v.titulo);

-- ============================================================
-- 10/11/2026: OS TEXTOS "SEM CARA DE IA" E A COBRANÇA
-- O Rafael pediu templates novos "sem parecer IA". Os vícios achados: frase
-- espelhada ("Se não for a hora, X. Se for, Y."), fórmula de vendedor ("sem
-- cerimônia", "prazo fechado e preço fechado", "Prontinho", "consigo te
-- encaixar no calendário deste mês") e explicação comprida numa bolha só.
-- Oito textos trocados (uma ideia por bolha, pergunta fácil no fim) e um
-- novo, a cobrança da parcela, com {saldo} (o Santana devia R$ 400 desde
-- 26/09 e não havia texto). A abertura do anúncio, a entrega da amostra e as
-- duas da Black NÃO mudaram: a leitura de 01/11 mostrou que funcionam.
-- Os textos de antes estão no cofre, em
-- 6 Diário/templates-antes-de-2026-11-10.json. Já aplicado; fica de registro.
-- ============================================================
update public.crm_templates
   set conteudo = E'Oi, {nome}! A vitrine da {instagram} ainda tá no ar, do jeito que te mandei:\n\n{link}\n\nDeixo mais uns dias ou pode tirar?'
 where titulo = E'Depois do preço: uma volta, com a saída';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Só pra não passar batido: a Black da vitrine da {instagram}, R$ 799 à vista, vai até dia 30.\n\nSeguro a de vocês ou pode tirar do ar?'
 where titulo = E'Depois da Black: uma volta, com a data';
update public.crm_templates
   set conteudo = E'Funciona assim: ela vira o site da loja, no nome de vocês. A cliente escolhe a peça e o pedido já chega pronto no WhatsApp da loja.\n\nVem um painel no celular pra vocês mesmos colocarem peça nova e trocarem preço.\n\nFica R$ 999 uma vez só, sem mensalidade. Metade pra começar e o resto na entrega.\n\nQuer que eu já separe a de vocês?'
 where titulo = E'Prévia, mensagem 2: o preço (só depois que responder)';
update public.crm_templates
   set conteudo = E'Entendo, {nome}. No valor eu não consigo mexer, mas na entrada sim: faço R$ 100 pra começar e o resto só quando estiver no ar.\n\nAssim fica melhor pra vocês?'
 where titulo = E'Quando o preço trava';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Conseguiu olhar a proposta da {empresa}?\n\nSe não for pra agora é só me falar, tá tudo certo.'
 where titulo = E'Proposta sem resposta';
update public.crm_templates
   set conteudo = E'Segue o orçamento da vitrine da {empresa}:\n\n[link da proposta]'
 where titulo = E'Enviando a proposta';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Rafael aqui, a gente conversou um tempo atrás sobre o site da {empresa}.\n\nChegaram a fazer ou ficou parado?'
 where titulo = E'Reativar contato antigo (mais de 30 dias)';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Aqui é o Rafael, faço site pra loja aqui em Maringá. Me passaram o contato da {empresa}.\n\nVocês já têm site ou vendem só pelo Instagram?'
 where titulo = E'Chegou por indicação';
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Cobrança da parcela', 'whatsapp', 'proposta', E'Oi, {nome}! Tudo certo com a vitrine aí?\n\nFicou em aberto o restante, {saldo}. Te mando o Pix por aqui?', 13
  from (select distinct owner_id from public.crm_templates) t
 where not exists (select 1 from public.crm_templates x where x.owner_id = t.owner_id and x.titulo = E'Cobrança da parcela');

-- ============================================================
-- 24/11/2026: a entrada volta para R$ 199 nos templates (JÁ RODADO pela API
-- da sessão, este bloco é só o registro). Decisão do Rafael depois da leitura
-- da conta inteira (6 Diário/leitura-anuncios-2026-11-24): com R$ 199 saíram
-- 7 vendas do anúncio, com os 50% nenhum lead novo fechou. O R$ 899 da
-- amostra parada fica R$ 199 + R$ 700.
-- ============================================================
-- update public.crm_templates set conteudo = replace(conteudo, 'Metade pra começar e o resto na entrega.', 'R$ 199 pra começar e o resto na entrega.') where id = 'bb4afc39-72d9-413d-8903-81cdc3363cb2';
-- update public.crm_templates set conteudo = replace(conteudo, 'Fica R$ 450 pra começar e R$ 449 na entrega, no Pix.', 'Fica R$ 199 pra começar e R$ 700 na entrega.') where id = 'ef7a469b-48b9-439a-84ff-931c2bd5118b';
-- update public.crm_templates set conteudo = replace(conteudo, 'metade pra começar', 'R$ 199 pra começar') where id in ('9aaa0bf6-ce51-49c0-81c4-0211a23d38c0','3d705c39-c1ba-41c4-8d2c-78569651d00b','49cb8402-2d65-4424-ab68-b1fb4ae8b80c');

-- ============================================================
-- 25/11/2026: a repaginada dos templates (JÁ RODADO pelo
-- scripts/repaginar-templates-2026-11-25.mjs --gravar; este bloco é o
-- registro, e rodar de novo não muda nada). O Rafael, na entrega da WFS
-- Store: "muito monótono e perguntas que os clientes não respondem". Só o
-- texto de 19 templates: mais curto, uma ideia por parágrafo, a pergunta do
-- fim de sim ou não, o preço abrindo pelos R$ 199 com o total junto, e saem
-- os dois que fingiam ser cliente (proibido desde 06/11). Título, categoria,
-- ordem, valores e condições não mudam. O texto de antes está em
-- supabase/templates-antes-2026-11-25.json (o script tem --voltar).
-- ============================================================
update public.crm_templates
   set conteudo = E'Fala, {nome}! Rafael aqui, do estúdio. Chegou o seu pedido da vitrine grátis da {instagram}, já tô com o perfil aberto.\n\nMonto hoje a prévia do site da loja, com as fotos do Instagram de vocês. De graça.\n\nQual peça mais sai aí? Começo por ela.'
 where titulo = E'Chegou pelo anúncio: quem sou e o que ela pediu';
update public.crm_templates
   set conteudo = E'Fala, {nome}! Rafael aqui, do estúdio. Chegou o seu pedido da vitrine grátis, mas o {instagram} não abriu aqui.\n\nMe manda o @ certo da loja que eu começo hoje?'
 where titulo = E'Chegou pelo anúncio, mas o @ não abriu';
update public.crm_templates
   set conteudo = E'{nome}, olha como ficou a {empresa}:\n\n{link}\n\nÉ uma amostra por enquanto. Ficou com a cara de vocês?'
 where titulo = E'Prévia pronta, mensagem 1: só o presente';
update public.crm_templates
   set conteudo = E'{nome}, olha a amostra da loja online da {empresa}:\n\n{link}\n\nÉ uma amostra por enquanto. Ficou com a cara de vocês?'
 where titulo = E'Loja online: amostra pronta, só o presente';
update public.crm_templates
   set conteudo = E'Pra ela virar o site da loja, no número de vocês, começa com R$ 199 no Pix. Os outros R$ 800 só na entrega. R$ 999 no total, sem mensalidade.\n\nVem com um painel no celular pra vocês mesmos trocarem peça e preço.\n\nTe mando o Pix dos R$ 199?'
 where titulo = E'Prévia, mensagem 2: o preço (só depois que responder)';
update public.crm_templates
   set conteudo = E'Boa! Pra ela ir pro ar no número de vocês: R$ 199 no Pix pra começar e R$ 800 na entrega. R$ 999 no total, sem mensalidade.\n\nTe mando o Pix dos R$ 199?'
 where titulo = E'Quero colocar no ar: o botão da amostra';
update public.crm_templates
   set conteudo = E'Que bom que curtiu! Te explico em duas linhas como ela vai pro número de vocês?'
 where titulo = E'Gostou e não perguntou: o próximo passo';
update public.crm_templates
   set conteudo = E'Consegue, pelo celular: tira a foto, põe nome, preço e numeração, e a peça aparece no site na hora. Acabou um número, é só marcar que ele some.'
 where titulo = E'Eu consigo atualizar? O painel';
update public.crm_templates
   set conteudo = E'Nessa vitrine a compra fecha no WhatsApp: a cliente escolhe a peça e o tamanho, e o pedido chega pronto pra vocês. O pagamento vocês combinam na conversa, como já fazem hoje.'
 where titulo = E'Dá pra comprar direto no site? A compra fecha no WhatsApp';
update public.crm_templates
   set conteudo = E'Deixo pronto pra você só encaminhar:\n\nA vitrine da {empresa}: {link}\nÉ o site da loja: a cliente escolhe a peça e o pedido chega pronto no WhatsApp. Vem com painel pra trocar as peças pelo celular.\nR$ 199 pra começar e R$ 800 na entrega. R$ 999 no total, sem mensalidade.\n\nVocês conseguem conversar até amanhã?'
 where titulo = E'Vou ver com o sócio: o resumo pra encaminhar';
update public.crm_templates
   set conteudo = E'{nome}, {saudacao}! Atualizei a vitrine com o que entrou de novo no feed de vocês, e {topo} tá no topo:\n\n{link}\n\nFaltou alguma peça?'
 where titulo = E'Prévia sem resposta: volta com novidade';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Tô deixando a vitrine da {instagram} pronta pra ligar no número de vocês.\n\nOs pedidos caem neste WhatsApp mesmo?'
 where titulo = E'Disse que ia fazer e sumiu: um dado, sem Pix';
update public.crm_templates
   set conteudo = E'Oi, {nome}! A vitrine da {instagram} continua no ar:\n\n{link}\n\nComo ela já tá montada, consigo fazer por R$ 899 em vez de R$ 999: R$ 199 pra começar e R$ 700 na entrega. Sem mensalidade.\n\nFecho a de vocês, ou posso tirar do ar?'
 where titulo = E'Amostra pronta: condição única R$ 899';
update public.crm_templates
   set conteudo = E'Oi, {saudacao}! Aqui é o Rafael, de Maringá, faço site pra loja. Vi a {empresa} e fiquei com uma dúvida: vocês vendem só pelo direct ou já têm site?'
 where titulo = E'Primeiro toque, só a pergunta';
update public.crm_templates
   set conteudo = E'Entendi! Então posso montar uma prévia do site da {empresa} com as fotos de vocês, de graça, pra você ver como fica antes de decidir qualquer coisa.\n\nQuer?'
 where titulo = E'Segundo toque, depois que responder';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Vi que você passou por aqui. Eu monto a prévia do site da loja de graça, com as fotos do Instagram.\n\nQuer ver como ficaria a {empresa}?'
 where titulo = E'Depois de curtir ou comentar';
update public.crm_templates
   set conteudo = E'{nome}, {saudacao}! Acho que te peguei na correria. Era só isto: posso montar a prévia do site da {empresa}, de graça, pra você ver?'
 where titulo = E'Retorno 1, a hora ruim (2 a 3 dias)';
update public.crm_templates
   set conteudo = E'{nome}, última por aqui. Olha uma loja que eu fiz, pra você ver o tipo de coisa:\n\n[link]\n\nSe um dia quiser uma assim pra {empresa}, é só me chamar.'
 where titulo = E'Retorno 2, mostra em vez de pedir (4 a 6 dias)';
update public.crm_templates
   set conteudo = E'{nome}, {saudacao}. Vou parar de te chamar pra não virar chateação. Se um dia a {empresa} precisar de site, é só me mandar mensagem aqui.\n\nSucesso aí!'
 where titulo = E'Retorno 3, a saída honrosa (8 a 10 dias)';

-- ============================================================
-- 25/11/2026, a segunda leva da repaginada (JÁ RODADO pelo mesmo script):
-- o Rafael pediu "todos os templates", e entraram os 22 que tinham ficado de
-- fora (o frio, a Loja online, as objeções, a Black, a proposta e a cobrança).
-- Só a forma. A última linha conserta a amostra de R$ 899 da primeira leva,
-- que tinha perdido o "em até 12x no cartão (com os juros do cartão)": o
-- script agora compara os valores, datas, parcelas e prazos do texto de
-- antes com o novo e avisa o que saiu ou entrou.
-- ============================================================
update public.crm_templates
   set conteudo = E'Oi, {nome}! A vitrine da {instagram} continua no ar:\n\n{link}\n\nComo ela já tá montada, consigo fazer por R$ 899 em vez de R$ 999: R$ 199 pra começar e R$ 700 na entrega, ou em até 12x no cartão (com os juros do cartão). Sem mensalidade.\n\nFecho a de vocês, ou posso tirar do ar?'
 where titulo = E'Amostra pronta: condição única R$ 899';
update public.crm_templates
   set conteudo = E'Oi, {saudacao}! Aqui é o Rafael, faço vitrine digital pra loja. Achei a {empresa} no Google.\n\nMonto de graça uma prévia do site de vocês: os aparelhos com foto e preço, e o pedido caindo no WhatsApp da loja.\n\nPosso montar?'
 where titulo = E'Loja de celular: direto na prévia';
update public.crm_templates
   set conteudo = E'Oi, {saudacao}! Aqui é o Rafael, de Maringá. Eu faço loja online pra loja como a sua: a cliente escolhe a peça, paga no Pix ou no cartão, e o pedido cai no seu painel.\n\nTe mostro como ficaria com as suas peças? Se não for a hora, tranquilo.'
 where titulo = E'Loja online: o que eu faço, com saída';
update public.crm_templates
   set conteudo = E'Oi, {saudacao}! Achei a sua loja procurando {nicho} em {cidade}.\n\nEu faço loja online pra cliente pagar direto no site, sem passar pelo direct.\n\nTe mostro como funciona?'
 where titulo = E'Loja online: achei no Google';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Aqui é o Rafael, de Maringá, faço site pra loja. Me passaram o contato da {empresa}.\n\nVocês já têm site?'
 where titulo = E'Chegou por indicação';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Rafael aqui, a gente conversou um tempo atrás sobre o site da {empresa}.\n\nAinda faz sentido pra vocês?'
 where titulo = E'Reativar contato antigo (mais de 30 dias)';
update public.crm_templates
   set conteudo = E'Fala, {nome}! Rafael aqui, do estúdio. Chegou o seu pedido da amostra da loja online da {instagram}, já tô com o perfil aberto.\n\nMonto com as peças de vocês e te mando até amanhã.\n\nQual peça mais sai aí? Começo por ela.'
 where titulo = E'Loja online: chegou pelo anúncio, a amostra';
update public.crm_templates
   set conteudo = E'Fechou! Vou montar uma amostra com as suas peças, pra você ver como fica antes de decidir.\n\nQual peça mais sai aí? Começo por ela.'
 where titulo = E'Loja online: depois do sim, a amostra';
update public.crm_templates
   set conteudo = E'São dois valores: R$ 1.990 pra montar a loja, no Pix ou em até 12x no cartão (com os juros do cartão), e R$ 249,90 por mês depois que ela estiver no ar.\n\nO mensal cobre o sistema, o relatório das vendas e o suporte.\n\nTe mando a proposta com tudo escrito?'
 where titulo = E'Loja online: o preço (só depois que responder)';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Dá pra cliente pagar direto na vitrine da {empresa}: Pix, cartão e frete calculado, sem passar pelo WhatsApp.\n\nComo vocês já têm a vitrine, são R$ 991 pra ligar e R$ 249,90 por mês depois de entregue.\n\nQuer ver como fica na de vocês?'
 where titulo = E'Loja online: quem já tem a vitrine (R$ 991)';
update public.crm_templates
   set conteudo = E'Oi, {nome}! A amostra da loja online da {empresa} ainda tá no ar:\n\n{link}\n\nDeixo mais uns dias ou posso tirar?'
 where titulo = E'Depois do preço: a amostra da loja online';
update public.crm_templates
   set conteudo = E'A vitrine é uma vez só porque o pedido fecha no WhatsApp. Na loja online o pagamento passa pelo site, então tem sistema rodando todo dia.\n\nO mensal paga isso, mais o relatório e o suporte.'
 where titulo = E'Loja online: por que tem mensalidade? (só se perguntar)';
update public.crm_templates
   set conteudo = E'Entendo, {nome}. No valor eu não mexo, mas na entrada sim: R$ 100 pra começar e o resto só quando estiver no ar.\n\nAssim dá?'
 where titulo = E'Quando o preço trava';
update public.crm_templates
   set conteudo = E'{nome}, consigo 10% de desconto por [o motivo deste caso]: R$ 899 em vez de R$ 999, uma vez só, sem mensalidade. R$ 199 pra começar e R$ 700 na entrega.\n\nO resto não muda: o pedido no seu WhatsApp e o painel pra trocar preço e foto.\n\nFecho assim?'
 where titulo = E'Desconto de 10% (escreva o motivo deste caso)';
update public.crm_templates
   set conteudo = E'{nome}, a menor condição que eu faço: R$ 799 à vista no Pix, em vez dos R$ 999. Ela só existe porque o pagamento vem inteiro na frente.\n\nO resto fica igual: pronta em 5 dias úteis, com o pedido no seu WhatsApp e o painel pra trocar preço e foto.\n\nTe mando o Pix?'
 where titulo = E'Último recurso: R$ 799 à vista no Pix';
update public.crm_templates
   set conteudo = E'Não é mensal: paga uma vez e acabou.\n\nO único custo à parte é o domínio, o endereço .com.br: R$ 40 por ano no registro.br, no seu nome.'
 where titulo = E'É mensal? (só se a pessoa perguntar)';
update public.crm_templates
   set conteudo = E'Oi, {nome}! A vitrine da {instagram} ainda tá no ar:\n\n{link}\n\nDeixo mais uns dias ou posso tirar?'
 where titulo = E'Depois do preço: uma volta, com a saída';
update public.crm_templates
   set conteudo = E'Oi, {nome}! A Black da vitrine da {instagram}, R$ 799 à vista, vai até dia 30.\n\nSeguro a de vocês ou posso tirar do ar?'
 where titulo = E'Depois da Black: uma volta, com a data';
update public.crm_templates
   set conteudo = E'Oi! 🔥 Condição de Black pra vocês: a vitrine que eu montei da loja vai pro ar por R$ 799 à vista, em vez de R$ 999.\n\n{link}\n\nVale até 30/11. Seguro a de vocês?'
 where titulo = E'Black R$ 799 até 30/11: só a amostra';
update public.crm_templates
   set conteudo = E'Oi! 🔥 Lembra da vitrine que eu montei pra vocês? Na Black ela vai pro ar por R$ 799 à vista, em vez de R$ 999.\n\n{link}\n\nVale até 30/11. Seguro a de vocês?'
 where titulo = E'Black R$ 799 até 30/11: já viu o preço';
update public.crm_templates
   set conteudo = E'Aqui o orçamento da vitrine da {empresa}, com tudo escrito:\n\n[link da proposta]'
 where titulo = E'Enviando a proposta';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Conseguiu ver a proposta da {empresa}?\n\nSe não for pra agora, me fala sem cerimônia.'
 where titulo = E'Proposta sem resposta';
update public.crm_templates
   set conteudo = E'Oi, {nome}! Tudo certo com a vitrine aí?\n\nFalta só o restante, {saldo}. Te mando o Pix por aqui?'
 where titulo = E'Cobrança da parcela';

-- ============================================================
-- 26/11/2026: a saudação na abertura (JÁ RODADO pelo
-- scripts/saudacao-na-abertura-2026-11-26.mjs --gravar; este bloco é o
-- registro). O Rafael: "começar com o bom dia, boa tarde ou boa noite, tudo
-- bem? antes do Rafael aqui, é mais acolhedor". Os 8 templates em que o
-- Rafael se apresenta abrem por {Saudacao} (a hora de Maringá no envio, nunca
-- escrita por extenso). Sem nome de gente: "Boa tarde, tudo bem? Rafael aqui".
-- O texto de antes está em supabase/templates-antes-2026-11-26.json.
-- ============================================================
update public.crm_templates set conteudo = regexp_replace(conteudo, '^(Fala|Oi), \{nome\}! (Rafael aqui|Aqui é o Rafael)', '{Saudacao}, {nome}, tudo bem? \2') where conteudo ~ '^(Fala|Oi), \{nome\}! (Rafael aqui|Aqui é o Rafael)';
update public.crm_templates set conteudo = regexp_replace(conteudo, '^Oi, \{saudacao\}! (Aqui é o Rafael)', '{Saudacao}, tudo bem? \1') where conteudo ~ '^Oi, \{saudacao\}! Aqui é o Rafael';

-- ============================================================
-- 30/11/2026: os argumentos com reforço e a trilha de três voltas (JÁ RODADO
-- pelo scripts/argumentos-com-reforco-2026-11-30.mjs --gravar; este bloco é o
-- registro). O Rafael: "os argumentos são muito diretos e sem reforço". A
-- volta única depois do preço vira três (lib/crm/atendimento.ts,
-- VOLTAS_DO_PRECO), cada uma com um argumento. Os R$ 69 são o plano Essencial
-- da Nuvemshop no mensal, conferidos em 30/11/2026. O texto de antes está em
-- supabase/templates-antes-2026-11-30.json.
-- ============================================================
update public.crm_templates
   set titulo = E'Depois do preço: volta 1, a hospedagem', conteudo = E'Oi, {nome}! Uma coisa que eu não te contei: a hospedagem da vitrine fica por minha conta.\n\nNa Nuvemshop, o plano pago mais barato é R$ 69 por mês, R$ 828 no ano. Aqui é uma vez só, sem mensalidade.\n\n{link}\n\nDeixo a de vocês no ar?'
 where titulo = E'Depois do preço: uma volta, com a saída';
update public.crm_templates
   set conteudo = E'Pra ela virar o site da loja, no número de vocês, começa com R$ 199 no Pix. Os outros R$ 800 só na entrega. R$ 999 no total, sem mensalidade.\n\nO cliente escolhe a peça e o tamanho, e o pedido chega pronto no WhatsApp de vocês. E vem um painel no celular pra trocarem peça e preço sozinhos.\n\nTe mando o Pix dos R$ 199?'
 where titulo = E'Prévia, mensagem 2: o preço (só depois que responder)';
update public.crm_templates
   set conteudo = E'Não é mensal: paga uma vez e acabou. A hospedagem fica por minha conta.\n\nPra comparar: na Nuvemshop, o plano pago mais barato é R$ 69 por mês. Em um ano são R$ 828.\n\nO único custo à parte é o domínio, o endereço .com.br: R$ 40 por ano no registro.br, no seu nome.'
 where titulo = E'É mensal? (só se a pessoa perguntar)';
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Depois do preço: volta 2, o painel', 'whatsapp', 'previa', E'{nome}, olha como funciona o painel que vem com a vitrine:\n\nChegou modelo novo, você tira a foto, põe o preço e ele já está no site. Sem depender de mim.\n\nFica fácil pra vocês?', 26
  from (select distinct owner_id from public.crm_templates) t
 where not exists (select 1 from public.crm_templates x where x.owner_id = t.owner_id and x.titulo = E'Depois do preço: volta 2, o painel');
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, E'Depois do preço: volta 3, uma loja no ar', 'whatsapp', 'previa', E'Oi, {nome}! Essa é a da Japa Modas, de Ribeirão Preto, que eu entreguei e já está no ar:\n\nhttps://www.japamodasurf.com.br\n\nA de vocês fica do mesmo jeito. Se não for a hora, me fala sem cerimônia que eu tiro do ar. Se for, os pedidos caem neste número?', 27
  from (select distinct owner_id from public.crm_templates) t
 where not exists (select 1 from public.crm_templates x where x.owner_id = t.owner_id and x.titulo = E'Depois do preço: volta 3, uma loja no ar');

-- ============================================================
-- 30/11/2026: OS COMPROMISSOS DA AGENDA (JÁ RODADO em 30/11; este bloco é o
-- registro). ATENÇÃO: foi rodado junto com o ARQUIVO INTEIRO, e as sementes e
-- migrações antigas repetiram: a ordem de 25 templates voltou a números
-- antigos, entraram duplicados e os 2 outros usuários ganharam 40 templates
-- cada. Consertado pelo scripts/consertar-templates-2026-11-30.mjs. NUNCA
-- rodar este arquivo inteiro: só o bloco novo.
--
-- A agenda do CEO (/crm/agenda) junta sozinha o que já tem data no CRM: os
-- retornos, as parcelas, os prazos de entrega, as despesas e os posts. Esta
-- tabela guarda só o que o Rafael anota à mão: reunião, gravação, palestra.
-- O padrão de todas as outras: uma linha por dono, e o RLS só deixa o dono
-- ver e mexer. Sem esta tabela, a agenda funciona e avisa que falta rodar.
-- ============================================================
create table if not exists public.crm_compromissos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null check (length(btrim(titulo)) between 1 and 120),
  dia date not null,
  hora time,
  notas text check (notas is null or length(notas) <= 600),
  created_at timestamptz not null default now()
);
create index if not exists crm_compromissos_dia_idx on public.crm_compromissos (owner_id, dia);
alter table public.crm_compromissos enable row level security;
drop policy if exists crm_compromissos_dono on public.crm_compromissos;
create policy crm_compromissos_dono on public.crm_compromissos
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
grant select, insert, update, delete on public.crm_compromissos to authenticated;

-- A conferência: tem que sair UMA linha, com rowsecurity = true.
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'crm_compromissos';

-- ============================================================
-- 07/12/2026: O TOM DAS VOLTAS (só o `conteudo`, rodado por script)
-- Quatro templates terminavam em pergunta de fechamento ("os pedidos caem
-- neste número?", "Deixo a de vocês no ar?", "tiro do ar"). O Rafael: "tá
-- muito direto, as pessoas não gostam de fechar assim". Reescritos no tom
-- das 13 voltas aprovadas em 07/12: saudação, sem pedir decisão, porta
-- aberta. A conta da Nuvemshop saiu da volta 1 (fica no "É mensal?").
--   "Depois do preço: volta 1, a hospedagem"
--   "Depois do preço: volta 2, o painel"
--   "Depois do preço: volta 3, uma loja no ar"
--   "Disse que ia fazer e sumiu: um dado, sem Pix"
-- Script: scripts/tom-das-voltas-2026-12-07.mjs (tem --voltar). O texto de
-- antes: supabase/templates-antes-2026-12-07-tom.json.
-- No mesmo dia: o preço da Nuvemshop no "É mensal?" e na volta 1 passou de
-- R$ 69/R$ 828 para R$ 79/R$ 948 (o antes em supabase/templates-antes-2026-12-07.json).
-- ============================================================

-- ============================================================
-- 14/12/2026: A ABERTURA DO ATACADO
-- O garimpo do dia trouxe 23 atacados e distribuidoras, segmento que o
-- estúdio nunca tinha abordado, e a escada sugeria a eles o texto de varejo
-- ("a cliente escolhe a peça, paga no Pix ou no cartão"). O Rafael leu três
-- aberturas e aprovou a segunda; pediu "loja online" no lugar de "catálogo
-- online". Quem compra é o lojista, que monta o pedido, e ele chega pronto no
-- WhatsApp. Sem preço, sem link e sem prazo; a amostra só depois do sim. Não
-- promete pedido mínimo, grade nem preço escondido. Os títulos começam por
-- "Atacado:" de propósito: é por eles que a escada escolhe (TITULO_ATACADO em
-- lib/crm/regras.ts) e que o modal os esconde de quem não é atacado. Ordem 5
-- e 5: não mexe no índice 0 de cada categoria.
-- ============================================================
insert into public.crm_templates (owner_id, titulo, canal, categoria, conteudo, ordem)
select t.owner_id, v.titulo, 'whatsapp', v.categoria, v.conteudo, v.ordem
  from (select distinct owner_id from public.crm_templates) t
 cross join (values
   ('Atacado: o que eu faço, com saída', 'abertura_fria',
    E'{Saudacao}, tudo bem? Aqui é o Rafael, de Maringá. Eu faço loja online pra atacado: o lojista vê os produtos com foto e preço, monta o pedido, e ele chega pronto no seu WhatsApp.\n\nTe mostro como ficaria com os seus produtos? Se não for a hora, tranquilo.',
    5),
   ('Atacado: depois do sim, a amostra', 'segundo_toque',
    E'Fechou! Vou montar uma amostra com os seus produtos, pra você ver como fica antes de decidir.\n\nQual linha mais sai pro lojista? Começo por ela.',
    5)
 ) as v(titulo, categoria, conteudo, ordem)
 where not exists (
   select 1 from public.crm_templates x
    where x.owner_id = t.owner_id and x.titulo = v.titulo);
