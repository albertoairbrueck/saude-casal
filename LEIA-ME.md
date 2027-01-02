# Site do escritório (código)

Site aberto (início, projetos, notícias, ideias, sobre e contato) + **área do cliente** com cadastro que você aprova,
pedidos, envio de arquivos (PDF, DWG, DXF, RVT, IFC, DOC, XLS...), entregas, datas, histórico, versões R00/R01
e compactação automática. **Nada é apagado.**

Estado: versão de teste com dados de exemplo. Enquanto `SUPABASE_URL` estiver vazio em `assets/js/config.js`,
a área do cliente roda em **modo demonstração** (dados só no navegador). Nada foi publicado nem contratado.

## Pastas
| Caminho | O que é |
|---|---|
| `index.html`, `projetos.html`, `noticias.html`, `ideias.html`, `sobre.html` | páginas abertas |
| `conteudo/*.json` | textos das notícias, projetos e ideias (editar aqui para publicar um post) |
| `assets/js/config.js` | nome, contatos e endereços dos serviços: **único arquivo para trocar o nome provisório** |
| `cliente/` | área do cliente (telas) |
| `assets/js/dados.js` | demonstração ou Supabase, mesma interface |
| `assets/js/compactar.js` | gzip no navegador; só guarda compactado se ficar 10% menor; SHA-256 do original |
| `supabase/schema.sql` | banco, regras de acesso (RLS), versões e histórico; bloqueia apagar |
| `worker/` | Worker do Cloudflare que guarda os arquivos no R2 (até 100 MB por envio no plano grátis) |
| `testes/testar.mjs` | 18 testes sem navegador: `node testes/testar.mjs` |

## Como publicar um post (notícia, projeto ou ideia)
Acrescente um bloco no arquivo de `conteudo/` com `id` (sem espaços), `data` (AAAA-MM-DD), `titulo`, `resumo`
e `corpo` (parágrafos separados por uma linha em branco). Projeto de cliente só com autorização escrita
(Código de Ética do CONFEA, art. 9º, III, b). Antes do registro no CREA, nada de oferecer projeto em seu nome.

## No computador, a partir de 12/01 (cada passo que cria conta ou publica espera o seu sim)
1. **Testar local:** na pasta do site, `npx http-server -c-1` e abrir `http://localhost:8080`.
2. **Supabase (grátis):** criar o projeto, colar `supabase/schema.sql` no SQL Editor e rodar.
   Em Authentication, ligar confirmação de e-mail. Copiar a URL e a chave `anon` para `config.js`.
3. **Cloudflare R2 (10 GB grátis):** criar o bucket `escritorio-arquivos` e, se quiser, a trava de retenção
   (Bucket lock) para ninguém apagar. Na pasta `worker/`, preencher `wrangler.toml` e rodar `npx wrangler deploy`.
   Copiar o endereço do Worker para `ARQUIVOS_URL` em `config.js`.
4. **Sua conta de escritório:** criar o cadastro pelo próprio site e rodar no SQL Editor a linha do fim do `schema.sql`.
5. **Publicar:** repositório próprio no GitHub + GitHub Pages, e depois o domínio (Registro.br).

## Ferramentas para deixar o visual melhor (Claude Code, no PC)
Hallmark, Hairline, Unslop, Astryx e 21st (anotadas no plano do site). O código usa só HTML, CSS e JS,
sem etapa de build, para essas ferramentas e você conseguirem mexer direto.
