/* Cópia de segurança semanal da planilha de um app (Better Every Day, Finanças do Casal ou Mon Quotidien).

   Como instalar (uma vez, no computador):
   1) Abra o projeto do Apps Script do app e crie um arquivo chamado Backup. Cole tudo isto.
   2) Se o script NÃO estiver preso à planilha (Extensões > Apps Script dentro dela),
      crie em Configurações do projeto > Propriedades do script a propriedade BACKUP_PLANILHA_ID
      com o código da planilha (o trecho entre /d/ e /edit no endereço dela).
   3) Escolha a função instalarBackupSemanal, clique em Executar e autorize o acesso ao Drive.
   Pronto: todo domingo, por volta das 3h, sai uma cópia na pasta "Backups do app" do seu Drive.
   Ficam as 8 cópias mais novas; as mais velhas vão para a lixeira do Drive (dá para recuperar por 30 dias).
   Não precisa publicar nova versão do Web App: o gatilho roda sozinho. */

var BACKUP_PASTA = 'Backups do app';
var BACKUP_MANTER = 8;

function fazerBackup() {
  var id = PropertiesService.getScriptProperties().getProperty('BACKUP_PLANILHA_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Crie a propriedade BACKUP_PLANILHA_ID com o código da planilha.');
  var pastas = DriveApp.getFoldersByName(BACKUP_PASTA);
  var pasta = pastas.hasNext() ? pastas.next() : DriveApp.createFolder(BACKUP_PASTA);
  var data = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'yyyy-MM-dd');
  var prefixo = ss.getName() + ' - backup ';
  DriveApp.getFileById(ss.getId()).makeCopy(prefixo + data, pasta);
  var copias = [], it = pasta.getFiles();
  while (it.hasNext()) { var f = it.next(); if (f.getName().indexOf(prefixo) === 0) copias.push(f); }
  copias.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated(); });
  copias.slice(BACKUP_MANTER).forEach(function (f) { f.setTrashed(true); });
  Logger.log('Backup feito: ' + prefixo + data + ' (' + Math.min(copias.length, BACKUP_MANTER) + ' cópias guardadas)');
}

function instalarBackupSemanal() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'fazerBackup') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('fazerBackup').timeBased().everyWeeks(1)
    .onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(3).inTimezone('America/Sao_Paulo').create();
  fazerBackup();
}
