// Compactação dos arquivos antes de guardar (economiza espaço no armazenamento).
// Regra: tenta gzip em todo arquivo que não seja de um tipo já compactado; só guarda compactado
// se ficar pelo menos 10% menor. O SHA-256 é sempre do arquivo ORIGINAL, para conferir na volta.
(function (g) {
  const JA_COMPACTADOS = ['pdf', 'docx', 'xlsx', 'pptx', 'zip', 'rar', '7z', 'gz', 'jpg', 'jpeg', 'png', 'webp', 'mp4', 'ifczip'];
  const GANHO_MINIMO = 0.10;
  const ext = nome => (String(nome).toLowerCase().match(/\.([a-z0-9]+)$/) || [, ''])[1];
  async function sha256(buf) {
    const h = await crypto.subtle.digest('SHA-256', buf);
    return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  async function passar(buf, stream) {
    return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(stream)).arrayBuffer());
  }
  // Devolve { dados: Uint8Array, compactado, tamanhoOriginal, tamanhoGuardado, sha256 }
  async function preparar(nome, conteudo) {
    const original = new Uint8Array(conteudo instanceof ArrayBuffer ? conteudo : await new Response(conteudo).arrayBuffer());
    const hash = await sha256(original);
    let dados = original, compactado = false;
    if (!JA_COMPACTADOS.includes(ext(nome)) && original.length > 512 && typeof CompressionStream !== 'undefined') {
      const gz = await passar(original, new CompressionStream('gzip'));
      if (gz.length <= original.length * (1 - GANHO_MINIMO)) { dados = gz; compactado = true; }
    }
    return { dados, compactado, tamanhoOriginal: original.length, tamanhoGuardado: dados.length, sha256: hash };
  }
  // Volta ao arquivo original e confere o SHA-256. Lança erro se não bater.
  async function abrir(dados, compactado, hashEsperado) {
    const bytes = new Uint8Array(dados instanceof ArrayBuffer ? dados : await new Response(dados).arrayBuffer());
    const original = compactado ? await passar(bytes, new DecompressionStream('gzip')) : bytes;
    if (hashEsperado && await sha256(original) !== hashEsperado) throw new Error('o arquivo baixado não confere com o original');
    return original;
  }
  const tamanho = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1).replace('.', ',') + ' KB' : (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
  g.Compactar = { preparar, abrir, sha256, tamanho, ext };
})(typeof window !== 'undefined' ? window : globalThis);
