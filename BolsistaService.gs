/**
 * SERVIÇO DE BOLSISTAS E CONVERSÃO DE TOMBAMENTOS
 */
var NOME_ABA_INVENTARIO = "INVENTARIO_BENS";

function obterPlanilhaBolsista_() {
  if (typeof getPlanilha === 'function') {
    return getPlanilha();
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Busca os totais do bolsista e retorna APENAS os tombamentos PENDENTES (Coluna T vazia).
 * Função de LEITURA PURA (não distribui nada ao ser chamada).
 */
function getTombosBolsista(emailBolsista) {
  try {
    var ss = obterPlanilhaBolsista_();
    var sheet = ss.getSheetByName(NOME_ABA_INVENTARIO);
    if (!sheet) {
      return { resumo: { total: 0, pendentes: 0, convertidos: 0 }, itens: [] };
    }

    var lastRow = sheet.getLastRow();
    if (lastRow < 2) {
      return { resumo: { total: 0, pendentes: 0, convertidos: 0 }, itens: [] };
    }

    // Lê apenas da linha 2 em diante, Colunas A até T (20 colunas)
    var values = sheet.getRange(2, 1, lastRow - 1, 20).getValues();
    var emailProcurado = String(emailBolsista || '').toLowerCase().trim();

    var pendentesLista = [];
    var total = 0;
    var convertidos = 0;
    var pendentes = 0;

    for (var i = 0; i < values.length; i++) {
      var linhaAtual = i + 2; // Compensando cabeçalho (linha 1) e índice 0
      var tomboOriginal = String(values[i][6] || '').trim(); // Coluna G (índice 6)
      var bolsistaResponsavel = String(values[i][18] || '').trim().toLowerCase(); // Coluna S (índice 18)

      if (!tomboOriginal || tomboOriginal === '-') {
        continue;
      }

      if (bolsistaResponsavel === emailProcurado) {
        total++;
        var tomboConvertido = String(values[i][19] || '').trim(); // Coluna T (índice 19)

        if (tomboConvertido) {
          convertidos++;
          // Não envia para a tabela os itens já convertidos
        } else {
          pendentes++;
          var descricao = String(values[i][9] || '-').trim(); // Coluna J (índice 9)
          pendentesLista.push({
            linha: linhaAtual,
            tomboOriginal: tomboOriginal,
            descricao: descricao
          });
        }
      }
    }

    return {
      resumo: {
        total: total,
        pendentes: pendentes,
        convertidos: convertidos
      },
      itens: pendentesLista
    };
  } catch (e) {
    throw new Error("Erro ao carregar tombos do bolsista: " + e.message);
  }
}

/**
 * Distribui apenas os bens que possuem tombo original (Coluna G) e sem bolsista atribuído (Coluna S).
 * Compatível tanto com chamadas manuais quanto com Acionadores Diários (Triggers).
 */
function distribuirTombosPendentes(ss) {
  if (!ss || typeof ss.getSheetByName !== 'function') {
    ss = obterPlanilhaBolsista_();
  }

  var sheetUsu = ss.getSheetByName("USUARIOS");
  var sheetInv = ss.getSheetByName(NOME_ABA_INVENTARIO);
  if (!sheetUsu || !sheetInv) return;

  var dataUsu = sheetUsu.getDataRange().getValues();
  var bolsistas = [];

  for (var u = 1; u < dataUsu.length; u++) {
    var perfil = String(dataUsu[u][2] || '').trim().toUpperCase(); // Coluna C (PERFIL)
    var email = String(dataUsu[u][0] || '').trim().toLowerCase(); // Coluna A (EMAIL)

    if (perfil === 'BOLSISTA' && email) {
      bolsistas.push(email);
    }
  }

  if (bolsistas.length === 0) return;

  var lastRow = sheetInv.getLastRow();
  if (lastRow < 2) return;

  var dataInv = sheetInv.getRange(2, 1, lastRow - 1, 20).getValues();
  var alterou = false;
  var indexBolsista = 0;

  for (var i = 0; i < dataInv.length; i++) {
    var tomboOriginal = String(dataInv[i][6] || '').trim();
    var bolsistaAtual = String(dataInv[i][18] || '').trim();

    if (tomboOriginal && tomboOriginal !== '-' && !bolsistaAtual) {
      dataInv[i][18] = bolsistas[indexBolsista % bolsistas.length];
      indexBolsista++;
      alterou = true;
    }
  }

  if (alterou) {
    var colunaSValores = dataInv.map(function(row) { return [row[18]]; });
    sheetInv.getRange(2, 19, colunaSValores.length, 1).setValues(colunaSValores);
    SpreadsheetApp.flush();
    Logger.log("Distribuição diária concluída. " + indexBolsista + " item(ns) atribuído(s).");
  } else {
    Logger.log("Nenhum item pendente encontrado para distribuição.");
  }
}

/**
 * Salva um único Tombo Convertido na Coluna T (mantida para compatibilidade)
 */
function salvarTomboConvertido(linha, tomboConvertido) {
  return salvarTombosEmLote([{ linha: linha, tomboConvertido: tomboConvertido }]);
}

/**
 * Salva múltiplos Tombos Convertidos de uma só vez na Coluna T (Coluna 20)
 * @param {Array<{linha: number, tomboConvertido: string}>} listaItens
 */
function salvarTombosEmLote(listaItens) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (e) {
    throw new Error("O sistema está ocupado salvando outros dados. Tente novamente em instantes.");
  }

  try {
    if (!listaItens || !Array.isArray(listaItens) || listaItens.length === 0) {
      throw new Error("Nenhum tombo preenchido para salvar.");
    }

    var ss = obterPlanilhaBolsista_();
    var sheet = ss.getSheetByName(NOME_ABA_INVENTARIO);
    if (!sheet) throw new Error("Aba " + NOME_ABA_INVENTARIO + " não encontrada.");

    var lastRow = sheet.getLastRow();
    if (lastRow < 2) throw new Error("Planilha sem registros.");

    // Lê toda a Coluna T (20) uma única vez, atualiza em memória e grava em lote
    var rangeColT = sheet.getRange(2, 20, lastRow - 1, 1);
    var valoresColT = rangeColT.getValues();
    var salvos = 0;

    for (var i = 0; i < listaItens.length; i++) {
      var linha = Number(listaItens[i].linha);
      var valor = String(listaItens[i].tomboConvertido || '').trim();

      if (linha >= 2 && linha <= lastRow && valor !== '') {
        valoresColT[linha - 2][0] = valor;
        salvos++;
      }
    }

    if (salvos === 0) {
      throw new Error("Nenhum valor válido foi encontrado para gravação.");
    }

    rangeColT.setValues(valoresColT);
    SpreadsheetApp.flush();

    return {
      sucesso: true,
      quantidadeSalva: salvos
    };
  } catch (e) {
    throw new Error("Erro ao salvar tombos em lote: " + e.message);
  } finally {
    lock.releaseLock();
  }
}