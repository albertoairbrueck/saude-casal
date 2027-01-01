# Plano de emergência dos apps (vazamento, invasão ou app fora do ar)

Vale para Better Every Day, Finanças do Casal e Mon Quotidien, que guardam dados numa planilha do Google.
Ler e Escrever e Mots & Words não guardam dados fora do celular: para eles, só a parte 4 se aplica.

## 1. Nos primeiros 30 minutos: fechar a porta
1. Troque a senha da conta Google dona da planilha e ative a verificação em duas etapas, se não estiver ativa.
2. Troque as senhas ou chaves do app:
   - Better Every Day: apague e recrie CHAVE_Alberto e CHAVE_Marjory nas Propriedades do script.
   - Mon Quotidien: rode apagarSenhaAlberto e apagarSenhaMarjory; cada um cria senha nova no app.
   - Finanças do Casal: troque a senha no servidor.
3. Se suspeitar que o endereço do Web App vazou, faça uma implantação nova (Implantar > Nova implantação),
   arquive a antiga e cole o endereço novo no app.
4. Se a chave do Gemini vazou, apague-a no Google AI Studio e crie outra.

## 2. Na primeira hora: entender o que aconteceu
1. Apps Script > Execuções: veja quem chamou o script, quando e com que erro.
2. Planilha > Arquivo > Histórico de versões: veja o que foi mudado ou apagado.
3. Google Conta > Segurança > Seus dispositivos e atividade recente.
4. Anote tudo (data, hora, o que viu) num arquivo "Registro de incidentes". Guarde esse registro por pelo menos 5 anos.

## 3. Recuperar
1. Se dados foram apagados ou alterados: restaure pela versão anterior da planilha ou pela cópia da pasta "Backups do app".
2. Teste o app com as senhas novas antes de avisar que voltou.

## 4. Avisar (LGPD)
- Se o incidente puder causar risco ou dano relevante e envolver dado sensível (saúde, ciclo), financeiro
  ou de senha, avise a ANPD e as pessoas afetadas em até 3 dias úteis (Resolução CD/ANPD nº 15/2024;
  agentes de pequeno porte têm o dobro do prazo). A comunicação à ANPD é feita pelo site gov.br da ANPD.
- O aviso às pessoas diz: o que aconteceu, quais dados, o que já foi feito e o que elas podem fazer.
- Com app na Play Store: se precisar tirar o app do ar, use Play Console > o app > Configuração > Avançadas > Disponibilidade.
- App com problema de funcionamento: como os apps abrem o site, a correção publicada no GitHub chega a todos na hora.

## 5. Depois
- Corrija a causa, rode de novo a lista de 40 itens e anote o que mudou.
