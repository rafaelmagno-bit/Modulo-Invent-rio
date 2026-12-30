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

/**
 * CONVERSÃO INTELIGENTE POR APRENDIZADO DE PADRÕES (ABA INVENTARIO_BENS)
 *
 * Duas funções principais:
 * 1) simularConversaoInteligente() -> Não altera INVENTARIO_BENS. Cria/atualiza
 *    a aba PREVIA_CONVERSAO para você conferir as sugestões antes de aplicar.
 * 2) aplicarConversaoInteligente() -> Grava na Coluna T (apenas onde está vazia)
 *    somente as conversões de alta confiança. Pode rodar via acionador diário.
 */

var CONFIG_CONVERSAO_INTELIGENTE = {
  MIN_EXEMPLOS: 2,
  CONFIANCA_MINIMA: 0.90,
  USAR_CORRESPONDENCIA_EXATA: true,
  NOME_ABA_PREVIA: "PREVIA_CONVERSAO",
  ANO_MIN_FINAL: 1950,
  ANO_CORTE_POS2016: 2016,
  ANO_MAX_FINAL: new Date().getFullYear(),
  TAMANHO_RESTO_POS2016: 6
};

function simularConversaoInteligente(ss) {
  return executarConversaoInteligente_(ss, true);
}

function aplicarConversaoInteligente(ss) {
  return executarConversaoInteligente_(ss, false);
}

/* ========================= REGRAS EXPLÍCITAS ========================= */

function removerAcentos_(str) {
  return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function ehSemTombamento_(str) {
  var limpo = removerAcentos_(str).toLowerCase().trim();
  // Cobre "sem tombamento", "sem tombo", "S tombamento", "S. tombamento", "S/tombamento", "S/T", "S / T", "S.T.", "S-T"
  return (
    /(?:^|[^a-z])sem[\s\/\.\-]*tomb(?:amento|o)?(?:[^a-z]|$)/.test(limpo) ||
    /(?:^|[^a-z])s[\s\/\.\-]*tomb(?:amento|o)?(?:[^a-z]|$)/.test(limpo) ||
    /(?:^|[^a-z])s\s*[\/\.\-]\s*t(?:[^a-z]|$)/.test(limpo)
  );
}

function detectarEntidadeIgnorada_(str) {
  var limpo = removerAcentos_(str).toLowerCase();
  var termos = ['fade', 'fdr', 'fasep', 'cesar'];
  for (var i = 0; i < termos.length; i++) {
    var re = new RegExp('(?:^|[^a-z])' + termos[i] + '(?:[^a-z]|$)');
    if (re.test(limpo)) {
      return termos[i].toUpperCase();
    }
  }
  return '';
}

function ehTomboFade_(str) {
  return detectarEntidadeIgnorada_(str) === 'FADE';
}

function ehApenasDescricao_(str) {
  return !/\d/.test(str);
}

/**
 * Helper reutilizável também em getTombosBolsista e distribuirTombosPendentes
 * para impedir que itens ignorados entrem na fila dos bolsistas.
 */
function deveIgnorarTombo_(str) {
  var orig = normalizarTexto_(str);
  if (!orig || orig === '-') return true;
  if (ehSemTombamento_(orig)) return true;
  if (detectarEntidadeIgnorada_(orig)) return true;
  if (ehApenasDescricao_(orig)) return true;
  var suf = analisarSufixoTexto_(orig);
  if (suf && suf.tipo === 'NAO_UFPE') return true;
  return false;
}

function analisarSufixoTexto_(str) {
  var m = str.match(/^(\d+(?:[\/\-\.\s]+\d+)*)[\s\/\-\.\(\[,_]*([A-Za-zÀ-ÿ].*)$/);
  if (!m) return null;

  var parteNumerica = m[1].trim();
  var sufixoLimpo = m[2].replace(/^[\s\/\-\.\(\[\],_]+|[\s\/\-\.\(\[\],_]+$/g, '');
  if (!sufixoLimpo) return null;

  return {
    tipo: /^ufpe$/i.test(sufixoLimpo) ? 'UFPE' : 'NAO_UFPE',
    parteNumerica: parteNumerica,
    apenasDigitos: parteNumerica.replace(/\D/g, ''),
    sufixo: sufixoLimpo
  };
}

function converterRegraDecada90_(str) {
  // Número + ('/', '-' ou espaço) + 90..99 -> número + "19" + 2 dígitos
  // Ex.: 1234/95 -> 12341995 | 1234 96 -> 12341996 | 1234-97 -> 12341997
  var m = str.match(/^(\d+)\s*[\/\-\s]\s*(9\d)$/);
  if (!m) return '';
  return m[1] + '19' + m[2];
}

function converterRegraHifen19_(str) {
  // 2 dígitos não iniciados por 9 + hífen + numeração -> numeração + "19" + 2 dígitos
  var m = str.match(/^([0-8]\d)\s*-\s*(\d+)$/);
  if (!m) return '';
  return m[2] + '19' + m[1];
}

function converterRegraAno_(str) {
  if (!/^[\d\/\-\.\s]+$/.test(str)) return null;

  // Não atropela casos 9X-NNNN (segue o aprendizado das linhas preenchidas)
  if (/^9\d\s*-\s*\d+$/.test(str)) return null;

  var apenasDigitos = str.replace(/\D/g, '');
  if (apenasDigitos.length <= 4) return null;

  var cfg = CONFIG_CONVERSAO_INTELIGENTE;

  // 1) Ano >= 2016 NA FRENTE (até o ano atual)
  var anoInicioStr = apenasDigitos.substring(0, 4);
  var anoInicio = parseInt(anoInicioStr, 10);
  var restoInicio = apenasDigitos.substring(4);

  if (anoInicio >= cfg.ANO_CORTE_POS2016 && anoInicio <= cfg.ANO_MAX_FINAL) {
    if (restoInicio.length === cfg.TAMANHO_RESTO_POS2016) {
      return {
        tipo: 'JA_POS2015_10_DIGITOS',
        valor: apenasDigitos,
        assinatura: 'D10_ANO>=2015',
        regraDesc: 'Já está no formato de 10 dígitos iniciado por ano >= 2015: mantém os dígitos',
        exemploRef: '2018/001234 → 2018001234'
      };
    }

    if (restoInicio.length < cfg.TAMANHO_RESTO_POS2016) {
      return {
        tipo: 'INICIO_ANO_POS2016_PAD',
        valor: anoInicioStr + padEsq_(restoInicio, cfg.TAMANHO_RESTO_POS2016),
        assinatura: 'ANO4>=2016+N(<6)',
        regraDesc: 'Ano >= ' + cfg.ANO_CORTE_POS2016 + ' na frente com menos de ' + cfg.TAMANHO_RESTO_POS2016 + ' dígitos depois: completa com zeros logo após o ano',
        exemploRef: '201612345 → 2016012345'
      };
    }

    return {
      tipo: 'EXCESSO_DIGITOS',
      valor: '',
      assinatura: 'ANO4>=2016+N(>6)',
      regraDesc: 'Ano inicial >= ' + cfg.ANO_CORTE_POS2016 + ' (' + anoInicioStr + '), mas o restante "' + restoInicio + '" tem mais de ' + cfg.TAMANHO_RESTO_POS2016 + ' dígitos (revisar manualmente)',
      exemploRef: '-'
    };
  }

  // 2) Protege tombos de 2015 já no padrão de 10 dígitos
  if (apenasDigitos.length === 10 && anoInicio === 2015) {
    return {
      tipo: 'JA_POS2015_10_DIGITOS',
      valor: apenasDigitos,
      assinatura: 'D10_ANO>=2015',
      regraDesc: 'Já está no formato de 10 dígitos iniciado por ano >= 2015: mantém os dígitos',
      exemploRef: '2015/001234 → 2015001234'
    };
  }

  // 3) Ano nos 4 ÚLTIMOS dígitos
  var anoFimStr = apenasDigitos.slice(-4);
  var anoFim = parseInt(anoFimStr, 10);
  var restoFim = apenasDigitos.slice(0, -4);

  if (anoFim < cfg.ANO_MIN_FINAL || anoFim > cfg.ANO_MAX_FINAL) return null;

  if (anoFim >= cfg.ANO_CORTE_POS2016) {
    if (restoFim.length > cfg.TAMANHO_RESTO_POS2016) {
      return {
        tipo: 'EXCESSO_DIGITOS',
        valor: '',
        assinatura: 'N+ANO4>=2016_EXCESSO',
        regraDesc: 'Ano final >= ' + cfg.ANO_CORTE_POS2016 + ' (' + anoFimStr + '), mas o restante "' + restoFim + '" tem mais de ' + cfg.TAMANHO_RESTO_POS2016 + ' dígitos (revisar manualmente)',
        exemploRef: '-'
      };
    }

    return {
      tipo: 'FINAL_ANO_POS2016',
      valor: anoFimStr + padEsq_(restoFim, cfg.TAMANHO_RESTO_POS2016),
      assinatura: 'N+ANO4>=2016',
      regraDesc: '4 últimos dígitos são ano >= ' + cfg.ANO_CORTE_POS2016 + ': ano na frente + restante com zeros à esquerda até ' + cfg.TAMANHO_RESTO_POS2016 + ' dígitos',
      exemploRef: '1234/2018 → 2018001234'
    };
  }

  return {
    tipo: 'FINAL_ANO_ATE2015',
    valor: apenasDigitos,
    assinatura: 'N+ANO4<=2015',
    regraDesc: '4 últimos dígitos formam um ano (' + cfg.ANO_MIN_FINAL + '–' + (cfg.ANO_CORTE_POS2016 - 1) + '): repete o número',
    exemploRef: '12345/2010 → 123452010'
  };
}

// Alias de compatibilidade com corrigirFinalAnoPos2016_
function converterRegraFinalAno_(str) {
  return converterRegraAno_(str);
}

function aplicarRegrasNumericas_(str) {
  // 1) Década de 90: número + (/ ou - ou espaço) + 90..99
  var conv90 = converterRegraDecada90_(str);
  if (conv90) {
    return {
      conflito: false,
      sugestao: conv90,
      regraDesc: 'Separador + 2 dígitos da década de 90 → número + "19" + 2 dígitos',
      assinatura: 'N+[/- ]9X',
      exemploRef: '1234/95 → 12341995'
    };
  }

  // 2) 2 dígitos não iniciados por 9 + hífen + número -> número + "19" + 2 dígitos
  var convHifen19 = converterRegraHifen19_(str);
  if (convHifen19) {
    return {
      conflito: false,
      sugestao: convHifen19,
      regraDesc: '2 dígitos (não iniciados por 9) + hífen + número → número + "19" + 2 dígitos',
      assinatura: 'D2(0-8)-N',
      exemploRef: '03-3149 → 31491903'
    };
  }

  // 3) Ano >= 2016 na frente (complementa zeros) ou ano nos 4 últimos dígitos
  var convAno = converterRegraAno_(str);
  if (convAno) {
    if (convAno.tipo === 'EXCESSO_DIGITOS') {
      return {
        conflito: true,
        sugestao: '',
        regraDesc: convAno.regraDesc,
        assinatura: convAno.assinatura,
        exemploRef: '-'
      };
    }
    return {
      conflito: false,
      sugestao: convAno.valor,
      regraDesc: convAno.regraDesc,
      assinatura: convAno.assinatura,
      exemploRef: convAno.exemploRef
    };
  }

  return null;
}

/* ========================= EXECUÇÃO, TREINO E DECISÃO ========================= */

function executarConversaoInteligente_(ss, modoSimulacao) {
  ss = obterPlanilhaConversao_(ss);
  var nomeAba = (typeof NOME_ABA_INVENTARIO !== 'undefined') ? NOME_ABA_INVENTARIO : "INVENTARIO_BENS";
  var sheet = ss.getSheetByName(nomeAba);
  if (!sheet) {
    Logger.log("Aba '" + nomeAba + "' não encontrada.");
    return null;
  }

  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  var data = sheet.getRange(2, 1, lastRow - 1, 20).getDisplayValues();
  var modelo = treinarModeloConversao_(data);

  var relatorio = [];
  var alteracoes = [];
  var stats = {
    linhasTreino: modelo.totalExemplos,
    pendentesAnalisados: 0,
    prontasOuAplicadas: 0,
    ignoradasSemTombo: 0,
    ignoradasEntidade: 0,
    ignoradasDescricao: 0,
    ignoradasNaoUfpe: 0,
    conflitos: 0,
    semPadrao: 0
  };

  for (var i = 0; i < data.length; i++) {
    var linhaPlanilha = i + 2;
    var orig = normalizarTexto_(data[i][6]);  // Coluna G (índice 6)
    var conv = normalizarTexto_(data[i][19]); // Coluna T (índice 19)

    if (!orig || orig === '-' || conv !== '') {
      continue;
    }

    stats.pendentesAnalisados++;
    var decisao = avaliarPendente_(orig, modelo);

    if (decisao.status === 'PRONTA_PARA_APLICAR') {
      stats.prontasOuAplicadas++;
      alteracoes.push({ linha: linhaPlanilha, valor: decisao.sugestao });
    } else if (decisao.status === 'IGNORADA_SEM_TOMBAMENTO') {
      stats.ignoradasSemTombo++;
    } else if (decisao.status === 'IGNORADA_ENTIDADE') {
      stats.ignoradasEntidade++;
    } else if (decisao.status === 'IGNORADA_APENAS_DESCRICAO') {
      stats.ignoradasDescricao++;
    } else if (decisao.status === 'IGNORADA_NOME_NAO_UFPE') {
      stats.ignoradasNaoUfpe++;
    } else if (decisao.status === 'CONFLITO_DE_REGRAS') {
      stats.conflitos++;
    } else {
      stats.semPadrao++;
    }

    if (modoSimulacao) {
      relatorio.push([
        linhaPlanilha,
        orig,
        decisao.sugestao,
        decisao.status,
        decisao.nivel,
        decisao.regraDesc,
        decisao.assinatura,
        decisao.confianca,
        decisao.exemplosBase,
        decisao.exemploRef
      ]);
    }
  }

  var resumoLog = "Treino: " + stats.linhasTreino +
    " | Pendentes: " + stats.pendentesAnalisados +
    " | " + (modoSimulacao ? "Prontas p/ aplicar: " : "Convertidas agora: ") + stats.prontasOuAplicadas +
    " | Sem tombo (S/T): " + stats.ignoradasSemTombo +
    " | Entidades (FADE/FDR/FASEP/CESAR): " + stats.ignoradasEntidade +
    " | Apenas descrição: " + stats.ignoradasDescricao +
    " | Não-UFPE: " + stats.ignoradasNaoUfpe +
    " | Conflitos: " + stats.conflitos +
    " | Sem padrão suficiente: " + stats.semPadrao;

  if (modoSimulacao) {
    gerarAbaPrevia_(ss, relatorio);
    Logger.log("SIMULAÇÃO concluída | " + resumoLog);
  } else {
    gravarAlteracoesEmLote_(sheet, alteracoes);
    Logger.log("APLICAÇÃO concluída | " + resumoLog);
  }

  return stats;
}

function treinarModeloConversao_(data) {
  var modelo = {
    totalExemplos: 0,
    exatoValor: {},
    exato: {},
    familia: {}
  };

  for (var i = 0; i < data.length; i++) {
    var orig = normalizarTexto_(data[i][6]);
    var conv = normalizarTexto_(data[i][19]);

    if (!orig || orig === '-' || !conv || conv === '-') {
      continue;
    }

    // Isola regras explícitas para não poluírem o aprendizado dos demais formatos
    if (
      deveIgnorarTombo_(orig) ||
      analisarSufixoTexto_(orig) ||
      aplicarRegrasNumericas_(orig)
    ) {
      continue;
    }

    if (!pareceTomboValido_(conv, orig)) {
      continue;
    }

    modelo.totalExemplos++;
    var exemploStr = orig + " → " + conv;

    if (!modelo.exatoValor[orig]) {
      modelo.exatoValor[orig] = { valor: conv, qtd: 1, conflito: false, exemplo: exemploStr };
    } else if (modelo.exatoValor[orig].valor === conv) {
      modelo.exatoValor[orig].qtd++;
    } else {
      modelo.exatoValor[orig].conflito = true;
    }

    var assinaturas = gerarAssinaturas_(orig);
    var candidatos = gerarCandidatosReceita_(orig, conv);

    registrarObservacao_(modelo.exato, assinaturas.exata, candidatos, exemploStr);
    if (assinaturas.familia && assinaturas.familia !== assinaturas.exata) {
      registrarObservacao_(modelo.familia, assinaturas.familia, candidatos, exemploStr);
    }
  }

  return modelo;
}

function avaliarPendente_(orig, modelo) {
  var cfg = CONFIG_CONVERSAO_INTELIGENTE;

  // 0.1) Sem tombamento ("sem tombamento", "S tombamento", "S/T", etc.)
  if (ehSemTombamento_(orig)) {
    return {
      status: 'IGNORADA_SEM_TOMBAMENTO',
      sugestao: '',
      nivel: 'REGRA EXPLÍCITA',
      regraDesc: 'Indicação de sem tombamento (S/T, S tombamento, sem tombamento): deixar em branco',
      assinatura: 'SEM_TOMBAMENTO',
      confianca: '100%',
      exemplosBase: 'REGRA FIXA',
      exemploRef: '-'
    };
  }

  // 0.2) Entidades ignoradas (FADE, FDR, FASEP, CESAR)
  var entidade = detectarEntidadeIgnorada_(orig);
  if (entidade) {
    return {
      status: 'IGNORADA_ENTIDADE',
      sugestao: '',
      nivel: 'REGRA EXPLÍCITA',
      regraDesc: 'Contém "' + entidade + '": ignorar (deixar em branco)',
      assinatura: 'ENTIDADE_' + entidade,
      confianca: '100%',
      exemplosBase: 'REGRA FIXA',
      exemploRef: '-'
    };
  }

  // 0.3) Apenas descrição (nenhum dígito encontrado)
  if (ehApenasDescricao_(orig)) {
    return {
      status: 'IGNORADA_APENAS_DESCRICAO',
      sugestao: '',
      nivel: 'REGRA EXPLÍCITA',
      regraDesc: 'Apenas descrição textual sem número de tombamento: ignorar',
      assinatura: 'APENAS_TEXTO',
      confianca: '100%',
      exemplosBase: 'REGRA FIXA',
      exemploRef: '-'
    };
  }

  // 0.4) Nome após os dígitos: ignora se != UFPE; se == UFPE, aplica as regras numéricas
  var suf = analisarSufixoTexto_(orig);
  if (suf) {
    if (suf.tipo === 'NAO_UFPE') {
      return {
        status: 'IGNORADA_NOME_NAO_UFPE',
        sugestao: '',
        nivel: 'REGRA EXPLÍCITA',
        regraDesc: 'Nome após os dígitos diferente de UFPE ("' + suf.sufixo + '"): ignorar',
        assinatura: 'NUM+TEXTO(!UFPE)',
        confianca: '100%',
        exemplosBase: 'REGRA FIXA',
        exemploRef: '-'
      };
    }

    var convUfpe = aplicarRegrasNumericas_(suf.parteNumerica);
    if (convUfpe) {
      if (convUfpe.conflito) {
        return {
          status: 'CONFLITO_DE_REGRAS',
          sugestao: '',
          nivel: 'REGRA EXPLÍCITA',
          regraDesc: 'Sufixo UFPE removido — ' + convUfpe.regraDesc,
          assinatura: 'NUM+UFPE (' + convUfpe.assinatura + ')',
          confianca: '-',
          exemplosBase: 'REGRA FIXA',
          exemploRef: '-'
        };
      }
      return {
        status: 'PRONTA_PARA_APLICAR',
        sugestao: convUfpe.sugestao,
        nivel: 'REGRA EXPLÍCITA',
        regraDesc: 'Sufixo UFPE removido + ' + convUfpe.regraDesc,
        assinatura: 'NUM+UFPE (' + convUfpe.assinatura + ')',
        confianca: '100%',
        exemplosBase: 'REGRA FIXA',
        exemploRef: orig + ' → ' + convUfpe.sugestao
      };
    }

    return {
      status: 'PRONTA_PARA_APLICAR',
      sugestao: suf.apenasDigitos,
      nivel: 'REGRA EXPLÍCITA',
      regraDesc: 'Sufixo UFPE: mantém apenas os dígitos',
      assinatura: 'NUM+UFPE',
      confianca: '100%',
      exemplosBase: 'REGRA FIXA',
      exemploRef: orig + ' → ' + suf.apenasDigitos
    };
  }

  // 0.5) Regras numéricas explícitas (década de 90, D2(0-8)-N, ano >= 2016 na frente ou ano final)
  var convNum = aplicarRegrasNumericas_(orig);
  if (convNum) {
    if (convNum.conflito) {
      return {
        status: 'CONFLITO_DE_REGRAS',
        sugestao: '',
        nivel: 'REGRA EXPLÍCITA',
        regraDesc: convNum.regraDesc,
        assinatura: convNum.assinatura,
        confianca: '-',
        exemplosBase: 'REGRA FIXA',
        exemploRef: '-'
      };
    }
    return {
      status: 'PRONTA_PARA_APLICAR',
      sugestao: convNum.sugestao,
      nivel: 'REGRA EXPLÍCITA',
      regraDesc: convNum.regraDesc,
      assinatura: convNum.assinatura,
      confianca: '100%',
      exemplosBase: 'REGRA FIXA',
      exemploRef: convNum.exemploRef
    };
  }

  var assinaturas = gerarAssinaturas_(orig);

  // 1) Correspondência exata de G
  if (cfg.USAR_CORRESPONDENCIA_EXATA && modelo.exatoValor[orig]) {
    var infoExato = modelo.exatoValor[orig];
    if (!infoExato.conflito) {
      return {
        status: 'PRONTA_PARA_APLICAR',
        sugestao: infoExato.valor,
        nivel: 'EXATA (MESMO G)',
        regraDesc: 'Repete conversão já feita para o mesmo tombo',
        assinatura: assinaturas.exata,
        confianca: '100%',
        exemplosBase: infoExato.qtd,
        exemploRef: infoExato.exemplo
      };
    }
    return {
      status: 'CONFLITO_DE_REGRAS',
      sugestao: '',
      nivel: 'EXATA (MESMO G)',
      regraDesc: 'Mesmo tombo apareceu com conversões diferentes',
      assinatura: assinaturas.exata,
      confianca: '-',
      exemplosBase: infoExato.qtd,
      exemploRef: infoExato.exemplo
    };
  }

  // 2) Assinatura exata
  var bucketExato = modelo.exato[assinaturas.exata];
  if (bucketExato && bucketExato.total >= cfg.MIN_EXEMPLOS) {
    var melhorExato = escolherMelhorReceita_(bucketExato);
    if (melhorExato && melhorExato.confianca >= cfg.CONFIANCA_MINIMA) {
      var sugExato = executarReceita_(melhorExato.id, orig);
      if (sugExato) {
        return {
          status: 'PRONTA_PARA_APLICAR',
          sugestao: sugExato,
          nivel: 'ASSINATURA EXATA',
          regraDesc: descreverReceita_(melhorExato.id),
          assinatura: assinaturas.exata,
          confianca: Math.round(melhorExato.confianca * 100) + '%',
          exemplosBase: melhorExato.qtd + '/' + melhorExato.total,
          exemploRef: melhorExato.exemplo
        };
      }
    } else {
      return {
        status: 'CONFLITO_DE_REGRAS',
        sugestao: '',
        nivel: 'ASSINATURA EXATA',
        regraDesc: melhorExato
          ? 'Sem consenso suficiente (melhor hipótese: ' + descreverReceita_(melhorExato.id) + ')'
          : 'Exemplos existentes não seguem uma regra automática reconhecida',
        assinatura: assinaturas.exata,
        confianca: melhorExato ? Math.round(melhorExato.confianca * 100) + '%' : '0%',
        exemplosBase: bucketExato.total,
        exemploRef: melhorExato ? melhorExato.exemplo : '-'
      };
    }
  }

  // 3) Família de formato
  var bucketFam = assinaturas.familia ? modelo.familia[assinaturas.familia] : null;
  if (bucketFam && bucketFam.total >= cfg.MIN_EXEMPLOS) {
    var melhorFam = escolherMelhorReceita_(bucketFam);
    if (melhorFam && melhorFam.confianca >= cfg.CONFIANCA_MINIMA) {
      var sugFam = executarReceita_(melhorFam.id, orig);
      if (sugFam) {
        return {
          status: 'PRONTA_PARA_APLICAR',
          sugestao: sugFam,
          nivel: 'FAMÍLIA DE FORMATO',
          regraDesc: descreverReceita_(melhorFam.id),
          assinatura: assinaturas.familia,
          confianca: Math.round(melhorFam.confianca * 100) + '%',
          exemplosBase: melhorFam.qtd + '/' + melhorFam.total,
          exemploRef: melhorFam.exemplo
        };
      }
    } else {
      return {
        status: 'CONFLITO_DE_REGRAS',
        sugestao: '',
        nivel: 'FAMÍLIA DE FORMATO',
        regraDesc: melhorFam
          ? 'Sem consenso suficiente (melhor hipótese: ' + descreverReceita_(melhorFam.id) + ')'
          : 'Exemplos existentes não seguem uma regra automática reconhecida',
        assinatura: assinaturas.familia,
        confianca: melhorFam ? Math.round(melhorFam.confianca * 100) + '%' : '0%',
        exemplosBase: bucketFam.total,
        exemploRef: melhorFam ? melhorFam.exemplo : '-'
      };
    }
  }

  // 4) Menos exemplos do que o mínimo exigido
  var qtdDisponivel = (bucketExato ? bucketExato.total : 0);
  return {
    status: 'SEM_PADRAO_SUFICIENTE',
    sugestao: '',
    nivel: '-',
    regraDesc: 'Menos de ' + cfg.MIN_EXEMPLOS + ' exemplo(s) preenchido(s) com este formato',
    assinatura: assinaturas.exata + (assinaturas.familia && assinaturas.familia !== assinaturas.exata ? ' (' + assinaturas.familia + ')' : ''),
    confianca: '-',
    exemplosBase: qtdDisponivel,
    exemploRef: '-'
  };
}

function registrarObservacao_(mapa, chave, candidatos, exemplo) {
  if (!mapa[chave]) {
    mapa[chave] = { total: 0, contagem: {}, exemplosPorReceita: {} };
  }
  var bucket = mapa[chave];
  bucket.total++;
  for (var c = 0; c < candidatos.length; c++) {
    var recId = candidatos[c];
    bucket.contagem[recId] = (bucket.contagem[recId] || 0) + 1;
    if (!bucket.exemplosPorReceita[recId]) {
      bucket.exemplosPorReceita[recId] = exemplo;
    }
  }
}

function escolherMelhorReceita_(bucket) {
  if (!bucket || bucket.total === 0) return null;
  var melhorId = null;
  var melhorQtd = -1;
  var melhorPrio = 9999;

  for (var recId in bucket.contagem) {
    if (!bucket.contagem.hasOwnProperty(recId)) continue;
    var qtd = bucket.contagem[recId];
    var prio = prioridadeReceita_(recId);

    if (qtd > melhorQtd || (qtd === melhorQtd && prio < melhorPrio)) {
      melhorId = recId;
      melhorQtd = qtd;
      melhorPrio = prio;
    }
  }

  if (!melhorId) return null;
  return {
    id: melhorId,
    qtd: melhorQtd,
    total: bucket.total,
    confianca: melhorQtd / bucket.total,
    exemplo: bucket.exemplosPorReceita[melhorId]
  };
}

/* ========================= ASSINATURAS E RECEITAS ========================= */

function gerarAssinaturas_(str) {
  // Separa 10 dígitos puros em >= 2015 vs < 2015 (compatível com a regra já existente)
  if (/^\d{10}$/.test(str)) {
    var ano = parseInt(str.substring(0, 4), 10);
    var anoMax = new Date().getFullYear() + 1;
    var sig10 = (ano >= 2015 && ano <= anoMax) ? 'D10_ANO>=2015' : 'D10_ANO<2015';
    return { exata: sig10, familia: sig10 };
  }

  var exata = str
    .replace(/\d+/g, function(m) { return 'D' + m.length; })
    .replace(/[A-Za-z]+/g, function(m) { return 'L' + m.length; });

  var grupos = str.match(/\d+/g) || [];
  var familia = null;

  if (grupos.length >= 2) {
    var idx = 0;
    familia = str
      .replace(/\d+/g, function(m) {
        var pos = idx++;
        if (grupos.length === 2) {
          if (pos === 0 && ehAnoValido_(m) && !ehAnoValido_(grupos[1])) return 'ANO4';
          if (pos === 1 && ehAnoValido_(m)) return 'ANO4';
          if (pos === 1 && m.length === 2) return 'D2';
          return 'N';
        }
        if (pos === grupos.length - 1 && ehAnoValido_(m)) return 'ANO4';
        return 'N';
      })
      .replace(/[A-Za-z]+/g, 'L');
  }

  return { exata: exata, familia: familia };
}

function gerarCandidatosReceita_(orig, conv) {
  var grupos = orig.match(/\d+/g) || [];
  var n = grupos.length;
  var dig = orig.replace(/\D/g, '');
  var digSz = semZeros_(dig);
  var possiveis = ['SO_DIGITOS', 'SEM_ZEROS_ESQ', 'COPIA_EXATA'];

  if (/^\d+$/.test(conv) && conv.length >= 2 && conv.length <= 15) {
    if (conv.length >= dig.length) possiveis.push('PAD_ESQ_TOTAL|' + conv.length);
    if (conv.length >= digSz.length) possiveis.push('SEM_ZEROS_PAD_TOTAL|' + conv.length);
  }

  if (n === 2) {
    possiveis.push('B0SZ_B1', 'B1_B0', 'B1_B0SZ', 'SO_B0');
    var w0 = conv.length - grupos[1].length;
    if (w0 >= grupos[0].length && w0 <= 15) {
      possiveis.push('B0_PAD_B1|' + w0, 'B1_B0_PAD|' + w0);
    }
    if (w0 >= semZeros_(grupos[0]).length && w0 <= 15) {
      possiveis.push('B0SZ_PAD_B1|' + w0);
    }
    var w1 = conv.length - grupos[0].length;
    if (w1 >= grupos[1].length && w1 <= 15) {
      possiveis.push('B0_B1_PAD|' + w1);
    }
    if (grupos[1].length === 2) {
      possiveis.push('B0_ANO4', 'B0SZ_ANO4', 'ANO4_B0');
      var wAno = conv.length - 4;
      if (wAno >= grupos[0].length && wAno <= 15) {
        possiveis.push('B0_PAD_ANO4|' + wAno, 'ANO4_B0_PAD|' + wAno);
      }
    }
    if (conv.length >= grupos[0].length && conv.length <= 15) {
      possiveis.push('SO_B0_PAD|' + conv.length);
    }
  } else if (n >= 3) {
    possiveis.push('INVERTER_ULTIMO', 'SO_B0');
    if (grupos[n - 1].length === 2) {
      possiveis.push('ULTIMO_ANO4', 'INVERTER_ULTIMO_ANO4');
    }
  }

  if (dig.length > 0 && conv.length > dig.length) {
    if (conv.indexOf(dig) === conv.length - dig.length) {
      var pfx = conv.substring(0, conv.length - dig.length);
      if (pfx.length <= 6 && pfx.indexOf('|') === -1 && !/^0+$/.test(pfx)) {
        possiveis.push('PREFIXO|' + pfx);
      }
    }
    if (conv.indexOf(dig) === 0) {
      var sfx = conv.substring(dig.length);
      if (sfx.length <= 6 && sfx.indexOf('|') === -1) {
        possiveis.push('SUFIXO|' + sfx);
      }
    }
  }

  var vistos = {};
  var validos = [];
  for (var i = 0; i < possiveis.length; i++) {
    var recId = possiveis[i];
    if (vistos[recId]) continue;
    vistos[recId] = true;
    if (executarReceita_(recId, orig) === conv) {
      validos.push(recId);
    }
  }
  return validos;
}

function executarReceita_(recId, orig) {
  var partes = recId.split('|');
  var tipo = partes[0];
  var param = partes.length > 1 ? partes[1] : '';
  var dig = orig.replace(/\D/g, '');
  var digSz = semZeros_(dig);
  var g = orig.match(/\d+/g) || [];
  var n = g.length;

  switch (tipo) {
    case 'SO_DIGITOS': return dig;
    case 'SEM_ZEROS_ESQ': return digSz;
    case 'COPIA_EXATA': return orig;
    case 'PAD_ESQ_TOTAL': return padEsq_(dig, parseInt(param, 10));
    case 'SEM_ZEROS_PAD_TOTAL': return padEsq_(digSz, parseInt(param, 10));
    case 'PREFIXO': return param + dig;
    case 'SUFIXO': return dig + param;
    case 'SO_B0': return n >= 1 ? g[0] : '';
    case 'SO_B0_PAD': return n >= 1 ? padEsq_(g[0], parseInt(param, 10)) : '';
    case 'B0_ANO4': return (n === 2 && g[1].length === 2) ? g[0] + expandirAno2_(g[1]) : '';
    case 'B0SZ_ANO4': return (n === 2 && g[1].length === 2) ? semZeros_(g[0]) + expandirAno2_(g[1]) : '';
    case 'B0SZ_B1': return n === 2 ? semZeros_(g[0]) + g[1] : '';
    case 'B1_B0': return n === 2 ? g[1] + g[0] : '';
    case 'ANO4_B0': return (n === 2 && g[1].length === 2) ? expandirAno2_(g[1]) + g[0] : '';
    case 'B1_B0SZ': return n === 2 ? g[1] + semZeros_(g[0]) : '';
    case 'B0_PAD_B1': return n === 2 ? padEsq_(g[0], parseInt(param, 10)) + g[1] : '';
    case 'B0SZ_PAD_B1': return n === 2 ? padEsq_(semZeros_(g[0]), parseInt(param, 10)) + g[1] : '';
    case 'B0_PAD_ANO4': return (n === 2 && g[1].length === 2) ? padEsq_(g[0], parseInt(param, 10)) + expandirAno2_(g[1]) : '';
    case 'B0_B1_PAD': return n === 2 ? g[0] + padEsq_(g[1], parseInt(param, 10)) : '';
    case 'B1_B0_PAD': return n === 2 ? g[1] + padEsq_(g[0], parseInt(param, 10)) : '';
    case 'ANO4_B0_PAD': return (n === 2 && g[1].length === 2) ? expandirAno2_(g[1]) + padEsq_(g[0], parseInt(param, 10)) : '';
    case 'INVERTER_ULTIMO': return n >= 3 ? g[n - 1] + g.slice(0, n - 1).join('') : '';
    case 'ULTIMO_ANO4': return (n >= 3 && g[n - 1].length === 2) ? g.slice(0, n - 1).join('') + expandirAno2_(g[n - 1]) : '';
    case 'INVERTER_ULTIMO_ANO4': return (n >= 3 && g[n - 1].length === 2) ? expandirAno2_(g[n - 1]) + g.slice(0, n - 1).join('') : '';
    default: return '';
  }
}

function prioridadeReceita_(recId) {
  var tipo = recId.split('|')[0];
  var ordem = [
    'SO_DIGITOS', 'SEM_ZEROS_ESQ',
    'B0_ANO4', 'B0SZ_ANO4', 'B0SZ_B1', 'B1_B0', 'ANO4_B0', 'B1_B0SZ',
    'ULTIMO_ANO4', 'INVERTER_ULTIMO', 'INVERTER_ULTIMO_ANO4',
    'B0_PAD_B1', 'B0SZ_PAD_B1', 'B0_PAD_ANO4', 'B0_B1_PAD', 'B1_B0_PAD', 'ANO4_B0_PAD',
    'PAD_ESQ_TOTAL', 'SEM_ZEROS_PAD_TOTAL',
    'PREFIXO', 'SUFIXO', 'SO_B0', 'SO_B0_PAD', 'COPIA_EXATA'
  ];
  var idx = ordem.indexOf(tipo);
  return idx === -1 ? 999 : idx;
}

function descreverReceita_(recId) {
  var partes = recId.split('|');
  var tipo = partes[0];
  var p = partes.length > 1 ? partes[1] : '';
  var mapa = {
    'SO_DIGITOS': 'Mantém apenas os dígitos (remove /, -, pontos e espaços)',
    'SEM_ZEROS_ESQ': 'Apenas dígitos, removendo zeros à esquerda',
    'COPIA_EXATA': 'Repete o valor exatamente como está na Coluna G',
    'PAD_ESQ_TOTAL': 'Apenas dígitos com zeros à esquerda até ' + p + ' dígitos',
    'SEM_ZEROS_PAD_TOTAL': 'Apenas dígitos ajustados para ' + p + ' dígitos',
    'PREFIXO': 'Adiciona prefixo fixo "' + p + '" antes dos dígitos',
    'SUFIXO': 'Adiciona sufixo fixo "' + p + '" após os dígitos',
    'SO_B0': 'Mantém apenas o primeiro bloco numérico',
    'SO_B0_PAD': 'Primeiro bloco com zeros à esquerda até ' + p + ' dígitos',
    'B0_ANO4': 'Bloco 1 + ano expandido para 4 dígitos (AA → 19AA/20AA)',
    'B0SZ_ANO4': 'Bloco 1 (sem zeros à esq.) + ano de 4 dígitos',
    'B0SZ_B1': 'Bloco 1 (sem zeros à esq.) + Bloco 2',
    'B1_B0': 'Inverte os blocos (Bloco 2 + Bloco 1)',
    'ANO4_B0': 'Ano de 4 dígitos + Bloco 1 (invertido)',
    'B1_B0SZ': 'Bloco 2 + Bloco 1 (sem zeros à esq.)',
    'B0_PAD_B1': 'Bloco 1 com zeros à esq. (' + p + ' díg.) + Bloco 2',
    'B0SZ_PAD_B1': 'Bloco 1 ajustado para ' + p + ' díg. + Bloco 2',
    'B0_PAD_ANO4': 'Bloco 1 com zeros à esq. (' + p + ' díg.) + ano 4 díg.',
    'B0_B1_PAD': 'Bloco 1 + Bloco 2 com zeros à esq. (' + p + ' díg.)',
    'B1_B0_PAD': 'Bloco 2 + Bloco 1 com zeros à esq. (' + p + ' díg.)',
    'ANO4_B0_PAD': 'Ano 4 díg. + Bloco 1 com zeros à esq. (' + p + ' díg.)',
    'INVERTER_ULTIMO': 'Último bloco (ano) movido para o início',
    'ULTIMO_ANO4': 'Blocos iniciais + último bloco como ano de 4 dígitos',
    'INVERTER_ULTIMO_ANO4': 'Último bloco como ano de 4 dígitos + demais blocos'
  };
  return mapa[tipo] || recId;
}

/* ========================= AUXILIARES E ESCRITA ========================= */

function obterPlanilhaConversao_(ss) {
  if (ss && typeof ss.getSheetByName === 'function') return ss;
  if (typeof obterPlanilhaBolsista_ === 'function') return obterPlanilhaBolsista_();
  if (typeof getPlanilha === 'function') return getPlanilha();
  return SpreadsheetApp.getActiveSpreadsheet();
}

function normalizarTexto_(val) {
  return String(val || '').trim().replace(/\s+/g, ' ');
}

function pareceTomboValido_(conv, orig) {
  if (!/\d/.test(conv)) return false;
  if (conv.length > 25) return false;
  if (conv !== orig && /\s/.test(conv)) return false;
  return true;
}

function ehAnoValido_(str) {
  if (!/^\d{4}$/.test(str)) return false;
  var n = parseInt(str, 10);
  var anoAtual = new Date().getFullYear();
  return n >= 1950 && n <= anoAtual + 1;
}

function expandirAno2_(yy) {
  var n = parseInt(yy, 10);
  var anoCorte = (new Date().getFullYear() % 100) + 5; // em 2026: 00–31 → 20xx, 32–99 → 19xx
  return (n <= anoCorte ? '20' : '19') + padEsq_(yy, 2);
}

function semZeros_(str) {
  return String(str).replace(/^0+/, '') || '0';
}

function padEsq_(str, len) {
  var s = String(str);
  while (s.length < len) s = '0' + s;
  return s;
}

function gravarAlteracoesEmLote_(sheet, alteracoes) {
  if (alteracoes.length === 0) return;
  var inicio = 0;
  while (inicio < alteracoes.length) {
    var fim = inicio;
    while (fim + 1 < alteracoes.length && alteracoes[fim + 1].linha === alteracoes[fim].linha + 1) {
      fim++;
    }
    var qtd = fim - inicio + 1;
    var valores = [];
    for (var k = inicio; k <= fim; k++) {
      valores.push([alteracoes[k].valor]);
    }
    var range = sheet.getRange(alteracoes[inicio].linha, 20, qtd, 1);
    range.setNumberFormat('@');
    range.setValues(valores);
    inicio = fim + 1;
  }
}

function gerarAbaPrevia_(ss, relatorio) {
  var nome = CONFIG_CONVERSAO_INTELIGENTE.NOME_ABA_PREVIA;
  var sheetPrevia = ss.getSheetByName(nome);
  if (!sheetPrevia) {
    sheetPrevia = ss.insertSheet(nome);
  } else {
    sheetPrevia.clear();
  }

  var cabecalho = [[
    "LINHA_INVENTARIO", "TOMBO_ORIGINAL (G)", "SUGESTAO_TOMBO (T)",
    "STATUS", "NIVEL_PADRAO", "REGRA_APLICADA",
    "ASSINATURA", "CONFIANCA", "EXEMPLOS_BASE", "EXEMPLO_DE_REFERENCIA"
  ]];
  sheetPrevia.getRange(1, 1, 1, cabecalho[0].length).setValues(cabecalho).setFontWeight("bold");

  if (relatorio.length > 0) {
    sheetPrevia.getRange(2, 2, relatorio.length, 2).setNumberFormat('@');
    sheetPrevia.getRange(2, 10, relatorio.length, 1).setNumberFormat('@');
    sheetPrevia.getRange(2, 1, relatorio.length, cabecalho[0].length).setValues(relatorio);
  }
  sheetPrevia.autoResizeColumns(1, cabecalho[0].length);
}