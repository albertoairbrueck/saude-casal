// Configuração do site. Troque só aqui: o resto do site lê destes campos.
// Enquanto SUPABASE_URL estiver vazio, a área do cliente roda em MODO DEMONSTRAÇÃO:
// os dados ficam só neste navegador e nada vai para a internet.
window.SITE = {
  nome: 'Escritório Exemplo',            // nome provisório: troque quando escolher o nome final
  slogan: 'Projetos hidrossanitários em BIM',
  cidade: 'Curitiba, PR',
  responsavel: 'Alberto',                // depois do registro: 'Eng. Civil Alberto ... · CREA-PR nº ...'
  registro: '',                          // ex.: 'CREA-PR nº 000000/D' (deixe vazio até ter o registro)
  email: 'contato@exemplo.com.br',       // provisório
  whatsapp: '',                          // ex.: '5541999999999' (só números)
  instagram: '',                         // ex.: 'escritorioexemplo'
  linkedin: '',                          // ex.: 'https://www.linkedin.com/in/...'
  SUPABASE_URL: '',                      // ex.: 'https://xxxx.supabase.co'
  SUPABASE_ANON: '',                     // chave pública "anon" do Supabase (pode ficar no site)
  ARQUIVOS_URL: ''                       // endereço do Worker do Cloudflare que guarda os arquivos no R2
};
