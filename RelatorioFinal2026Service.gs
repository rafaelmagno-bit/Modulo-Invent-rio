/**
 * SERVIÇO DE GERAÇÃO DO RELATÓRIO FINAL DO INVENTÁRIO 2026 (UFPE / PROAD / DGPD / CBMAC)
 * Incorpora os Ofícios Circulares nº 18, 21, 22 e 47/2026 e as Portarias das Comissões Setoriais (13/10/2026).
 */

var PROP_GEMINI_KEY_ = 'GEMINI_API_KEY';

/**
 * Relação oficial das Comissões Setoriais formalizadas nas Portarias publicadas em 13/10/2026
 */
var COMISSOES_PORTARIA_2026_ = [
  { sigla: 'GR', nome: 'Gabinete do Reitor', presidente: 'Designado em Portaria (13/10/2026)', substituto: '-' },
  { sigla: 'PROAD', nome: 'Pró-Reitoria de Administração', presidente: 'José Manoel Filho (SIAPE 1134161)', substituto: '-' },
  { sigla: 'PROGEPE', nome: 'Pró-Reitoria de Gestão de Pessoas e Qualidade de Vida', presidente: 'Luana Leite Pereira dos Santos (SIAPE 3288701)', substituto: 'Victor Matheus Leal Pereira (SIAPE 1209947)' },
  { sigla: 'PROPLAN', nome: 'Pró-Reitoria de Planejamento, Orçamento e Finanças', presidente: 'Tauan de Oliveira Saturnino (SIAPE 1161004)', substituto: 'Jansen Dodo da Silva Campos (SIAPE 1733495)' },
  { sigla: 'PROGRAD', nome: 'Pró-Reitoria de Graduação', presidente: 'Juliana Ferreira da Silva (SIAPE 3390671)', substituto: 'Marcela de Melo Soares (SIAPE 2649585)' },
  { sigla: 'PROPG', nome: 'Pró-Reitoria de Pós-Graduação', presidente: 'Nivia Carla da Silva de Vasconcelos (SIAPE 2114575)', substituto: 'Patricia Maciel de Santana Menezes (SIAPE 2339795)' },
  { sigla: 'PROEXT', nome: 'Pró-Reitoria de Extensão e Cultura', presidente: 'Alexandre Silva da Fonseca (SIAPE 3300825)', substituto: '-' },
  { sigla: 'PROPESQI', nome: 'Pró-Reitoria de Pesquisa e Inovação', presidente: 'Maria Clara da Silva Rocha (SIAPE 3453085)', substituto: 'Fabiana Alves do Nascimento (SIAPE 3270395)' },
  { sigla: 'PROPESQI/LIKA', nome: 'Instituto Keizo Asami (LIKA/PROPESQI)', presidente: 'Jose Luiz de Lima Filho (SIAPE 1133637)', substituto: 'Mariane Cajuba de Britto Lira Nogueira (SIAPE 1806262)' },
  { sigla: 'PROAES', nome: 'Pró-Reitoria de Assuntos Estudantis', presidente: 'Viviane Alves de Carvalho (SIAPE 2624718)', substituto: 'Solange Gomes Salazar da Silva (SIAPE 1959680)' },
  { sigla: 'BC', nome: 'Biblioteca Central', presidente: 'Jose Roberto Pimentel de Albuquerque (SIAPE 1733228)', substituto: 'Fernando Ayres da Silva (SIAPE 1915725)' },
  { sigla: 'EDITORA', nome: 'Editora UFPE', presidente: 'Natassia Taciana Coelho de Melo Silva (SIAPE 1900523)', substituto: '-' },
  { sigla: 'STI', nome: 'Superintendência de Tecnologia da Informação', presidente: 'Designado em Portaria (13/10/2026)', substituto: '-' },
  { sigla: 'SINFRA', nome: 'Superintendência de Infraestrutura', presidente: 'Roxana Alves de Siqueira (SIAPE 1906854)', substituto: 'Christina Carvalho de Brito (SIAPE 3390924)' },
  { sigla: 'SPO', nome: 'Superintendência de Projetos e Obras', presidente: 'Adriana Braz da Silva Velez (SIAPE 1964490)', substituto: 'Maria de Fatima Negreiros (SIAPE 1731532)' },
  { sigla: 'SUPERCOM', nome: 'Superintendência de Comunicação', presidente: 'Paulo Nogueira Dias (SIAPE 3250835)', substituto: 'Debora Ferreira de Lima (SIAPE 2212684)' },
  { sigla: 'CAC', nome: 'Centro de Artes e Comunicação', presidente: 'Arildo Andson da Silva Lima (SIAPE 3390981)', substituto: 'Edilene Cavalcante dos Santos (SIAPE 1133685)' },
  { sigla: 'CB', nome: 'Centro de Biociências', presidente: 'Stefani Driely de Souza Melo (SIAPE 1179319)', substituto: 'Wilson Torres Galindo (SIAPE 1132894)' },
  { sigla: 'CCEN', nome: 'Centro de Ciências Exatas e da Natureza', presidente: 'Designado em Portaria (13/10/2026)', substituto: '-' },
  { sigla: 'CCJ', nome: 'Centro de Ciências Jurídicas', presidente: 'Fabiana Cibele Leleu da Costa Araujo (SIAPE 2960422)', substituto: 'Mariana Fontes Xavier Correia (SIAPE 2278402)' },
  { sigla: 'CCM', nome: 'Centro de Ciências Médicas', presidente: 'Fredson Pereira Gonçalves (SIAPE 2103318)', substituto: 'Felipe Barbosa Cupertino (SIAPE 2265863)' },
  { sigla: 'CCS', nome: 'Centro de Ciências da Saúde', presidente: 'Igor Case de Carvalho Barbosa (SIAPE 2058579)', substituto: 'João Luiz da Hora Lira (SIAPE 1697574)' },
  { sigla: 'CCSA', nome: 'Centro de Ciências Sociais Aplicadas', presidente: 'Guilherme Jose Aragao Diniz (SIAPE 1960249)', substituto: 'Igor Falle Moreira Branco Gomes (SIAPE 1265914)' },
  { sigla: 'CE', nome: 'Centro de Educação', presidente: 'Ana Catarina Mascaro Grosso (SIAPE 1134124)', substituto: 'Danielle de Oliveira Almeida Nobre (SIAPE 3390817)' },
  { sigla: 'CFCH', nome: 'Centro de Filosofia e Ciências Humanas', presidente: 'Naeliton Souza Pinho (SIAPE 1281409)', substituto: 'Renata Karina Gonçalves Monteiro (SIAPE 3457638)' },
  { sigla: 'CIN', nome: 'Centro de Informática', presidente: 'João Vicente Pereira (SIAPE 3457656)', substituto: 'Rodrigo da Rocha Borges de Santana (SIAPE 2387883)' },
  { sigla: 'CTG', nome: 'Centro de Tecnologia e Geociências', presidente: 'Darlon da Costa Pinheiro (SIAPE 2013237)', substituto: 'Fabiano Monteiro Santos (SIAPE 1745056)' },
  { sigla: 'CAP', nome: 'Colégio de Aplicação', presidente: 'Kleverton Markelli Bezerra (SIAPE 1396096)', substituto: '-' },
  { sigla: 'CAA', nome: 'Centro Acadêmico do Agreste', presidente: 'Felipe José Freire Lopes (SIAPE 3390643)', substituto: 'Jailton Arruda de Souza e Silva (SIAPE 3427533)' },
  { sigla: 'CAV', nome: 'Centro Acadêmico de Vitória', presidente: 'Designado em Portaria (13/10/2026)', substituto: '-' },
  { sigla: 'CAS', nome: 'Centro Acadêmico do Sertão', presidente: 'Severino Martins dos Santos Neto (SIAPE 1328432)', substituto: 'Aloizio Lima Barbosa (SIAPE 1149925)' }
];

function salvarChaveApiGemini(apiKey) {
  var chave = String(apiKey || '').trim();
  if (!chave) {
    throw new Error('Informe uma chave de API válida do Google Gemini.');
  }
  PropertiesService.getScriptProperties().setProperty(PROP_GEMINI_KEY_, chave);
  var mascara = chave.length > 8
    ? chave.substring(0, 4) + '••••••••' + chave.substring(chave.length - 4)
    : '••••••••';

  return {
    sucesso: true,
    mensagem: 'Chave da API do Gemini salva com segurança no servidor.',
    mascara: mascara
  };
}

function verificarStatusChaveApiGemini() {
  var chave = PropertiesService.getScriptProperties().getProperty(PROP_GEMINI_KEY_) || '';
  if (!chave) {
    return { configurada: false, mascara: '' };
  }
  var mascara = chave.length > 8
    ? chave.substring(0, 4) + '••••••••' + chave.substring(chave.length - 4)
    : '••••••••';
  return { configurada: true, mascara: mascara };
}

/**
 * Consolida os dados do levantamento 2026, incorpora os Ofícios Circulares e Portarias
 * e gera os textos do Relatório Final via Gemini (ou contingência institucional)
 */
function gerarRelatorioFinal2026ComIA(parametros) {
  try {
    if (typeof getDadosRelatoriosGerenciais !== 'function') {
      throw new Error('A função getDadosRelatoriosGerenciais() não foi encontrada no projeto.');
    }

    var params = parametros || {};
    var config = {
      exercicio: '2026',
      oficiosExpedidos: String(params.oficiosExpedidos || 'Ofícios Circulares nº 18, 21 e 22/2026 – CBMAC-PROAD e Ofício Circular nº 47/2026 – DGPD-PROAD').trim(),
      portariaComissaoPermanente: String(params.portariaComissaoPermanente || 'Portaria de Pessoal UFPE (Comissão Permanente de Inventário 2026)').trim(),
      portariasSetoriais: String(params.portariasSetoriais || 'Portarias de Designação das Comissões Setoriais publicadas no Boletim Oficial da UFPE em 13/10/2026').trim(),
      dataOficioIndicacao: '21/08/2026 (Ofício Circular nº 18/2026 - prazo inicial 04/09/2026)',
      dataOficioAbertura: '10/09/2026 (Ofícios Circulares nº 21 e 22/2026)',
      dataAbertura: String(params.dataAbertura || '16/09/2026').trim(),
      dataTreinamento: String(params.dataTreinamento || '16/09/2026 (Webinar on-line via Google Meet, às 10h)').trim(),
      prazoComissoes: String(params.prazoComissoes || '25/09/2026 (prorrogado pelo Ofício Circular nº 22/2026)').trim(),
      periodoLevantamento: String(params.periodoLevantamento || '16/09/2026 a 04/12/2026 (prorrogado de 27/11/2026 pelo Ofício Circular nº 47/2026)').trim(),
      prazoEntregaSetorial: String(params.prazoEntregaSetorial || '04/12/2026 (via processo eletrônico SIPAC para CBMAC - 12.69.16)').trim(),
      periodoProcessamento: String(params.periodoProcessamento || '07/12/2026 a 31/12/2026').trim(),
      dataEncerramento: '31/12/2026',
      dataEmissaoRelatorio: String(params.dataEmissaoRelatorio || 'Recife, 30 de dezembro de 2026.').trim(),
      observacoesExtras: String(params.observacoesExtras || '').trim()
    };

    // 1. Consolida dados reais das abas do sistema
    var dados = getDadosRelatoriosGerenciais();
    var resumo = dados.resumoExecutivo || {};
    var ugs = dados.ugs || [];

    var ugsComComissao = ugs.filter(function(u) { return u.tipoAtuacao === 'Comissão Setorial'; }).length;
    var ugsComGestor = ugs.filter(function(u) { return u.tipoAtuacao === 'Gestor Patrimonial'; }).length;
    var ugsSemComissao = ugs.filter(function(u) { return u.tipoAtuacao === 'Sem comissão cadastrada'; }).map(function(u) { return u.siglaUg; });
    var ugsSemLevantamento = ugs.filter(function(u) { return u.qtdInventariada === 0; }).map(function(u) { return u.siglaUg + ' (' + u.codigoUg + ')'; });

    var top5Inventariadas = ugs
      .filter(function(u) { return u.qtdInventariada > 0; })
      .slice(0, 6)
      .map(function(u) {
        return {
          sigla: u.siglaUg,
          nome: u.nomeUg,
          qtdInventariada: u.qtdInventariada,
          pctTotal: u.pctParticipacao,
          bensSiads: u.bensSiads,
          pctCoberturaSiads: u.pctCoberturaSiads,
          emUso: u.conservacao.EM_USO,
          inserviveis: u.inserviveis
        };
      });

    var top5Inserviveis = ugs
      .filter(function(u) { return u.inserviveis > 0; })
      .slice()
      .sort(function(a, b) { return b.inserviveis - a.inserviveis; })
      .slice(0, 5)
      .map(function(u) {
        return { sigla: u.siglaUg, inserviveis: u.inserviveis };
      });

    var payloadAnalitico = {
      exercicio: '2026',
      atosNormativosOficiais2026: {
        oficiosCirculares: [
          {
            numero: 'Ofício Circular nº 18/2026 - CBMAC-PROAD (12.69.16)',
            protocolo: '23076.063750/2026-64',
            data: '21/08/2026',
            objeto: 'Solicitação de indicação formal dos membros das Comissões Setoriais (Presidente, Substituto e Membros) via SIPAC até 04/09/2026 e aviso da informatização do levantamento por link eletrônico.'
          },
          {
            numero: 'Ofício Circular nº 21/2026 - CBMAC-PROAD (12.69.16)',
            protocolo: '23076.071144/2026-52',
            data: '10/09/2026',
            objeto: 'Abertura oficial do Inventário Anual de Bens Móveis 2026 a partir de 16/09/2026 (IN nº 205/1988, itens 8 e 8.1 "a"), divulgação do Treinamento on-line via Google Meet em 16/09/2026 às 10h, disponibilização de tutoriais em www.ufpe.br/proad/patrimonio e prazo inicial de entrega setorial até 27/11/2026.'
          },
          {
            numero: 'Ofício Circular nº 22/2026 - CBMAC-PROAD (12.69.16)',
            protocolo: '23076.071149/2026-14',
            data: '10/09/2026',
            objeto: 'Prorrogação do prazo para indicação formal das Comissões Setoriais até 25/09/2026.'
          },
          {
            numero: 'Ofício Circular nº 47/2026 - DGPD-PROAD (12.69.02)',
            protocolo: '23076.093869/2026-02',
            data: '23/11/2026',
            objeto: 'Prorrogação do prazo final para conclusão do levantamento e entrega dos Relatórios de Inventário Setorial via SIPAC (12.69.16) de 27/11/2026 para 04/12/2026, fixando o período de processamento e emissão do Relatório Geral de 07/12/2026 a 31/12/2026.'
          }
        ],
        portariasComissoesSetoriais: {
          dataPublicacao: '13/10/2026',
          totalComissoesPublicadas: COMISSOES_PORTARIA_2026_.length,
          unidadesDesignadas: COMISSOES_PORTARIA_2026_.map(function(c) { return c.sigla; })
        },
        parametrosUsuario: config
      },
      totaisGerais: {
        totalUgsCadastradas: resumo.totalUgs || 0,
        ugsComLevantamento: resumo.ugsComLevantamento || 0,
        ugsSemLevantamentoCount: resumo.ugsSemLevantamento || 0,
        ugsSemLevantamentoLista: ugsSemLevantamento,
        ugsComComissaoSetorial: ugsComComissao,
        ugsComGestorPatrimonial: ugsComGestor,
        ugsSemComissaoLista: ugsSemComissao,
        totalServidoresDesignados: resumo.totalServidoresDesignados || 0,
        totalBensSiads: resumo.totalBensSiads || 0,
        totalValorSiadsReais: resumo.totalValorSiads || 0,
        totalBensInventariados: resumo.totalBensInventariados || 0,
        pctCoberturaGlobalSiads: resumo.pctCoberturaGlobal,
        conservacaoGlobal: dados.totaisConservacao || {},
        totalSemPlaqueta: resumo.totalSemPlaqueta || 0,
        totalSemPlaquetaComProcesso: resumo.totalSemPlaquetaComProcesso || 0,
        motivosSemPlaquetaTop: (dados.motivosSemPlaqueta || []).slice(0, 5),
        conversaoSiadsBolsistas: dados.conversaoSiads || {},
        pctCorresponsavelGlobal: resumo.pctCorresponsavelGlobal || 0
      },
      destaquesUgs: {
        maioresInventariadas: top5Inventariadas,
        maioresInserviveis: top5Inserviveis
      }
    };

    var apiKey = PropertiesService.getScriptProperties().getProperty(PROP_GEMINI_KEY_) || '';
    var textosGerados = null;
    var usadoIA = false;
    var avisoIA = null;

    if (apiKey) {
      try {
        textosGerados = chamarGeminiParaRelatorio2026_(apiKey, payloadAnalitico);
        usadoIA = true;
      } catch (errIa) {
        Logger.log('Falha ao chamar Gemini API, usando fallback estruturado: ' + errIa.message);
        avisoIA = 'Não foi possível conectar à API do Gemini (' + errIa.message + '). O texto foi gerado pelo modelo institucional automático.';
        textosGerados = gerarNarrativaContingencia2026_(payloadAnalitico);
      }
    } else {
      avisoIA = 'Chave da API do Gemini não configurada. O texto foi gerado pelo modelo institucional automático (configure sua chave para redação personalizada com IA).';
      textosGerados = gerarNarrativaContingencia2026_(payloadAnalitico);
    }

    return {
      usadoIA: usadoIA,
      avisoIA: avisoIA,
      parametros: config,
      comissoesPortaria2026: COMISSOES_PORTARIA_2026_,
      textos: textosGerados,
      dadosConsolidados: dados
    };
  } catch (e) {
    throw new Error('Erro ao gerar Relatório Final 2026: ' + e.message);
  }
}

function chamarGeminiParaRelatorio2026_(apiKey, payloadAnalitico) {
  var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(apiKey);

  var promptSistema = [
    'Você é um especialista sênior em Gestão Patrimonial Pública Federal (UFPE / PROAD / Diretoria de Gestão Patrimonial e Documental - DGPD / Coordenação de Bens Móveis e Almoxarifado Central - CBMAC).',
    'Redija os capítulos textuais oficiais do RELATÓRIO DE INVENTÁRIO ANUAL DOS BENS MÓVEIS DA UFPE — EXERCÍCIO 2026, seguindo o padrão institucional da UFPE.',
    '',
    'REGRAS OBRIGATÓRIAS:',
    '1. NUNCA invente números, protocolos, portarias ou datas. Utilize EXCLUSIVAMENTE os dados do JSON de entrada.',
    '2. Cite nominalmente os atos oficiais de 2026 fornecidos no JSON: Ofício Circular nº 18/2026 - CBMAC-PROAD (Protocolo 23076.063750/2026-64, de 21/08/2026), Ofício Circular nº 21/2026 - CBMAC-PROAD (Protocolo 23076.071144/2026-52, de 10/09/2026 - abertura em 16/09/2026 e Webinar às 10h), Ofício Circular nº 22/2026 - CBMAC-PROAD (Protocolo 23076.071149/2026-14, de 10/09/2026 - prorrogação de indicação das comissões para 25/09/2026) e Ofício Circular nº 47/2026 - DGPD-PROAD (Protocolo 23076.093869/2026-02, de 23/11/2026 - prorrogação da entrega setorial de 27/11/2026 para 04/12/2026), bem como as Portarias de Designação das Comissões Setoriais publicadas em 13/10/2026.',
    '3. Mantenha o embasamento legal: Lei nº 4.320/1964 (art. 96), Decreto nº 9.373/2018 (art. 3º - ocioso, recuperável, antieconômico e irrecuperável), Decreto-Lei nº 200/1967, IN SEDAP nº 205/1988 (itens 8 e 8.1 "a"), IN DASP nº 142/1983, Acórdão TCU nº 7.232/2017 - 2ª Câmara e Resolução CONSAD/UFPE nº 03/2018.',
    '4. Destaque a modernização de 2026 com a adoção do sistema informatizado específico (Módulo Inventário) via link eletrônico para coleta, vinculação de corresponsáveis, controle de bens sem plaqueta e conversão SIPAC -> SIADS.',
    '5. Considere as regras institucionais recorrentes da UFPE: bens cedidos ao Hospital das Clínicas sob gestão da EBSERH (levantamento a cargo da cessionária) e unidades sem UG própria no SIAFI consolidadas junto ao Gabinete do Reitor (quando aplicável).',
    '6. Retorne APENAS um objeto JSON válido com as chaves exatas solicitadas, usando parágrafos separados por \\n\\n (sem Markdown #, ** ou tabelas dentro dos textos).'
  ].join('\n');

  var userPrompt = 'Com base nos atos oficiais e dados consolidados do Inventário 2026 abaixo, redija todos os capítulos textuais do Relatório Final:\n\n' + JSON.stringify(payloadAnalitico);

  var body = {
    systemInstruction: { parts: [{ text: promptSistema }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          introducao: { type: 'STRING' },
          cronogramaTexto: { type: 'STRING' },
          capacitacao: { type: 'STRING' },
          comissaoInventariante: { type: 'STRING' },
          metodologia: { type: 'STRING' },
          comunicacao: { type: 'STRING' },
          analiseDadosGerais: { type: 'STRING' },
          analiseConservacaoInserviveis: { type: 'STRING' },
          analiseIndicadoresComplementares: { type: 'STRING' },
          consideracoesFinais: { type: 'STRING' }
        },
        required: [
          'introducao', 'cronogramaTexto', 'capacitacao', 'comissaoInventariante',
          'metodologia', 'comunicacao', 'analiseDadosGerais',
          'analiseConservacaoInserviveis', 'analiseIndicadoresComplementares', 'consideracoesFinais'
        ]
      }
    }
  };

  var response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });

  var code = response.getResponseCode();
  var textResp = response.getContentText();
  if (code !== 200) {
    throw new Error('HTTP ' + code);
  }

  var parsed = JSON.parse(textResp);
  var rawJsonText = parsed && parsed.candidates && parsed.candidates[0] &&
    parsed.candidates[0].content && parsed.candidates[0].content.parts &&
    parsed.candidates[0].content.parts[0] && parsed.candidates[0].content.parts[0].text;

  if (!rawJsonText) {
    throw new Error('Resposta vazia retornada pelo modelo Gemini.');
  }

  return JSON.parse(rawJsonText);
}

/**
 * Gerador institucional determinístico com todos os dados reais dos Ofícios e Portarias 2026
 */
function gerarNarrativaContingencia2026_(p) {
  var t = p.totaisGerais;
  var cfg = p.parametrosInstitucionais;
  var cons = t.conservacaoGlobal || {};
  var conv = t.conversaoSiadsBolsistas || {};

  var topUgsTexto = (p.destaquesUgs.maioresInventariadas || [])
    .slice(0, 5)
    .map(function(u) { return u.nome + ' (' + u.sigla + ', com ' + u.qtdInventariada.toLocaleString('pt-BR') + ' itens)'; })
    .join(', ');

  var ugsPendentesTexto = t.ugsSemLevantamentoCount > 0
    ? 'Registre-se que ' + t.ugsSemLevantamentoCount + ' Unidade(s) Gestora(s) (' + t.ugsSemLevantamentoLista.join(', ') + ') não apresentaram registros de levantamento até o encerramento desta consolidação.'
    : 'Todas as Unidades Gestoras participantes concluíram o envio dos seus respectivos levantamentos.';

  return {
    introducao:
      'O inventário físico é um instrumento de controle administrativo e contábil que tem por finalidade comprovar a quantidade e o valor dos bens patrimoniais pertencentes ao acervo da Universidade Federal de Pernambuco (UFPE), demonstrando a posição patrimonial da instituição ao encerramento do exercício de 2026. Para tanto, são executados procedimentos voltados à verificação da existência física dos bens, atualização dos registros cadastrais, confirmação da responsabilidade dos servidores detentores de carga, confronto entre o saldo registrado no Sistema Integrado de Gestão Patrimonial (SIADS) e o levantamento físico, além de fornecer subsídios gerenciais e compor a prestação de contas consolidada aos órgãos de controle, em atendimento aos itens 8 e 8.1 "a" da Instrução Normativa SEDAP nº 205/1988 e ao art. 96 da Lei nº 4.320/1964.\n\n' +
      'Neste contexto, o presente relatório apresenta os resultados consolidados e os aspectos relevantes do levantamento dos bens móveis permanentes da UFPE referente ao exercício de 2026, formalmente aberto em 16 de setembro de 2026 por meio do Ofício Circular nº 21/2026 – CBMAC-PROAD.',

    cronogramaTexto:
      'Com o objetivo de assegurar previsibilidade, padronização e eficácia na execução dos procedimentos do Inventário 2026, foi estabelecido e divulgado o Cronograma Geral no Ofício Circular nº 21/2026 – CBMAC-PROAD (12.69.16), posteriormente atualizado pelo Ofício Circular nº 47/2026 – DGPD-PROAD (12.69.02), emitido em 23 de novembro de 2026 (Protocolo nº 23076.093869/2026-02), que prorrogou o prazo final para conclusão do levantamento e entrega dos relatórios setoriais de 27 de novembro de 2026 para 04 de dezembro de 2026.',

    capacitacao:
      'Para uniformização dos procedimentos e orientação técnica dos servidores designados, a Coordenação de Bens Móveis e Almoxarifado Central (CBMAC/DGPD/PROAD) realizou treinamento on-line (Webinar) via Google Meet no dia 16 de setembro de 2026, às 10 horas, conforme divulgado no Ofício Circular nº 21/2026 – CBMAC-PROAD. Na capacitação foram abordados a base legal do inventário anual, o cronograma de 2026, as atribuições dos Presidentes, Substitutos e Membros das Comissões Setoriais, a operacionalização do novo ambiente eletrônico de levantamento, o tratamento de ocorrências específicas (bens sem plaqueta, bens de convênios, aquisições recentes, bens de terceiros e particulares) e os critérios de classificação do estado de conservação previstos no Decreto nº 9.373/2018. Todos os manuais, tutoriais e orientações permaneceram disponíveis na página institucional www.ufpe.br/proad/patrimonio (aba Inventário de bens móveis).',

    comissaoInventariante:
      'Os trabalhos de coordenação, acompanhamento técnico e consolidação geral do inventário anual foram conduzidos pela Comissão Permanente de Inventário (' + cfg.portariaComissaoPermanente + '), sob a supervisão da Diretoria de Gestão Patrimonial e Documental (DGPD) e da Coordenação de Bens Móveis e Almoxarifado Central (CBMAC/PROAD).\n\n' +
      'No âmbito descentralizado, o inventário foi executado de forma centralizada por Unidade Gestora (UG) pelas respectivas Comissões Setoriais de Inventário de Bens Móveis 2026, formalmente designadas por meio das Portarias de Pessoal publicadas no Boletim Oficial da UFPE em 13 de outubro de 2026, abrangendo 31 comissões setoriais formalizadas (conforme detalhado na Tabela 2), cabendo aos respectivos Presidentes e Substitutos a distribuição das tarefas, supervisão e encaminhamento do relatório setorial assinado eletronicamente via SIPAC.',

    metodologia:
      'Em evolução ao modelo adotado nos exercícios anteriores e concretizando a recomendação de modernização tecnológica registrada no relatório de 2025, o Inventário Anual de 2026 passou a ser executado por meio de sistema informatizado específico (Módulo Inventário), acessado via link eletrônico conforme anunciado no Ofício Circular nº 18/2026 – CBMAC-PROAD, estruturado em quatro etapas: Levantamento Físico Setorial, Crítica e Saneamento dos Registros, Processamento/Conversão SIADS e Emissão do Relatório Final.\n\n' +
      'Na etapa de levantamento (16/09/2026 a 04/12/2026), as Comissões Setoriais e Gestores Patrimoniais realizaram a verificação física in loco nas Unidades Administrativas (UAs), registrando diretamente no sistema o tombamento, descrição, localização física, estado de conservação, corresponsável patrimonial e classificação detalhada dos bens sem plaqueta. Encerrada a entrega setorial via processo eletrônico SIPAC direcionado à CBMAC (código 12.69.16), a equipe técnica e os bolsistas de apoio procederam ao processamento dos dados e à conversão dos registros patrimoniais entre o SIPAC e o SIADS (07/12/2026 a 31/12/2026).',

    comunicacao:
      'A comunicação institucional do Inventário Anual de Bens Móveis 2026 foi realizada mediante expedição de quatro Ofícios Circulares eletrônicos via SIPAC a todos os servidores e dirigentes das Unidades Gestoras da UFPE:\n\n' +
      '• Ofício Circular nº 18/2026 – CBMAC-PROAD (12.69.16), Protocolo nº 23076.063750/2026-64, emitido em 21 de agosto de 2026: solicitou a indicação formal dos membros das Comissões Setoriais (Presidente, Substituto e Membros) até 04/09/2026 e comunicou a adoção do preenchimento por meio de link eletrônico;\n' +
      '• Ofício Circular nº 21/2026 – CBMAC-PROAD (12.69.16), Protocolo nº 23076.071144/2026-52, emitido em 10 de setembro de 2026: comunicou a abertura do Inventário 2026 em 16/09/2026, divulgou o treinamento on-line e estabeleceu as diretrizes operacionais e o cronograma inicial;\n' +
      '• Ofício Circular nº 22/2026 – CBMAC-PROAD (12.69.16), Protocolo nº 23076.071149/2026-14, emitido em 10 de setembro de 2026: prorrogou o prazo para indicação formal das Comissões Setoriais até 25 de setembro de 2026;\n' +
      '• Ofício Circular nº 47/2026 – DGPD-PROAD (12.69.02), Protocolo nº 23076.093869/2026-02, emitido em 23 de novembro de 2026: prorrogou o prazo final de conclusão do levantamento e encaminhamento dos relatórios setoriais via SIPAC para o dia 04 de dezembro de 2026.',

    analiseDadosGerais:
      'Para a execução do inventário do exercício de 2026, foram formalizadas 31 Comissões Setoriais nas Portarias publicadas em 13 de outubro de 2026, registrando-se no sistema informatizado ' + t.ugsComComissaoSetorial + ' UGs com Comissão Setorial ativa e ' + t.ugsComGestorPatrimonial + ' com Gestor Patrimonial, totalizando ' + t.totalServidoresDesignados + ' servidores designados em atuação. ' + ugsPendentesTexto + '\n\n' +
      'Registre-se que os bens pertencentes à UFPE localizados no Hospital das Clínicas permanecem cedidos à Empresa Brasileira de Serviços Hospitalares (EBSERH), competindo à cessionária a execução do respectivo levantamento patrimonial. Da mesma forma, eventuais unidades administrativas sem código próprio de Unidade Gestora no SIAFI têm seus registros consolidados junto ao Gabinete do Reitor.\n\n' +
      'Ao todo, foram inventariados fisicamente ' + t.totalBensInventariados.toLocaleString('pt-BR') + ' bens móveis permanentes distribuídos entre ' + t.ugsComLevantamento + ' Unidades Gestoras com levantamento registrado, frente a uma carga patrimonial de ' + t.totalBensSiads.toLocaleString('pt-BR') + ' itens no SIADS' + (t.pctCoberturaGlobalSiads !== null ? ' (cobertura física global de ' + t.pctCoberturaGlobalSiads + '%)' : '') + '. Os maiores volumes inventariados concentraram-se nas seguintes unidades: ' + (topUgsTexto || 'conforme detalhado na Tabela 5') + '.',

    analiseConservacaoInserviveis:
      'A classificação do estado de conservação dos bens inventariados observou rigorosamente os critérios estabelecidos pelo Decreto nº 9.373/2018 (art. 3º), distinguindo os bens em pleno uso daqueles classificados como inservíveis (ociosos, recuperáveis, antieconômicos e irrecuperáveis). Do total de ' + t.totalBensInventariados.toLocaleString('pt-BR') + ' itens levantados, ' + (cons.EM_USO || 0).toLocaleString('pt-BR') + ' encontram-se em uso regular, enquanto ' + ((cons.OCIOSO || 0) + (cons.RECUPERAVEL || 0) + (cons.ANTIECONOMICO || 0) + (cons.IRRECUPERAVEL || 0)).toLocaleString('pt-BR') + ' itens foram identificados como inservíveis (' + (cons.OCIOSO || 0).toLocaleString('pt-BR') + ' ociosos, ' + (cons.RECUPERAVEL || 0).toLocaleString('pt-BR') + ' recuperáveis, ' + (cons.ANTIECONOMICO || 0).toLocaleString('pt-BR') + ' antieconômicos e ' + (cons.IRRECUPERAVEL || 0).toLocaleString('pt-BR') + ' irrecuperáveis), fornecendo subsídio direto para as ações de reaproveitamento interno e alienação/desfazimento.',

    analiseIndicadoresComplementares:
      'Com a informatização do processo no exercício de 2026, foi possível apurar indicadores gerenciais detalhados de saneamento e governança patrimonial: foram contabilizados ' + t.totalSemPlaqueta.toLocaleString('pt-BR') + ' itens sem plaqueta física de tombamento (dos quais ' + t.totalSemPlaquetaComProcesso.toLocaleString('pt-BR') + ' já possuem processo administrativo de regularização vinculado), atingiu-se o índice de ' + t.pctCorresponsavelGlobal + '% de bens com corresponsável patrimonial identificado em campo, e foram convertidos ' + (conv.convertidos || 0).toLocaleString('pt-BR') + ' registros de tombamento SIPAC → SIADS pela equipe técnica de apoio.',

    consideracoesFinais:
      'A conclusão do Inventário Anual de Bens Móveis referente ao exercício de 2026 consolida um avanço estrutural na gestão patrimonial da UFPE, evidenciado pela substituição das planilhas manuais pelo sistema informatizado específico (Módulo Inventário) e pela formalização ampla das Comissões Setoriais por portaria.\n\n' +
      'Ressalte-se que a persistência da omissão ou o descumprimento reiterado das obrigações de inventário por parte das unidades gestoras inadimplentes poderá ensejar a instauração de processo administrativo de apuração de responsabilidade, nos termos da legislação vigente, quando caracterizada conduta omissiva que comprometa a regularidade da gestão patrimonial institucional.\n\n' +
      'Concluídos os trabalhos do exercício de 2026 dentro do cronograma atualizado pelo Ofício Circular nº 47/2026 – DGPD-PROAD, submetemos o presente Relatório Final à apreciação superior e damos por encerrado o inventário anual.'
  };
}