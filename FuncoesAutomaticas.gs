/**
 * Preenche a Coluna C (UG) na aba INVENTARIO_BENS buscando
 * a correspondência da Coluna D (UA) na aba ORGANOGRAMA.
 */
function preencherUgNoInventario() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Mapeia UA -> UG a partir da aba ORGANOGRAMA
  var sheetOrg = ss.getSheetByName("ORGANOGRAMA");
  if (!sheetOrg) {
    Logger.log("Aba ORGANOGRAMA não encontrada.");
    return;
  }

  var dataOrg = sheetOrg.getDataRange().getValues();
  var mapaUaUg = {};

  // Pula o cabeçalho (linha 1)
  for (var i = 1; i < dataOrg.length; i++) {
    var codUa = String(dataOrg[i][0] || '').trim(); // Coluna A (UA)
    var codUg = String(dataOrg[i][3] || '').trim(); // Coluna D (UG)

    if (codUa) {
      mapaUaUg[codUa] = codUg;
    }
  }

  // 2. Atualiza a coluna C da aba INVENTARIO_BENS
  var sheetInv = ss.getSheetByName("INVENTARIO_BENS");
  if (!sheetInv) {
    Logger.log("Aba INVENTARIO_BENS não encontrada.");
    return;
  }

  var lastRow = sheetInv.getLastRow();
  if (lastRow <= 1) return; // Retorna se houver apenas o cabeçalho

  // Pega da linha 2 até o fim, pegando as Colunas C (UG) e D (UA)
  var rangeInv = sheetInv.getRange(2, 3, lastRow - 1, 2);
  var valuesInv = rangeInv.getValues();

  var colunaUgAtualizada = [];

  for (var j = 0; j < valuesInv.length; j++) {
    var ugAtual = valuesInv[j][0];                       // Coluna C
    var codUaInv = String(valuesInv[j][1] || '').trim(); // Coluna D

    // Se a UA existir no mapa do Organograma, atualiza. Senão, preserva o valor atual.
    if (mapaUaUg[codUaInv]) {
      colunaUgAtualizada.push([mapaUaUg[codUaInv]]);
    } else {
      colunaUgAtualizada.push([ugAtual]);
    }
  }

  // 3. Grava o resultado na Coluna C (UG) de uma só vez (linha 2 em diante)
  if (colunaUgAtualizada.length > 0) {
    sheetInv.getRange(2, 3, colunaUgAtualizada.length, 1).setValues(colunaUgAtualizada);
  }
}

/**
 * Rotina diária (Acionador/Trigger) para preenchimento automático da Coluna T.
 * Regra 1: 10 dígitos numéricos (ignorando símbolos) iniciados por ano >= 2015.
 * Regra 2: Dígitos separados por '/' ou '-', seguidos de ano de 4 dígitos entre 1990 e 2015.
 */
function converterTombosAutomaticamente(ss) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (e) {
    Logger.log("Execução adiada: planilha ocupada no momento.");
    return;
  }

  try {
    // Evita erro caso o Acionador de tempo envie o objeto de evento 'e' no parâmetro
    if (!ss || typeof ss.getSheetByName !== 'function') {
      ss = (typeof obterPlanilhaBolsista_ === 'function')
        ? obterPlanilhaBolsista_()
        : SpreadsheetApp.getActiveSpreadsheet();
    }

    var nomeAba = (typeof NOME_ABA_INVENTARIO !== 'undefined') ? NOME_ABA_INVENTARIO : "INVENTARIO_BENS";
    var sheet = ss.getSheetByName(nomeAba);
    if (!sheet) return;

    var lastRow = sheet.getLastRow();
    if (lastRow < 2) return;

    // Usa getDisplayValues() para preservar zeros à esquerda e evitar conversão automática de datas
    var data = sheet.getRange(2, 1, lastRow - 1, 20).getDisplayValues();
    var alterou = false;
    var totalConvertidos = 0;

    for (var i = 0; i < data.length; i++) {
      var tomboOriginal = String(data[i][6] || '').trim();         // Coluna G (índice 6)
      var tomboConvertidoAtual = String(data[i][19] || '').trim(); // Coluna T (índice 19)

      // Ignora se Coluna G estiver vazia/traço ou se Coluna T já estiver preenchida
      if (!tomboOriginal || tomboOriginal === '-' || tomboConvertidoAtual !== '') {
        continue;
      }

      // Descarta códigos que contenham letras
      if (/[a-zA-Z]/.test(tomboOriginal)) {
        continue;
      }

      var resultadoConversao = '';

      // REGRA 2: Dígitos + ('/' ou '-') + ano de 4 dígitos entre 1990 e 2015
      var matchSeparadorAno = tomboOriginal.match(/^(\d+)\s*[\/\-]\s*(\d{4})$/);
      if (matchSeparadorAno) {
        var digitosAntes = matchSeparadorAno[1];
        var anoDepois = parseInt(matchSeparadorAno[2], 10);

        if (anoDepois >= 1990 && anoDepois <= 2015) {
          resultadoConversao = digitosAntes + matchSeparadorAno[2];
        }
      }

      // REGRA 1: 10 dígitos numéricos totais com os 4 primeiros >= 2015
      if (!resultadoConversao) {
        var apenasDigitos = tomboOriginal.replace(/\D/g, '');
        if (apenasDigitos.length === 10) {
          var anoInicio = parseInt(apenasDigitos.substring(0, 4), 10);
          if (anoInicio >= 2015) {
            resultadoConversao = apenasDigitos;
          }
        }
      }

      // Se atendeu a uma das regras, preenche a Coluna T em memória
      if (resultadoConversao) {
        data[i][19] = resultadoConversao;
        alterou = true;
        totalConvertidos++;
      }
    }

    // Grava apenas a Coluna T (coluna 20) em lote se houve novas conversões
    if (alterou) {
      var colunaTValores = data.map(function(row) {
        return [row[19]];
      });

      var rangeColunaT = sheet.getRange(2, 20, colunaTValores.length, 1);
      rangeColunaT.setNumberFormat('@'); // Formata como texto puro (preserva zeros à esquerda)
      rangeColunaT.setValues(colunaTValores);
      SpreadsheetApp.flush();

      Logger.log("Conversão automática concluída: " + totalConvertidos + " item(ns) atualizado(s).");
    } else {
      Logger.log("Nenhum novo tombamento elegível para conversão automática.");
    }
  } finally {
    lock.releaseLock();
  }
}

/**
 * Alias de compatibilidade caso o acionador já esteja apontando para o nome anterior.
 */
function converterTombosPos2015(ss) {
  converterTombosAutomaticamente(ss);
}

function limparAcessos() {
  // ID puro da planilha extraído do link (sem /edit?pli=1&gid=0...)
  var idDoArquivo = "1qpoChaYig5G_taLyvH3ufIY8bjUPgpDoFXH7_eTezoY";

  var manterEmails = [
    "rafael.magno@ufpe.br",
    "rosana.mferreira@ufpe.br",
    "patrimonio@ufpe.br",
    "riselda.dias@ufpe.br",
    "leticia.duda@ufpe.br",
    "maxg.andrade@ufpe.br"
  ].map(function(e) { return e.trim().toLowerCase(); });

  var arquivo = DriveApp.getFileById(idDoArquivo);
  var proprietario = arquivo.getOwner() ? arquivo.getOwner().getEmail().trim().toLowerCase() : "";

  // 1. Remove editores fora da lista permitida
  var editores = arquivo.getEditors();
  editores.forEach(function(usuario) {
    var email = String(usuario.getEmail() || "").trim().toLowerCase();
    if (email && email !== proprietario && manterEmails.indexOf(email) === -1) {
      try {
        arquivo.removeEditor(usuario);
        Logger.log("Editor removido: " + email);
      } catch (e) {
        Logger.log("Não foi possível remover o editor (" + email + "): " + e.message);
      }
    }
  });

  // 2. Remove leitores/comentadores fora da lista permitida
  var leitores = arquivo.getViewers();
  leitores.forEach(function(usuario) {
    var email = String(usuario.getEmail() || "").trim().toLowerCase();
    if (email && email !== proprietario && manterEmails.indexOf(email) === -1) {
      try {
        arquivo.removeViewer(usuario);
        Logger.log("Leitor removido: " + email);
      } catch (e) {
        Logger.log("Não foi possível remover o leitor (" + email + "): " + e.message);
      }
    }
  });

  // 3. Remove qualquer acesso via link público ou domínio (@ufpe.br)
  arquivo.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  Logger.log("Limpeza de acessos concluída com sucesso.");
}
