/**
 * SERVIÇO DE RELATÓRIOS GERENCIAIS CONSOLIDADOS (PERFIL GERENCIAL / ADMIN)
 * Gera os dados para as Tabelas 1, 4, 5, 6, 7, Gráfico 1, Gráfico 2 e Novos Indicadores
 */

function obterPlanilhaGerencial_() {
  if (typeof getPlanilha === 'function') {
    return getPlanilha();
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function normalizarTextoChave_(valor) {
  return String(valor || '').trim().toUpperCase();
}

function classificarSituacaoConservacao_(situacaoRaw) {
  var s = String(situacaoRaw || '').trim().toUpperCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  if (!s || s === '-' || s === 'PENDENTE' || s === 'INVENTARIADO') return 'NAO_INFORMADO';
  if (s.indexOf('EM USO') !== -1 || s === 'BOM' || s === 'REGULAR' || s === 'OTIMO') return 'EM_USO';
  if (s.indexOf('OCIOSO') !== -1) return 'OCIOSO';
  if (s.indexOf('IRRECUPER') !== -1) return 'IRRECUPERAVEL';
  if (s.indexOf('RECUPER') !== -1) return 'RECUPERAVEL';
  if (s.indexOf('ANTIECON') !== -1) return 'ANTIECONOMICO';
  return 'NAO_INFORMADO';
}

/**
 * Converte números puros ou strings formatadas (ex: "1.234,56" ou "R$ 1.234,56") em float
 */
function parseNumeroPlanilha_(valor) {
  if (typeof valor === 'number') {
    return isNaN(valor) ? 0 : valor;
  }
  var str = String(valor || '').trim();
  if (!str) return 0;

  // Remove símbolo de moeda e espaços
  str = str.replace(/[R$\s]/g, '');

  // Se houver vírgula e ponto (formato pt-BR: 1.234,56), remove pontos de milhar e troca vírgula por ponto
  if (str.indexOf(',') !== -1 && str.indexOf('.') !== -1) {
    str = str.replace(/\./g, '').replace(',', '.');
  } else if (str.indexOf(',') !== -1) {
    str = str.replace(',', '.');
  }

  var num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

/**
 * Retorna todos os dados consolidados para a Central de Relatórios Gerenciais
 * Integrado com a aba "POSIÇÃO NO SIADS" (Col A: Código UG | Col B: Qtd Bens | Col C: Valor Bens)
 */
function getDadosRelatoriosGerenciais() {
  try {
    var ss = obterPlanilhaGerencial_();

    // 1. Mapeamento base de UGs (Aba UG)
    var sheetUg = ss.getSheetByName("UG");
    var dataUg = sheetUg ? sheetUg.getDataRange().getValues() : [];
    var ugsMap = {};
    var aliasParaCodigoUg = {};

    function criarObjetoUg_(codUg, nomeUg, siglaUg) {
      return {
        codigoUg: codUg,
        nomeUg: nomeUg || siglaUg || codUg,
        siglaUg: siglaUg || codUg,
        bensSiads: 0,
        valorSiads: 0,
        oficio: '-',
        qtdMembros: 0,
        tipoAtuacao: 'Sem comissão cadastrada',
        totalUas: 0,
        uasConcluidas: 0,
        uasEmAndamento: 0,
        uasSemCarga: 0,
        uasPendentes: 0,
        qtdInventariada: 0,
        conservacao: {
          EM_USO: 0,
          OCIOSO: 0,
          RECUPERAVEL: 0,
          ANTIECONOMICO: 0,
          IRRECUPERAVEL: 0,
          NAO_INFORMADO: 0
        },
        inserviveis: 0,
        semPlaqueta: 0,
        semPlaquetaComProcesso: 0,
        comCorresponsavel: 0
      };
    }

    for (var i = 1; i < dataUg.length; i++) {
      var codUg = normalizarTextoChave_(dataUg[i][0]);
      if (!codUg) continue;

      var nomeUg = String(dataUg[i][1] || '').trim();
      var siglaUg = normalizarTextoChave_(dataUg[i][2]) || codUg;

      ugsMap[codUg] = criarObjetoUg_(codUg, nomeUg, siglaUg);
      aliasParaCodigoUg[codUg] = codUg;
      aliasParaCodigoUg[siglaUg] = codUg;
    }

    function resolverUg(termoRaw) {
      var termo = normalizarTextoChave_(termoRaw) || 'NAO_INFORMADO';
      if (aliasParaCodigoUg[termo]) return aliasParaCodigoUg[termo];

      if (!ugsMap[termo]) {
        ugsMap[termo] = criarObjetoUg_(termo, termo, termo);
      }
      aliasParaCodigoUg[termo] = termo;
      return termo;
    }

    // 2. Leitura da aba "POSIÇÃO NO SIADS"
    // Coluna A [0]: Código da UG | Coluna B [1]: Quantidade de bens | Coluna C [2]: Valor dos bens
    var sheetSiads = ss.getSheetByName("POSIÇÃO NO SIADS");
    var dataSiads = sheetSiads ? sheetSiads.getDataRange().getValues() : [];

    for (var s = 1; s < dataSiads.length; s++) {
      var codUgSiadsRaw = dataSiads[s][0];
      if (!codUgSiadsRaw && codUgSiadsRaw !== 0) continue;

      var chaveUgSiads = resolverUg(codUgSiadsRaw);
      var qtdSiads = Math.round(parseNumeroPlanilha_(dataSiads[s][1]));
      var valSiads = parseNumeroPlanilha_(dataSiads[s][2]);

      // Acumula (+=) caso exista mais de uma linha para a mesma UG
      ugsMap[chaveUgSiads].bensSiads += qtdSiads;
      ugsMap[chaveUgSiads].valorSiads += valSiads;
    }

    // 3. Comissões Setoriais e Servidores Designados (Tabela 1) — Aba USUARIOS
    var sheetUsu = ss.getSheetByName("USUARIOS");
    var dataUsu = sheetUsu ? sheetUsu.getDataRange().getValues() : [];
    var totalServidoresDesignados = 0;
    var perfisComissao = ['PRESIDENTE', 'SUBSTITUTO', 'MEMBRO DA COMISSAO', 'MEMBRO DA COMISSÃO', 'GESTOR PATRIMONIAL'];

    for (var u = 1; u < dataUsu.length; u++) {
      var perfilUsu = normalizarTextoChave_(dataUsu[u][2]);
      var codUgUsu = normalizarTextoChave_(dataUsu[u][3]);
      var siglaUgUsu = normalizarTextoChave_(dataUsu[u][4]);
      var oficioUsu = String(dataUsu[u][6] || '').trim();

      if (perfisComissao.indexOf(perfilUsu) !== -1 && (codUgUsu || siglaUgUsu)) {
        var chaveUg = resolverUg(codUgUsu || siglaUgUsu);
        ugsMap[chaveUg].qtdMembros++;
        totalServidoresDesignados++;

        if (oficioUsu && ugsMap[chaveUg].oficio === '-') {
          ugsMap[chaveUg].oficio = oficioUsu;
        }
        if (perfilUsu === 'GESTOR PATRIMONIAL' && ugsMap[chaveUg].tipoAtuacao === 'Sem comissão cadastrada') {
          ugsMap[chaveUg].tipoAtuacao = 'Gestor Patrimonial';
        } else if (perfilUsu !== 'GESTOR PATRIMONIAL') {
          ugsMap[chaveUg].tipoAtuacao = 'Comissão Setorial';
        }
      }
    }

    // 4. Cobertura de Unidades Administrativas (ORGANOGRAMA)
    var sheetOrg = ss.getSheetByName("ORGANOGRAMA");
    var dataOrg = sheetOrg ? sheetOrg.getDataRange().getValues() : [];

    for (var o = 1; o < dataOrg.length; o++) {
      var codSipac = String(dataOrg[o][0] || '').trim();
      if (!codSipac) continue;

      var ugOrg = resolverUg(dataOrg[o][3]);
      var statusUa = String(dataOrg[o][5] || 'Pendente').trim();

      ugsMap[ugOrg].totalUas++;
      if (statusUa === 'Concluída') {
        ugsMap[ugOrg].uasConcluidas++;
      } else if (statusUa === 'Em andamento') {
        ugsMap[ugOrg].uasEmAndamento++;
      } else if (statusUa === 'Não possui carga patrimonial' || statusUa === 'Sem carga') {
        ugsMap[ugOrg].uasSemCarga++;
      } else {
        ugsMap[ugOrg].uasPendentes++;
      }
    }

    // 5. Processamento Global de Bens Inventariados (INVENTARIO_BENS)
    var sheetInv = ss.getSheetByName("INVENTARIO_BENS");
    var dataInv = sheetInv ? sheetInv.getDataRange().getValues() : [];

    var totaisConservacao = {
      EM_USO: 0, OCIOSO: 0, RECUPERAVEL: 0,
      ANTIECONOMICO: 0, IRRECUPERAVEL: 0, NAO_INFORMADO: 0
    };
    var motivosSemPlaqueta = {};
    var evolucaoMensal = {};
    var conversaoSiads = { comTombo: 0, atribuidoBolsista: 0, convertidos: 0, pendentes: 0 };

    var totalGeralInventariado = 0;
    var totalGeralSemPlaqueta = 0;
    var totalGeralComProcesso = 0;
    var totalGeralComCorresponsavel = 0;

    for (var k = 1; k < dataInv.length; k++) {
      var row = dataInv[k];
      if (!row[0] && !row[2] && !row[9]) continue;

      var chaveUgBem = resolverUg(row[2]);
      var qtd = parseInt(row[14], 10);
      if (isNaN(qtd) || qtd < 1) qtd = 1;

      var ugObj = ugsMap[chaveUgBem];
      ugObj.qtdInventariada += qtd;
      totalGeralInventariado += qtd;

      // Estado de Conservação
      var classeCons = classificarSituacaoConservacao_(row[10]);
      ugObj.conservacao[classeCons] += qtd;
      totaisConservacao[classeCons] += qtd;

      if (classeCons === 'OCIOSO' || classeCons === 'RECUPERAVEL' || classeCons === 'ANTIECONOMICO' || classeCons === 'IRRECUPERAVEL') {
        ugObj.inserviveis += qtd;
      }

      // Bens Sem Plaqueta
      var possuiTombamento = normalizarTextoChave_(row[4]);
      var numTombo = String(row[6] || '').trim();
      var possuiProcesso = normalizarTextoChave_(row[7]);
      var motivoSemPlaqueta = String(row[15] || '').trim() || 'Não classificado';

      if (possuiTombamento === 'NÃO' || possuiTombamento === 'NAO' || !numTombo || numTombo === '-') {
        ugObj.semPlaqueta += qtd;
        totalGeralSemPlaqueta += qtd;
        motivosSemPlaqueta[motivoSemPlaqueta] = (motivosSemPlaqueta[motivoSemPlaqueta] || 0) + qtd;

        if (possuiProcesso === 'SIM') {
          ugObj.semPlaquetaComProcesso += qtd;
          totalGeralComProcesso += qtd;
        }
      } else {
        conversaoSiads.comTombo++;
        var bolsista = String(row[18] || '').trim();
        var tomboConv = String(row[19] || '').trim();
        if (bolsista) conversaoSiads.atribuidoBolsista++;
        if (tomboConv) {
          conversaoSiads.convertidos++;
        } else {
          conversaoSiads.pendentes++;
        }
      }

      // Corresponsável
      var corresponsavel = String(row[12] || '').trim();
      if (corresponsavel && corresponsavel !== '-') {
        ugObj.comCorresponsavel += qtd;
        totalGeralComCorresponsavel += qtd;
      }

      // Evolução Mensal
      var dataRaw = row[1];
      if (dataRaw instanceof Date && !isNaN(dataRaw.getTime())) {
        var chaveMes = Utilities.formatDate(dataRaw, Session.getScriptTimeZone(), "yyyy-MM");
        evolucaoMensal[chaveMes] = (evolucaoMensal[chaveMes] || 0) + qtd;
      }
    }

    // 6. Totais Globais SIADS e Percentuais por UG
    var listaBrutaUgs = Object.keys(ugsMap).map(function(cod) { return ugsMap[cod]; });
    var totalBensSiads = listaBrutaUgs.reduce(function(acc, u) { return acc + u.bensSiads; }, 0);
    var totalValorSiads = listaBrutaUgs.reduce(function(acc, u) { return acc + u.valorSiads; }, 0);

    var listaUgs = listaBrutaUgs.map(function(u) {
      u.pctParticipacao = totalGeralInventariado > 0
        ? Number(((u.qtdInventariada / totalGeralInventariado) * 100).toFixed(1)) : 0;
      u.pctQtdSiads = totalBensSiads > 0
        ? Number(((u.bensSiads / totalBensSiads) * 100).toFixed(1)) : 0;
      u.pctValorSiads = totalValorSiads > 0
        ? Number(((u.valorSiads / totalValorSiads) * 100).toFixed(1)) : 0;
      u.pctCoberturaSiads = u.bensSiads > 0
        ? Number(((u.qtdInventariada / u.bensSiads) * 100).toFixed(1)) : null;
      u.diferencaSiads = u.qtdInventariada - u.bensSiads;
      u.pctUasConcluidas = u.totalUas > 0
        ? Math.round(((u.uasConcluidas + u.uasSemCarga) / u.totalUas) * 100) : 0;
      u.pctCorresponsavel = u.qtdInventariada > 0
        ? Math.round((u.comCorresponsavel / u.qtdInventariada) * 100) : 0;
      return u;
    });

    // Ordenação padrão por maior quantidade inventariada (desempatando por maior carga SIADS)
    listaUgs.sort(function(a, b) {
      if (b.qtdInventariada !== a.qtdInventariada) return b.qtdInventariada - a.qtdInventariada;
      return b.bensSiads - a.bensSiads;
    });

    var ugsComLevantamento = listaUgs.filter(function(u) { return u.qtdInventariada > 0; }).length;
    var ugsSemLevantamento = listaUgs.filter(function(u) { return u.qtdInventariada === 0; });

    var listaEvolucao = Object.keys(evolucaoMensal).sort().map(function(mes) {
      var partes = mes.split('-');
      return { mesRef: partes[1] + '/' + partes[0], quantidade: evolucaoMensal[mes] };
    });

    var listaMotivosSemPlaqueta = Object.keys(motivosSemPlaqueta).map(function(m) {
      return { motivo: m, quantidade: motivosSemPlaqueta[m] };
    }).sort(function(a, b) { return b.quantidade - a.quantidade; });

    return {
      geradoEm: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm"),
      resumoExecutivo: {
        totalUgs: listaUgs.length,
        ugsComLevantamento: ugsComLevantamento,
        ugsSemLevantamento: ugsSemLevantamento.length,
        totalServidoresDesignados: totalServidoresDesignados,
        totalBensSiads: totalBensSiads,
        totalValorSiads: Number(totalValorSiads.toFixed(2)),
        totalBensInventariados: totalGeralInventariado,
        pctCoberturaGlobal: totalBensSiads > 0 ? Number(((totalGeralInventariado / totalBensSiads) * 100).toFixed(1)) : null,
        totalSemPlaqueta: totalGeralSemPlaqueta,
        totalSemPlaquetaComProcesso: totalGeralComProcesso,
        pctCorresponsavelGlobal: totalGeralInventariado > 0 ? Math.round((totalGeralComCorresponsavel / totalGeralInventariado) * 100) : 0
      },
      ugs: listaUgs,
      totaisConservacao: totaisConservacao,
      motivosSemPlaqueta: listaMotivosSemPlaqueta,
      conversaoSiads: conversaoSiads,
      evolucaoMensal: listaEvolucao
    };
  } catch (e) {
    throw new Error("Erro ao gerar relatórios gerenciais: " + e.message);
  }
}