// Junta os módulos do boneco 3D (rig, corpo, animação e exercícios) num arquivo só para o navegador.
// Uso: node fontes/avatar/build.js  ->  gera bed/avatar/bed3d.js
'use strict';
const fs = require('fs'), path = require('path');
const dir = __dirname, out = path.join(dir, '..', '..', 'bed', 'avatar', 'bed3d.js');
const mods = ['rig', 'body', 'anim', 'ex/lib', 'ex/treino-helpers', 'ex/alongamento', 'ex/treino', 'ex/luta', 'ex/pilates', 'ex/index'];
let s = `// Gerado por fontes/avatar/build.js. Não edite aqui: edite os arquivos em fontes/avatar e rode o build.
(function () {
'use strict';
const DEF = {}, CACHE = {};
function resolve(from, spec) {
  const base = from.split('/').slice(0, -1);
  for (const part of spec.split('/')) { if (part === '..') base.pop(); else if (part !== '.') base.push(part); }
  const k = base.join('/');
  return DEF[k] ? k : k + '/index';
}
function load(name) {
  if (CACHE[name]) return CACHE[name].exports;
  const module = { exports: {} }; CACHE[name] = module;
  DEF[name](spec => load(resolve(name, spec)), module, module.exports);
  return module.exports;
}
`;
for (const m of mods) s += `DEF['${m}'] = function (require, module, exports) {\n${fs.readFileSync(path.join(dir, m + '.js'), 'utf8')}\n};\n`;
s += `let pronto = null;
window.BED3D = { get() { return pronto || (pronto = { rig: load('rig'), body: load('body'), anim: load('anim'), lib: load('ex/lib'), ex: load('ex/index') }); } };
})();
`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, s);
console.log('ok', out, s.length);
