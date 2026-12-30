/**
 * SERVIÇO DE GERAÇÃO DO RELATÓRIO FINAL DO INVENTÁRIO 2026 (UFPE / PROAD / DGPD / CBMAC)
 * Padrão institucional alinhado ao Relatório Final de Inventário 2025.
 * Incorpora:
 * - Ofícios Circulares nº 18, 21, 22/2026 (CBMAC-PROAD) e nº 47/2026 (DGPD-PROAD)
 * - Portarias de Designação das Comissões Setoriais (13/10/2026)
 * - Transcrição do Webinar de Treinamento sobre Inventário 2026 (16/09/2026)
 * - Série histórica oficial de entregas (2020–2025) para comparativo com 2026
 */

var PROP_GEMINI_KEY_ = 'GEMINI_API_KEY';

/**
 * Composição oficial da Comissão Permanente de Inventário – CPI 2026
 * Fonte: Portaria nº 5918, de 11 de dezembro de 2026 (Processo nº 23076.098524/2026-29)
 */
var COMISSAO_PERMANENTE_2026_ = {
  portaria: 'Portaria nº 5918, de 11 de dezembro de 2026',
  processo: '23076.098524/2026-29',
  membros: [
    { nome: 'Genilson Barbosa da Silva', siape: '1132792', lotacao: 'Coordenação de Transportes - DGPD/PROAD' },
    { nome: 'Alberto Jordão de Souza', siape: '1131999', lotacao: 'Coordenação de Transportes - DGPD/PROAD' },
    { nome: 'Fernando Tavares Pinto', siape: '1132860', lotacao: 'Coordenação de Transportes - DGPD/PROAD' },
    { nome: 'Augusto César Magalhães Nunes Lopes', siape: '3390925', lotacao: 'Coordenação de Transportes - DGPD/PROAD' },
    { nome: 'José Carlos da Silva', siape: '1134274', lotacao: 'Divisão de Almoxarifado Central - DGPD/PROAD' }
  ]
};

/**
 * Mapa consolidado dos números das Portarias vigentes das Comissões Setoriais 2026
 * Fonte: COMISSÕES SETORIAIS CONSOLIDADAS.pdf (Processo nº 23076.078311/2026-58)
 */
var MAPA_PORTARIAS_SETORIAIS_2026_ = {
  // Administração Central / Pró-Reitorias / Superintendências / Órgãos Suplementares
  GR: '6157/2026',              // Revogou a Portaria nº 4446/2026
  PROAD: '4447/2026',
  PROAES: '4400/2026',
  PROEXT: '4180/2026',
  PROEXC: '4180/2026',          // Alias de PROEXT
  PROGEPE: '6154/2026',         // Revogou a Portaria nº 4439/2026
  PROGRAD: '4431/2026',
  PROPESQI: '4442/2026',
  'PROPESQI/LIKA': '6155/2026', // Revogou a Portaria nº 4441/2026
  LIKA: '6155/2026',            // Alias de PROPESQI/LIKA
  ILIKA: '6155/2026',           // Alias de PROPESQI/LIKA
  PROPG: '4434/2026',
  PROPLAN: '4430/2026',
  SINFRA: '4445/2026',
  SPO: '4436/2026',
  STI: '4443/2026',
  SUPERCOM: '6150/2026',        // Revogou a Portaria nº 4365/2026
  BC: '4435/2026',
  EDITORA: '4437/2026',
  EDUFPE: '4437/2026',          // Alias de EDITORA
  NTVRU: '',                    // Não consta no PDF consolidado

  // Centros Acadêmicos e Colégio de Aplicação
  CAA: '4440/2026',
  CAC: '4399/2026',
  CAP: '4448/2026',
  CAS: '4398/2026',
  CAV: '4432/2026',
  CB: '6149/2026',              // Revogou a Portaria nº 4364/2026
  CCEN: '4397/2026',
  CCJ: '4428/2026',
  CCM: '4401/2026',
  CCS: '6151/2026',             // Revogou a Portaria nº 4366/2026
  CCSA: '4429/2026',
  CE: '6152/2026',              // Revogou a Portaria nº 4433/2026
  CFCH: '6156/2026',            // Revogou a Portaria nº 4444/2026
  CIN: '6148/2026',             // Revogou a Portaria nº 4363/2026
  CTG: '6153/2026'              // Revogou a Portaria nº 4438/2026
};

/**
 * Retorna exclusivamente o número da Portaria da UG (ex.: "4447/2026").
 * Descarta qualquer referência a "Ofício" de indicação.
 */
function obterNumeroPortariaSetorial_(siglaUg, valorAtualPlanilha) {
  var sigla = String(siglaUg || '').trim().toUpperCase();
  if (MAPA_PORTARIAS_SETORIAIS_2026_[sigla]) {
    return MAPA_PORTARIAS_SETORIAIS_2026_[sigla];
  }

  // Fallback: se a planilha já trouxer uma Portaria (e não um Ofício), aproveita apenas o número
  var texto = String(valorAtualPlanilha || '').trim();
  if (texto && !/of[ií]cio/i.test(texto)) {
    var limpo = texto.replace(/^portaria\s*(de\s*pessoal\s*)?(n[.º°]*\s*)?/i, '').trim();
    if (limpo) return limpo;
  }

  return '-';
}

/**
 * Relação oficial consolidada das 31 Comissões Setoriais de Inventário de Bens Móveis 2026
 * Fonte: COMISSÕES SETORIAIS CONSOLIDADAS.pdf (Processo nº 23076.078311/2026-58)
 * Portarias vigentes emitidas em 06/10, 14/10, 15/10 e atualizações de 23/12/2026 (Total: 449 designados)
 */
var COMISSOES_PORTARIA_2026_ = [
  // Administração Central, Pró-Reitorias, Superintendências e Órgãos Suplementares
  { sigla: 'GR', nome: 'Gabinete do Reitor', portaria: '6157/2026', data: '23/12/2026', presidente: 'Ina Maria de Alcantara Mendonça (SIAPE 1937948)', substituto: 'Alfredo Telles de Moraes Neto (SIAPE 1134234)', qtdMembros: 18 },
  { sigla: 'PROAD', nome: 'Pró-Reitoria de Administração', portaria: '4447/2026', data: '15/10/2026', presidente: 'José Manoel Filho (SIAPE 1134161)', substituto: '-', qtdMembros: 11 },
  { sigla: 'PROAES', nome: 'Pró-Reitoria de Assuntos Estudantis', portaria: '4400/2026', data: '14/10/2026', presidente: 'Viviane Alves de Carvalho (SIAPE 2624718)', substituto: 'Solange Gomes Salazar da Silva (SIAPE 1959680)', qtdMembros: 9 },
  { sigla: 'PROEXT', nome: 'Pró-Reitoria de Extensão e Cultura', portaria: '4180/2026', data: '06/10/2026', presidente: 'Alexandre Silva da Fonseca (SIAPE 3300825)', substituto: '-', qtdMembros: 6 },
  { sigla: 'PROGEPE', nome: 'Pró-Reitoria de Gestão de Pessoas e Qualidade de Vida', portaria: '6154/2026', data: '23/12/2026', presidente: 'Luana Leite Pereira dos Santos (SIAPE 3288701)', substituto: 'Victor Matheus Leal Pereira (SIAPE 1209947)', qtdMembros: 22 },
  { sigla: 'PROGRAD', nome: 'Pró-Reitoria de Graduação', portaria: '4431/2026', data: '15/10/2026', presidente: 'Juliana Ferreira da Silva (SIAPE 3390671)', substituto: 'Marcela de Melo Soares (SIAPE 2649585)', qtdMembros: 32 },
  { sigla: 'PROPESQI', nome: 'Pró-Reitoria de Pesquisa e Inovação', portaria: '4442/2026', data: '15/10/2026', presidente: 'Maria Clara da Silva Rocha (SIAPE 3453085)', substituto: 'Fabiana Alves do Nascimento (SIAPE 3270395)', qtdMembros: 6 },
  { sigla: 'PROPESQI/LIKA', nome: 'Pró-Reitoria de Pesquisa e Inovação (LIKA)', portaria: '6155/2026', data: '23/12/2026', presidente: 'Jose Luiz de Lima Filho (SIAPE 1133637)', substituto: 'Mariane Cajuba de Britto Lira Nogueira (SIAPE 1806262)', qtdMembros: 11 },
  { sigla: 'PROPG', nome: 'Pró-Reitoria de Pós-Graduação', portaria: '4434/2026', data: '15/10/2026', presidente: 'Nivia Carla da Silva de Vasconcelos (SIAPE 2114575)', substituto: 'Patricia Maciel de Santana Menezes (SIAPE 2339795)', qtdMembros: 4 },
  { sigla: 'PROPLAN', nome: 'Pró-Reitoria de Planejamento, Orçamento e Finanças', portaria: '4430/2026', data: '15/10/2026', presidente: 'Tauan de Oliveira Saturnino (SIAPE 1161004)', substituto: 'Jansen Dodo da Silva Campos (SIAPE 1733495)', qtdMembros: 29 },
  { sigla: 'SINFRA', nome: 'Superintendência de Infraestrutura', portaria: '4445/2026', data: '15/10/2026', presidente: 'Roxana Alves de Siqueira (SIAPE 1906854)', substituto: 'Christina Carvalho de Brito (SIAPE 3390924)', qtdMembros: 6 },
  { sigla: 'SPO', nome: 'Superintendência de Projetos e Obras', portaria: '4436/2026', data: '15/10/2026', presidente: 'Adriana Braz da Silva Velez (SIAPE 1964490)', substituto: 'Maria de Fatima Negreiros (SIAPE 1731532)', qtdMembros: 4 },
  { sigla: 'STI', nome: 'Superintendência de Tecnologia da Informação', portaria: '4443/2026', data: '15/10/2026', presidente: 'Marlene Branco da Silva (SIAPE 1132727)', substituto: 'Nadja Medeiros Justino da Silva (SIAPE 1131799)', qtdMembros: 8 },
  { sigla: 'SUPERCOM', nome: 'Superintendência de Comunicação', portaria: '6150/2026', data: '23/12/2026', presidente: 'Paulo Nogueira Dias (SIAPE 3250835)', substituto: 'Debora Ferreira de Lima (SIAPE 2212684)', qtdMembros: 16 },
  { sigla: 'BC', nome: 'Biblioteca Central', portaria: '4435/2026', data: '15/10/2026', presidente: 'Jose Roberto Pimentel de Albuquerque (SIAPE 1733228)', substituto: 'Fernando Ayres da Silva (SIAPE 1915725)', qtdMembros: 2 },
  { sigla: 'EDITORA', nome: 'Editora UFPE', portaria: '4437/2026', data: '15/10/2026', presidente: 'Natassia Taciana Coelho de Melo Silva (SIAPE 1900523)', substituto: 'Cristhianni de Oliveira Beserra (SIAPE 1134346)', qtdMembros: 4 },

  // Centros Acadêmicos e Colégio de Aplicação
  { sigla: 'CAA', nome: 'Centro Acadêmico do Agreste', portaria: '4440/2026', data: '15/10/2026', presidente: 'Felipe José Freire Lopes (SIAPE 3390643)', substituto: 'Jailton Arruda de Souza e Silva (SIAPE 3427533)', qtdMembros: 13 },
  { sigla: 'CAC', nome: 'Centro de Artes e Comunicação', portaria: '4399/2026', data: '14/10/2026', presidente: 'Arildo Andson da Silva Lima (SIAPE 3390981)', substituto: 'Edilene Cavalcante dos Santos (SIAPE 1133685)', qtdMembros: 16 },
  { sigla: 'CAP', nome: 'Colégio de Aplicação', portaria: '4448/2026', data: '15/10/2026', presidente: 'Kleverton Markelli Bezerra (SIAPE 1396096)', substituto: '-', qtdMembros: 2 },
  { sigla: 'CAS', nome: 'Centro Acadêmico do Sertão', portaria: '4398/2026', data: '14/10/2026', presidente: 'Severino Martins dos Santos Neto (SIAPE 1328432)', substituto: 'Aloizio Lima Barbosa (SIAPE 1149925)', qtdMembros: 9 },
  { sigla: 'CAV', nome: 'Centro Acadêmico de Vitória', portaria: '4432/2026', data: '15/10/2026', presidente: 'Murilo Vieira da Silva Melo (SIAPE 3288719)', substituto: 'Diego Deyvison dos Santos (SIAPE 3247807)', qtdMembros: 16 },
  { sigla: 'CB', nome: 'Centro de Biociências', portaria: '6149/2026', data: '23/12/2026', presidente: 'Stefani Driely de Souza Melo (SIAPE 1179319)', substituto: 'Wilson Torres Galindo (SIAPE 1132894)', qtdMembros: 24 },
  { sigla: 'CCEN', nome: 'Centro de Ciências Exatas e da Natureza', portaria: '4397/2026', data: '14/10/2026', presidente: 'Thiana Laiza Dantas Bezerra (SIAPE 1296475)', substituto: 'Joao Paulo Chaves da Silva (SIAPE 1684914)', qtdMembros: 15 },
  { sigla: 'CCJ', nome: 'Centro de Ciências Jurídicas', portaria: '4428/2026', data: '15/10/2026', presidente: 'Fabiana Cibele Leleu da Costa Araujo (SIAPE 2960422)', substituto: 'Mariana Fontes Xavier Correia (SIAPE 2278402)', qtdMembros: 24 },
  { sigla: 'CCM', nome: 'Centro de Ciências Médicas', portaria: '4401/2026', data: '14/10/2026', presidente: 'Fredson Pereira Gonçalves (SIAPE 2103318)', substituto: 'Felipe Barbosa Cupertino (SIAPE 2265863)', qtdMembros: 30 },
  { sigla: 'CCS', nome: 'Centro de Ciências da Saúde', portaria: '6151/2026', data: '23/12/2026', presidente: 'Igor Case de Carvalho Barbosa (SIAPE 2058579)', substituto: 'João Luiz da Hora Lira (SIAPE 1697574)', qtdMembros: 24 },
  { sigla: 'CCSA', nome: 'Centro de Ciências Sociais Aplicadas', portaria: '4429/2026', data: '15/10/2026', presidente: 'Guilherme Jose Aragao Diniz (SIAPE 1960249)', substituto: 'Igor Falle Moreira Branco Gomes (SIAPE 1265914)', qtdMembros: 11 },
  { sigla: 'CE', nome: 'Centro de Educação', portaria: '6152/2026', data: '23/12/2026', presidente: 'Ana Catarina Mascaro Grosso (SIAPE 1134124)', substituto: 'Danielle de Oliveira Almeida Nobre (SIAPE 3390817)', qtdMembros: 19 },
  { sigla: 'CFCH', nome: 'Centro de Filosofia e Ciências Humanas', portaria: '6156/2026', data: '23/12/2026', presidente: 'Naeliton Souza Pinho (SIAPE 1281409)', substituto: 'Renata Karina Gonçalves Monteiro (SIAPE 3457638)', qtdMembros: 28 },
  { sigla: 'CIN', nome: 'Centro de Informática', portaria: '6148/2026', data: '23/12/2026', presidente: 'João Vicente Pereira (SIAPE 3457656)', substituto: 'Rodrigo da Rocha Borges de Santana (SIAPE 2387883)', qtdMembros: 5 },
  { sigla: 'CTG', nome: 'Centro de Tecnologia e Geociências', portaria: '6153/2026', data: '23/12/2026', presidente: 'Darlon da Costa Pinheiro (SIAPE 2013237)', substituto: 'Fabiano Monteiro Santos (SIAPE 1745056)', qtdMembros: 25 }
];

/**
 * Série histórica oficial de entregas de inventário (2020 a 2025) extraída do Relatório Final 2025 (Tabela 3)
 */
var HISTORICO_ENTREGAS_2020_2025_ = [
  { cod: '153105', desc: 'GABINETE DO REITOR', sigla: 'GR', h: ['0%', '0%', '35%', '37%', '85%', '59%'] },
  { cod: '153413', desc: 'PRÓ-REITORIA DE GESTÃO DE PESSOAS E QUALIDADE DE VIDA', sigla: 'PROGEPE', h: ['83%', '98%', '100%', '49%', '65%', '100%'] },
  { cod: '153091', desc: 'PRÓ-REITORIA DE PLANEJAMENTO, ORÇAMENTO E FINANÇAS', sigla: 'PROPLAN', h: ['85%', '100%', '100%', '89%', '100%', '100%'] },
  { cod: '153096', desc: 'PRÓ-REITORIA DE GRADUAÇÃO', sigla: 'PROGRAD', h: ['100%', '100%', '100%', '100%', '73%', '100%'] },
  { cod: '153098', desc: 'PRÓ-REITORIA DE PÓS-GRADUAÇÃO', sigla: 'PROPG', h: ['100%', '100%', '100%', '100%', '43%', '100%'] },
  { cod: '156905', desc: 'PRÓ-REITORIA DE PESQUISA E INOVAÇÃO', sigla: 'PROPESQI', h: ['0%', '0%', '0%', '22%', '48%', '96%'] },
  { cod: '153090', desc: 'PRÓ-REITORIA DE EXTENSÃO', sigla: 'PROEXT', aliases: ['PROEXC'], h: ['100%', '0%', '0%', '15%', '0%', '100%'] },
  { cod: '150230', desc: 'PRÓ-REITORIA PARA ASSUNTOS ESTUDANTIS', sigla: 'PROAES', h: ['100%', '100%', '100%', '100%', '14%', '100%'] },
  { cod: '153409', desc: 'PRÓ-REITORIA DE ADMINISTRAÇÃO', sigla: 'PROAD', h: ['87%', '94%', '100%', '100%', '76%', '92%'] },
  { cod: '153086', desc: 'DIRETORIA DO CENTRO DE CIÊNCIAS SOCIAIS APLICADAS', sigla: 'CCSA', h: ['53%', '55%', '85%', '74%', '74%', '100%'] },
  { cod: '153089', desc: 'DIRETORIA DO CENTRO DE CIÊNCIAS JURÍDICAS', sigla: 'CCJ', h: ['93%', '100%', '100%', '57%', '43%', '100%'] },
  { cod: '153085', desc: 'DIRETORIA DO CENTRO DE EDUCAÇÃO', sigla: 'CE', h: ['0%', '0%', '0%', '0%', '0%', '0%'] },
  { cod: '153084', desc: 'DIRETORIA DO CENTRO DE FILOSOFIA E CIÊNCIAS HUMANAS', sigla: 'CFCH', h: ['0%', '0%', '0%', '0%', '0%', '0%'] },
  { cod: '153082', desc: 'DIRETORIA DO CENTRO DE CIÊNCIAS EXATAS E DA NATUREZA', sigla: 'CCEN', h: ['54%', '0%', '0%', '0%', '0%', '0%'] },
  { cod: '153088', desc: 'DIRETORIA DO CENTRO DE TECNOLOGIA E GEOCIÊNCIAS', sigla: 'CTG', h: ['87%', '25%', '46%', '36%', '29%', '100%'] },
  { cod: '153355', desc: 'DIRETORIA DO CENTRO DE INFORMÁTICA', sigla: 'CIN', h: ['100%', '0%', '20%', '0%', '100%', '100%'] },
  { cod: '153083', desc: 'DIRETORIA DO CENTRO DE BIOCIÊNCIAS', sigla: 'CB', h: ['97%', '78%', '33%', '69%', '72%', '100%'] },
  { cod: '153087', desc: 'DIRETORIA DO CENTRO DE CIÊNCIAS DA SAÚDE', sigla: 'CCS', h: ['40%', '100%', '69%', '74%', '93%', '86%'] },
  { cod: '153081', desc: 'DIRETORIA DO CENTRO DE ARTES E COMUNICAÇÃO', sigla: 'CAC', h: ['0%', '0%', '0%', '0%', '0%', '47%'] },
  { cod: '150119', desc: 'CENTRO ACADÊMICO DO AGRESTE', sigla: 'CAA', h: ['15%', '5%', '9%', '3%', '8%', '100%'] },
  { cod: '150134', desc: 'CENTRO ACADÊMICO DE VITÓRIA', sigla: 'CAV', h: ['94%', '48%', '100%', '100%', '0%', '80%'] },
  { cod: '153092', desc: 'BIBLIOTECA CENTRAL', sigla: 'BC', h: ['0%', '0%', '100%', '80%', '80%', '100%'] },
  { cod: '153093', desc: 'EDITORA UNIVERSITÁRIA', sigla: 'EDITORA', h: ['0%', '94%', '100%', '0%', '67%', '100%'] },
  { cod: '153102', desc: 'SUPERINTENDÊNCIA DE COMUNICAÇÃO', sigla: 'SUPERCOM', h: ['100%', '100%', '100%', '15%', '86%', '93%'] },
  { cod: '153101', desc: 'SUPERINTENDÊNCIA DE TECNOLOGIA DA INFORMAÇÃO', sigla: 'STI', h: ['100%', '100%', '52%', '0%', '89%', '100%'] },
  { cod: '153376', desc: 'NÚCLEO DE SAÚDE PÚBLICA E DESENVOLVIMENTO SOCIAL', sigla: 'NUSP', aliases: ['NSPD'], h: ['0%', '100%', '0%', '0%', '0%', '0%'] },
  { cod: '153375', desc: 'COLÉGIO DE APLICAÇÃO', sigla: 'CAP', h: ['0%', '0%', '0%', '0%', '0%', '0%'] },
  { cod: '156661', desc: 'CENTRO DE CIÊNCIAS MÉDICAS DA UFPE', sigla: 'CCM', h: ['0%', '0%', '0%', '0%', '0%', '100%'] },
  { cod: '153095', desc: 'SUPERINTENDÊNCIA DE INFRAESTRUTURA', sigla: 'SINFRA', h: ['100%', '82%', '100%', '0%', '53%', '100%'] },
  { cod: '154712', desc: 'SUPERINTENDÊNCIA DE PROJETOS E OBRAS', sigla: 'SPO', h: ['-', '-', '-', '100%', '100%', '100%'] },
  { cod: '152771', desc: 'HOSPITAL ODONTOLÓGICO', sigla: 'HO', h: ['-', '-', '-', '-', '-', '0%'] },
  { cod: '152771', desc: 'SUPERINTENDÊNCIA DE SEGURANÇA INSTITUCIONAL*', sigla: 'SSI', apenasHistorico: true, h: ['100%', '0%', '100%', '37%', '-', '-'] }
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
 * Consolida os dados do levantamento 2026, incorpora os Ofícios Circulares, Portarias e Webinar
 * e gera os textos do Relatório Final via Gemini (ou contingência institucional no padrão 2025)
 */
function gerarRelatorioFinal2026ComIA(parametros) {
  try {
    if (typeof getDadosRelatoriosGerenciais !== 'function') {
      throw new Error('A função getDadosRelatoriosGerenciais() não foi encontrada no projeto.');
    }

    var params = parametros || {};
    var config = {
      exercicio: '2026',
  oficiosExpedidos: String(params.oficiosExpedidos || 'Ofícios Circulares nº 18, 21 e 22/2026 – CBMAC-PROAD (atual CPAC) e Ofício Circular nº 47/2026 – DGPD-PROAD').trim(),
  portariaComissaoPermanente: String(params.portariaComissaoPermanente || 'Portaria nº 5918, de 11 de dezembro de 2026 (Processo nº 23076.098524/2026-29)').trim(),
  comissaoPermanente: COMISSAO_PERMANENTE_2026_,
portariasComissoesSetoriais: {
  processo: '23076.078311/2026-58',
  datasPublicacao: '06/10/2026, 14/10/2026, 15/10/2026 e retificações em 23/12/2026',
  totalComissoesPublicadas: COMISSOES_PORTARIA_2026_.length,
  totalServidoresPortarias: 449,
  unidadesDesignadas: COMISSOES_PORTARIA_2026_.map(function(c) { return c.sigla + ' (' + c.portaria + ')'; })
},
  dataOficioIndicacao: '21/08/2026 (Ofício Circular nº 18/2026 - prazo inicial 04/09/2026)',
  dataOficioAbertura: '10/09/2026 (Ofícios Circulares nº 21 e 22/2026)',
  dataAbertura: String(params.dataAbertura || '16/09/2026').trim(),
  dataTreinamento: String(params.dataTreinamento || '16/09/2026 (Webinar on-line via Google Meet, às 10h)').trim(),
  prazoComissoes: String(params.prazoComissoes || '25/09/2026 (prorrogado pelo Ofício Circular nº 22/2026)').trim(),
  periodoLevantamento: String(params.periodoLevantamento || '16/09/2026 a 04/12/2026 (prorrogado de 27/11/2026 pelo Ofício Circular nº 47/2026)').trim(),
  prazoEntregaSetorial: String(params.prazoEntregaSetorial || '04/12/2026 (via processo eletrônico SIPAC para a CPAC - 12.69.16)').trim(),
  periodoProcessamento: String(params.periodoProcessamento || '07/12/2026 a 31/12/2026').trim(),
  dataEncerramento: '31/12/2026',
  dataEmissaoRelatorio: String(params.dataEmissaoRelatorio || 'Recife, 30 de dezembro de 2026.').trim(),
  observacoesExtras: String(params.observacoesExtras || '').trim()
    };

    // 1. Consolida dados reais das abas do sistema
    var dados = getDadosRelatoriosGerenciais();
    var resumo = dados.resumoExecutivo || {};
    var ugs = dados.ugs || [];
    var mapaComissoesOficiais = {};
COMISSOES_PORTARIA_2026_.forEach(function(c) {
  mapaComissoesOficiais[c.sigla.toUpperCase()] = c;
});
// Aliases comuns na planilha de UGs
mapaComissoesOficiais['PROEXC'] = mapaComissoesOficiais['PROEXT'];
mapaComissoesOficiais['EDUFPE'] = mapaComissoesOficiais['EDITORA'];
mapaComissoesOficiais['LIKA'] = mapaComissoesOficiais['PROPESQI/LIKA'];
mapaComissoesOficiais['ILIKA'] = mapaComissoesOficiais['PROPESQI/LIKA'];

ugs.forEach(function(u) {
  var sigla = String(u.siglaUg || '').trim().toUpperCase();
  var oficial = mapaComissoesOficiais[sigla];

  // Garante somente o número da Portaria vigente (descartando Ofícios)
  u.portaria = obterNumeroPortariaSetorial_(sigla, u.portaria || u.oficio);

  // Fallback seguro para nomes de Presidente e Substituto caso venham vazios ou com e-mail
  if (oficial) {
    if (!u.presidente || u.presidente === '-' || /@/.test(u.presidente)) {
      u.presidente = oficial.presidente;
    }
    if (!u.substituto || u.substituto === '-' || /@/.test(u.substituto)) {
      u.substituto = oficial.substituto;
    }
  }
});

    var ugsComComissao = ugs.filter(function(u) { return u.tipoAtuacao === 'Comissão Setorial'; }).length;
    var ugsComGestor = ugs.filter(function(u) { return u.tipoAtuacao === 'Gestor Patrimonial'; }).length;
    var ugsSemComissao = ugs.filter(function(u) { return u.tipoAtuacao === 'Sem comissão cadastrada'; }).map(function(u) { return u.siglaUg; });
    var ugsSemLevantamento = ugs.filter(function(u) { return u.qtdInventariada === 0; }).map(function(u) { return u.nomeUg + ' (' + u.siglaUg + ')'; });

    var totalUasGlobal = ugs.reduce(function(acc, u) { return acc + (u.totalUas || 0); }, 0);
    var totalUasEntreguesGlobal = ugs.reduce(function(acc, u) { return acc + (u.uasConcluidas || 0) + (u.uasSemCarga || 0); }, 0);
    var pctEntregasUas2026 = totalUasGlobal > 0 ? Math.round((totalUasEntreguesGlobal / totalUasGlobal) * 100) : 0;

    var top6Siads = ugs.slice()
      .sort(function(a, b) { return (b.bensSiads || 0) - (a.bensSiads || 0); })
      .slice(0, 6)
      .map(function(u) { return { sigla: u.siglaUg, nome: u.nomeUg, bensSiads: u.bensSiads, pctQtdSiads: u.pctQtdSiads, valorSiads: u.valorSiads }; });

    var top6Inventariadas = ugs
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
          emUso: u.conservacao ? u.conservacao.EM_USO : 0,
          inserviveis: u.inserviveis
        };
      });

    var menoresEmUso = ugs
      .filter(function(u) { return u.qtdInventariada > 0; })
      .slice()
      .sort(function(a, b) { return ((a.conservacao && a.conservacao.EM_USO) || 0) - ((b.conservacao && b.conservacao.EM_USO) || 0); })
      .slice(0, 4)
      .map(function(u) { return { sigla: u.siglaUg, nome: u.nomeUg, emUso: (u.conservacao && u.conservacao.EM_USO) || 0 }; });

    var top5Inserviveis = ugs
      .filter(function(u) { return u.inserviveis > 0; })
      .slice()
      .sort(function(a, b) { return b.inserviveis - a.inserviveis; })
      .slice(0, 5)
      .map(function(u) { return { sigla: u.siglaUg, nome: u.nomeUg, inserviveis: u.inserviveis }; });

    var menoresInserviveis = ugs
      .filter(function(u) { return u.qtdInventariada > 0; })
      .slice()
      .sort(function(a, b) { return (a.inserviveis || 0) - (b.inserviveis || 0); })
      .slice(0, 4)
      .map(function(u) { return { sigla: u.siglaUg, nome: u.nomeUg, inserviveis: u.inserviveis || 0 }; });

    var ugsAcimaDe100 = ugs
      .filter(function(u) { return u.pctCoberturaSiads !== null && u.pctCoberturaSiads > 100; })
      .map(function(u) { return { sigla: u.siglaUg, pct: u.pctCoberturaSiads }; });

    var payloadAnalitico = {
      exercicio: '2026',
      referenciaHistorica2025: {
        pctUnidadesEntregues2025: 78,
        totalBensAtivos2025: 178047,
        totalBensInventariados2025: 104558,
        pctCoberturaBens2025: 59,
        ugsComEntrega2025: 25,
        servidoresDesignados2025: 136
      },
      atosNormativosOficiais2026: {
        oficiosCirculares: [
          {
            numero: 'Ofício Circular nº 18/2026 - CBMAC-PROAD (12.69.16)',
            protocolo: '23076.063750/2026-64',
            data: '21/08/2026',
            objeto: 'Solicitação de indicação formal dos membros das Comissões Setoriais (Presidente, Substituto e Membros) via SIPAC até 04/09/2026 e aviso da substituição das planilhas pelo preenchimento em sistema informatizado via link eletrônico.'
          },
          {
            numero: 'Ofício Circular nº 21/2026 - CBMAC-PROAD (12.69.16)',
            protocolo: '23076.071144/2026-52',
            data: '10/09/2026',
            objeto: 'Comunicação da abertura do Inventário Anual de Bens Móveis 2026 em 16/09/2026, divulgação do Webinar de treinamento on-line às 10h via Google Meet, definição das atribuições do Presidente/Substituto e Membros e cronograma inicial (entrega até 27/11/2026).'
          },
          {
            numero: 'Ofício Circular nº 22/2026 - CBMAC-PROAD (12.69.16)',
            protocolo: '23076.071149/2026-14',
            data: '10/09/2026',
            objeto: 'Prorrogação do prazo limite para indicação formal das Comissões Setoriais via SIPAC até 25/09/2026.'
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
          totalComissoesPublicadas: COMISSOES_PORTARIA_2026_.length
        },
        parametrosUsuario: config
      },
      treinamentoWebinar2026: {
        data: '16 de setembro de 2026',
        horario: '10 horas (duração aproximada de 1h31min)',
        modalidade: 'Webinar on-line via Google Meet, com gravação e cortes tutoriais disponibilizados em www.ufpe.br/proad/patrimonio',
        conducao: [
          'Rosana Medeiros Ferreira (Diretora de Gestão Patrimonial e Documental – DGPD/PROAD)',
          'Rafael Magno dos Santos Camelo (Coordenador de Bens Móveis e Almoxarifado Central – CBMAC/PROAD)',
          'Participação especial de Bruno Viegas Becker (Coordenador de Gestão e Controle – Diretoria de Controladoria da UFPE)'
        ],
        principaisTemasEDiretrizes: [
          'Importância estratégica do inventário como ferramenta de gestão, transparência, prestação de contas e interlocução com órgãos de controle (CGU/TCU)',
          'Base normativa: Lei nº 4.320/1964, IN SEDAP nº 205/1988, Decreto nº 9.373/2018 e MCASP (11ª edição)',
          'Balanço e aprendizados do Inventário 2025 (78% das unidades, 104.558 bens, 59% dos bens ativos e prevenção de divergências causadas por replicação de levantamentos anteriores)',
          'Substituição definitiva das planilhas Excel pelo novo sistema eletrônico (Módulo Inventário), com acesso autenticado pelo e-mail institucional (recomendado em janela anônima/InPrivate)',
          'Papéis no sistema: Presidente/Substituto distribuem as UAs do organograma SIPAC, acompanham o progresso e emitem o Relatório Setorial em PDF; Membros realizam o levantamento nas UAs atribuídas e atualizam status (Pendente, Em andamento, Concluída ou Não possui carga patrimonial)',
          'Obrigatoriedade da conferência física bem a bem (vedada a importação/cópia de dados externos); cadastro individual obrigatório para bens com tombamento UFPE; cadastro em bloco por quantidade apenas para bens sem tombamento de características semelhantes (incluindo a exceção de carteiras escolares sem etiqueta)',
          'Classificação de bens sem tombamento (bem da UFPE sem plaqueta, particular, de terceiro, projeto de pesquisa não finalizado ou outro), indicação de processo de tombamento em andamento, registro de plaqueta caída na descrição e inclusão de bens particulares/terceiros para resguardo em auditorias',
          'Definição do corresponsável (detentor de carga/acautelamento ou chefia da unidade para bens de uso geral) e classificação do estado de conservação (em uso, ocioso, antieconômico, recuperável e irrecuperável, com critério financeiro de 50% do valor do bem para conserto)',
          'Transição SIPAC -> SIADS: congelamento da base patrimonial do SIPAC ao final de 2025, nova numeração de tombamento no SIADS sem ano, rotina interna de conversão de-para pela equipe da CBMAC/bolsistas e planejamento futuro de substituição de etiquetas',
          'Canais oficiais de suporte: portal www.ufpe.br/proad/patrimonio (ofícios, POPs, tutoriais e inventários anteriores), e-mail cbmac.proad@ufpe.br e telefone/WhatsApp institucional (81) 2126-8883'
        ]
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
        totalUasGlobal: totalUasGlobal,
        totalUasEntreguesGlobal: totalUasEntreguesGlobal,
        pctEntregasUas2026: pctEntregasUas2026,
        totalBensSiads: resumo.totalBensSiads || 0,
        totalValorSiadsReais: resumo.totalValorSiads || 0,
        totalBensInventariados: resumo.totalBensInventariados || 0,
        pctCoberturaGlobalSiads: resumo.pctCoberturaGlobal,
        ugsAcimaDe100Count: ugsAcimaDe100.length,
        conservacaoGlobal: dados.totaisConservacao || {},
        totalSemPlaqueta: resumo.totalSemPlaqueta || 0,
        totalSemPlaquetaComProcesso: resumo.totalSemPlaquetaComProcesso || 0,
        motivosSemPlaquetaTop: (dados.motivosSemPlaqueta || []).slice(0, 6),
        conversaoSiadsBolsistas: dados.conversaoSiads || {},
        pctCorresponsavelGlobal: resumo.pctCorresponsavelGlobal || 0
      },
      destaquesUgs: {
        maioresSiads: top6Siads,
        maioresInventariadas: top6Inventariadas,
        menoresEmUso: menoresEmUso,
        maioresInserviveis: top5Inserviveis,
        menoresInserviveis: menoresInserviveis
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
        avisoIA = 'Não foi possível conectar à API do Gemini (' + errIa.message + '). O texto foi gerado pelo modelo institucional padrão 2026.';
        textosGerados = gerarNarrativaContingencia2026_(payloadAnalitico);
      }
    } else {
      avisoIA = 'Chave da API do Gemini não configurada. O texto foi gerado pelo modelo institucional padrão (alinhado ao Relatório 2025 e ao Webinar 2026).';
      textosGerados = gerarNarrativaContingencia2026_(payloadAnalitico);
    }

    ugs.forEach(function(u) {
  u.portaria = obterNumeroPortariaSetorial_(u.siglaUg, u.portaria || u.oficio);
});

    return {
      usadoIA: usadoIA,
      avisoIA: avisoIA,
      parametros: config,
      comissoesPortaria2026: COMISSOES_PORTARIA_2026_,
      comissaoPermanente: COMISSAO_PERMANENTE_2026_,
      historicoEntregas2020_2025: HISTORICO_ENTREGAS_2020_2025_,
      pctEntregasUas2026: pctEntregasUas2026,
      textos: textosGerados,
      dadosConsolidados: dados
    };

  } catch (e) {
    throw new Error('Erro ao gerar Relatório Final 2026: ' + e.message);
  }
}

/**
 * Descobre dinamicamente os modelos disponíveis para a chave configurada,
 * evitando erros HTTP 404 caso algum nome fixo mude ou não esteja liberado.
 */
function descobrirModelosGeminiDisponiveis_(apiKey) {
  var urlLista = 'https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(apiKey);
  var resp = UrlFetchApp.fetch(urlLista, {
    method: 'get',
    muteHttpExceptions: true
  });

  if (resp.getResponseCode() !== 200) {
    return [];
  }

  var dados = JSON.parse(resp.getContentText() || '{}');
  var lista = dados.models || [];
  var candidatosFlash = [];
  var candidatosPro = [];

  for (var i = 0; i < lista.length; i++) {
    var m = lista[i];
    var nome = String(m.name || '').replace(/^models\//, '');
    var metodos = m.supportedGenerationMethods || [];

    if (metodos.indexOf('generateContent') === -1) continue;
    if (!/^gemini-/i.test(nome)) continue;
    if (/(embedding|aqa|imagen|veo|tts|audio|robotics|computer-use|deep-research|image)/i.test(nome)) continue;

    if (/flash/i.test(nome)) {
      candidatosFlash.push(nome);
    } else if (/pro/i.test(nome)) {
      candidatosPro.push(nome);
    }
  }

  // Prioriza versões mais recentes (ordem alfabética reversa tende a colocar 3.x / 2.5 antes de 2.0 / 1.5)
  candidatosFlash.sort().reverse();
  candidatosPro.sort().reverse();

  return candidatosFlash.concat(candidatosPro);
}

/**
 * Chama a API REST do Google Gemini com fallback automático e descoberta dinâmica de modelos.
 */
function chamarGeminiParaRelatorio2026_(apiKey, payloadAnalitico) {
  var modelosPreferenciais = [
    'gemini-3.6-flash',
    'gemini-3.5-flash',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash'
  ];

  var exercicio = (payloadAnalitico && payloadAnalitico.exercicio)
    ? String(payloadAnalitico.exercicio)
    : String(new Date().getFullYear());

  var promptSistema = [
  'Você é um especialista sênior em Gestão Patrimonial Pública Federal (UFPE / PROAD / Diretoria de Gestão Patrimonial e Documental - DGPD / Coordenação de Patrimônio e Almoxarifado Central - CPAC).',
  'Redija os capítulos textuais oficiais do RELATÓRIO DE INVENTÁRIO ANUAL DOS BENS MÓVEIS DA UFPE — EXERCÍCIO 2026, seguindo o padrão institucional impessoal da UFPE.',
  '',
  'REGRAS OBRIGATÓRIAS:',
  '1. NUNCA invente números, protocolos, portarias ou datas. Utilize EXCLUSIVAMENTE os dados do JSON de entrada.',
  '2. Cite nominalmente os atos oficiais de 2026 fornecidos no JSON: Ofício Circular nº 18/2026 - CBMAC-PROAD (Protocolo 23076.063750/2026-64, de 21/08/2026), Ofício Circular nº 21/2026 - CBMAC-PROAD (Protocolo 23076.071144/2026-52, de 10/09/2026 - abertura em 16/09/2026 e Webinar às 10h), Ofício Circular nº 22/2026 - CBMAC-PROAD (Protocolo 23076.071149/2026-14, de 10/09/2026 - prorrogação de indicação das comissões para 25/09/2026), Ofício Circular nº 47/2026 - DGPD-PROAD (Protocolo 23076.093869/2026-02, de 23/11/2026 - prorrogação da entrega setorial de 27/11/2026 para 04/12/2026), a Portaria nº 5918, de 11/12/2026 (Processo nº 23076.098524/2026-29, Comissão Permanente de Inventário) e as 31 Portarias de Designação das Comissões Setoriais (Processo nº 23076.078311/2026-58), publicadas em outubro de 2026 (06/10, 14/10 e 15/10/2026) com retificações em 23/12/2026.',
  '3. Utilize a denominação atual Coordenação de Patrimônio e Almoxarifado Central (CPAC/DGPD/PROAD), preservando CBMAC-PROAD apenas na referência histórica aos Ofícios Circulares nº 18, 21 e 22/2026 já expedidos.',
  '4. Em 2026, todas as Unidades Gestoras participantes atuaram no formato de Comissão Setorial designada por Portaria (não mencione "Gestor Patrimonial" como modalidade paralela nem cite ofícios de indicação na Tabela 1).',
  '5. Mantenha o embasamento legal: Lei nº 4.320/1964 (art. 96), Decreto nº 9.373/2018 (art. 3º - ocioso, recuperável, antieconômico e irrecuperável), Decreto-Lei nº 200/1967, IN SEDAP nº 205/1988 (itens 8 e 8.1 "a"), IN DASP nº 142/1983, Acórdão TCU nº 7.232/2017 - 2ª Câmara e Resolução CONSAD/UFPE nº 03/2018.',
  '6. Destaque a modernização de 2026 com a adoção do sistema informatizado específico (Módulo Inventário) via link eletrônico para coleta, vinculação de corresponsáveis, controle de bens sem plaqueta e conversão SIPAC -> SIADS.',
  '7. Considere as regras institucionais recorrentes da UFPE: bens cedidos ao Hospital das Clínicas sob gestão da EBSERH (levantamento a cargo da cessionária) e unidades sem UG própria no SIAFI consolidadas junto ao Gabinete do Reitor (quando aplicável).',
  '8. Retorne APENAS um objeto JSON válido com as chaves exatas solicitadas, usando parágrafos separados por \\n\\n (sem Markdown #, ** ou tabelas dentro dos textos).'
].join('\n');

  var userPrompt = 'Com base nos atos oficiais e dados consolidados do Inventário ' + exercicio + ' abaixo, redija todos os capítulos textuais do Relatório Final:\n\n' + JSON.stringify(payloadAnalitico);

  var body = {
    systemInstruction: {
      parts: [{ text: promptSistema }]
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }]
      }
    ],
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
          'introducao',
          'cronogramaTexto',
          'capacitacao',
          'comissaoInventariante',
          'metodologia',
          'comunicacao',
          'analiseDadosGerais',
          'analiseConservacaoInserviveis',
          'analiseIndicadoresComplementares',
          'consideracoesFinais'
        ]
      }
    }
  };

  var modelosParaTestar = modelosPreferenciais.slice();
  var modelosTestados = {};
  var descobriuDinamicamente = false;
  var errosPorModelo = [];

  for (var i = 0; i < modelosParaTestar.length; i++) {
    var modeloAtual = modelosParaTestar[i];
    if (modelosTestados[modeloAtual]) continue;
    modelosTestados[modeloAtual] = true;

    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      encodeURIComponent(modeloAtual) +
      ':generateContent?key=' +
      encodeURIComponent(apiKey);

    try {
      var response = UrlFetchApp.fetch(url, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify(body),
        muteHttpExceptions: true
      });

      var code = response.getResponseCode();
      var textResp = response.getContentText();

      if (code !== 200) {
        var detalhe = 'HTTP ' + code;
        try {
          var errObj = JSON.parse(textResp);
          if (errObj && errObj.error && errObj.error.message) {
            detalhe += ' - ' + errObj.error.message;
          }
        } catch (ignore) {}

        errosPorModelo.push(modeloAtual + ': ' + detalhe);
        Logger.log('Modelo ' + modeloAtual + ' indisponível: ' + detalhe);

        // Se chegou ao fim da lista preferencial sem sucesso, consulta a lista real de modelos da chave
        if (i === modelosParaTestar.length - 1 && !descobriuDinamicamente) {
          descobriuDinamicamente = true;
          var descobertos = descobrirModelosGeminiDisponiveis_(apiKey);
          for (var d = 0; d < descobertos.length; d++) {
            if (!modelosTestados[descobertos[d]]) {
              modelosParaTestar.push(descobertos[d]);
            }
          }
        }
        continue;
      }

      var parsed = JSON.parse(textResp);
      var rawJsonText = parsed &&
        parsed.candidates &&
        parsed.candidates[0] &&
        parsed.candidates[0].content &&
        parsed.candidates[0].content.parts &&
        parsed.candidates[0].content.parts[0] &&
        parsed.candidates[0].content.parts[0].text;

      if (!rawJsonText) {
        errosPorModelo.push(modeloAtual + ': resposta vazia');
        continue;
      }

      var jsonLimpo = String(rawJsonText)
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      var resultado = JSON.parse(jsonLimpo);
      Logger.log('Relatório Final gerado com sucesso utilizando o modelo: ' + modeloAtual);
      return resultado;

    } catch (e) {
      errosPorModelo.push(modeloAtual + ': ' + e.message);
      Logger.log('Erro ao consultar ' + modeloAtual + ': ' + e.message);
    }
  }

  throw new Error('Falha ao conectar aos modelos Gemini (' + errosPorModelo.join(' | ') + ')');
}

/**
 * Gerador institucional determinístico de contingência
 * Atualizado para: Coordenação de Patrimônio e Almoxarifado Central (CPAC) + texto impessoal.
 */
function gerarNarrativaContingencia2026_(p) {
  var t = (p && p.totaisGerais) ? p.totaisGerais : {};
  var cfg = (p && p.parametrosInstitucionais) ||
    (p && p.atosNormativosOficiais2026 && p.atosNormativosOficiais2026.parametrosUsuario) ||
    {};
  var exercicio = String((p && p.exercicio) || cfg.exercicio || new Date().getFullYear());
  var is2026 = (exercicio === '2026');
  var portariaPermanente = cfg.portariaComissaoPermanente || cfg.portariaComissao || ('Portaria de Pessoal UFPE (Comissão Permanente de Inventário ' + exercicio + ')');
  var cons = t.conservacaoGlobal || {};
  var conv = t.conversaoSiadsBolsistas || {};
  var pctCobertura = (t.pctCoberturaGlobalSiads !== undefined && t.pctCoberturaGlobalSiads !== null)
    ? t.pctCoberturaGlobalSiads
    : (t.pctCoberturaGlobal !== undefined ? t.pctCoberturaGlobal : null);

  var topUgsTexto = ((p && p.destaquesUgs && p.destaquesUgs.maioresInventariadas) || [])
    .slice(0, 5)
    .map(function(u) { return u.nome + ' (' + u.sigla + ', com ' + (u.qtdInventariada || 0).toLocaleString('pt-BR') + ' itens)'; })
    .join(', ');

  var ugsPendentesTexto = (t.ugsSemLevantamentoCount || 0) > 0
    ? 'Registre-se que ' + t.ugsSemLevantamentoCount + ' Unidade(s) Gestora(s) (' + (t.ugsSemLevantamentoLista || []).join(', ') + ') não apresentaram registros de levantamento até o encerramento desta consolidação.'
    : 'Todas as Unidades Gestoras participantes concluíram o envio dos seus respectivos levantamentos.';

  var totalInv = t.totalBensInventariados || 0;
  var totalSiads = t.totalBensSiads || 0;
  var totalInserviveis = (cons.OCIOSO || 0) + (cons.RECUPERAVEL || 0) + (cons.ANTIECONOMICO || 0) + (cons.IRRECUPERAVEL || 0);

  return {
    introducao:
      'O inventário físico é um instrumento de controle administrativo e contábil que tem por finalidade comprovar a quantidade e o valor dos bens patrimoniais pertencentes ao acervo da Universidade Federal de Pernambuco (UFPE), demonstrando a posição patrimonial da instituição ao encerramento do exercício de ' + exercicio + '. Para tanto, são executados procedimentos voltados à verificação da existência física dos bens, atualização dos registros cadastrais, confirmação da responsabilidade dos servidores detentores de carga, confronto entre o saldo registrado no Sistema Integrado de Gestão Patrimonial (SIADS) e o levantamento físico, além de fornecer subsídios gerenciais e compor a prestação de contas consolidada aos órgãos de controle, em atendimento aos itens 8 e 8.1 "a" da Instrução Normativa SEDAP nº 205/1988 e ao art. 96 da Lei nº 4.320/1964.\n\n' +
      'Neste contexto, o presente relatório apresenta os resultados consolidados e os aspectos relevantes do levantamento dos bens móveis permanentes da UFPE referente ao exercício de ' + exercicio + (is2026 ? ', formalmente aberto em 16 de setembro de 2026 por meio do Ofício Circular nº 21/2026 (expedido pela então CBMAC-PROAD, atual Coordenação de Patrimônio e Almoxarifado Central – CPAC).' : '.'),

    cronogramaTexto: is2026
      ? 'Com o objetivo de assegurar previsibilidade, padronização e eficácia na execução dos procedimentos do Inventário 2026, foi estabelecido e divulgado o Cronograma Geral no Ofício Circular nº 21/2026 – CBMAC-PROAD (atual Coordenação de Patrimônio e Almoxarifado Central – CPAC, código 12.69.16), posteriormente atualizado pelo Ofício Circular nº 47/2026 – DGPD-PROAD (12.69.02), emitido em 23 de novembro de 2026 (Protocolo nº 23076.093869/2026-02), que prorrogou o prazo final para conclusão do levantamento e entrega dos relatórios setoriais de 27 de novembro de 2026 para 04 de dezembro de 2026.'
      : 'No intuito de assegurar previsibilidade, padronização e eficácia na execução dos procedimentos do Inventário ' + exercicio + ', foi estabelecido e amplamente divulgado o Cronograma Geral entre todas as Unidades Gestoras e agentes envolvidos, servindo de parâmetro para o monitoramento contínuo e mensuração dos resultados alcançados.',

    capacitacao:
  'Para uniformização dos procedimentos e orientação técnica dos servidores designados, a Coordenação de Patrimônio e Almoxarifado Central (CPAC/DGPD/PROAD) realizou treinamento on-line (Webinar) via Google Meet no dia 16 de setembro de 2026, às 10 horas, conforme divulgado no Ofício Circular nº 21/2026 – CBMAC-PROAD. Na capacitação foram abordados a base legal do inventário anual, o cronograma de 2026, as atribuições dos Presidentes, Substitutos e Membros das Comissões Setoriais, a operacionalização do novo ambiente eletrônico de levantamento, o tratamento de ocorrências específicas (bens sem plaqueta, bens de convênios, aquisições recentes, bens de terceiros e particulares) e os critérios de classificação do estado de conservação previstos no Decreto nº 9.373/2018. Todos os manuais, tutoriais e orientações permaneceram disponíveis na página institucional www.ufpe.br/proad/patrimonio (aba Inventário de bens móveis).',

comissaoInventariante:
  'Os trabalhos de coordenação, acompanhamento técnico e consolidação geral do inventário anual foram conduzidos pela Comissão Permanente de Inventário (CPI), formalmente designada por meio da ' + cfg.portariaComissaoPermanente + ', sob a supervisão da Diretoria de Gestão Patrimonial e Documental (DGPD) e da Coordenação de Patrimônio e Almoxarifado Central (CPAC/PROAD).\n\n' +
  'No âmbito descentralizado, o inventário do exercício de 2026 foi executado integralmente por meio de Comissões Setoriais de Inventário de Bens Móveis por Unidade Gestora (UG), formalizadas por 31 Portarias de Pessoal (Processo nº 23076.078311/2026-58) publicadas em outubro de 2026, com retificações e atualizações expedidas em 23 de dezembro de 2026 (conforme detalhado na Tabela 1), cabendo aos respectivos Presidentes e Substitutos a distribuição das tarefas, supervisão e encaminhamento do relatório setorial assinado eletronicamente via SIPAC.',

metodologia:
  'Em evolução ao modelo adotado nos exercícios anteriores e concretizando a recomendação de modernização tecnológica registrada no relatório de 2025, o Inventário Anual de 2026 passou a ser executado por meio de sistema informatizado específico (Módulo Inventário), acessado via link eletrônico conforme anunciado no Ofício Circular nº 18/2026 – CBMAC-PROAD, estruturado em quatro etapas: Levantamento Físico Setorial, Crítica e Saneamento dos Registros, Processamento/Conversão SIADS e Emissão do Relatório Final.\n\n' +
  'Na etapa de levantamento (16/09/2026 a 04/12/2026), as Comissões Setoriais realizaram a verificação física in loco nas Unidades Administrativas (UAs), registrando diretamente no sistema o tombamento, descrição, localização física, estado de conservação, corresponsável patrimonial e classificação detalhada dos bens sem plaqueta. Encerrada a entrega setorial via processo eletrônico SIPAC direcionado à CPAC (código 12.69.16), a equipe técnica e os bolsistas de apoio procederam ao processamento dos dados e à conversão dos registros patrimoniais entre o SIPAC e o SIADS (07/12/2026 a 31/12/2026).',

    comunicacao: is2026
      ? 'A comunicação institucional do Inventário Anual de Bens Móveis 2026 foi realizada mediante expedição de quatro Ofícios Circulares eletrônicos via SIPAC a todos os servidores e dirigentes das Unidades Gestoras da UFPE (ressaltando-se que os ofícios expedidos sob a sigla anterior CBMAC-PROAD correspondem à atual Coordenação de Patrimônio e Almoxarifado Central – CPAC, código 12.69.16):\n\n' +
        '• Ofício Circular nº 18/2026 – CBMAC-PROAD (12.69.16), Protocolo nº 23076.063750/2026-64, emitido em 21 de agosto de 2026: solicitou a indicação formal dos membros das Comissões Setoriais (Presidente, Substituto e Membros) até 04/09/2026 e comunicou a adoção do preenchimento por meio de link eletrônico;\n' +
        '• Ofício Circular nº 21/2026 – CBMAC-PROAD (12.69.16), Protocolo nº 23076.071144/2026-52, emitido em 10 de setembro de 2026: comunicou a abertura do Inventário 2026 em 16/09/2026, divulgou o treinamento on-line e estabeleceu as diretrizes operacionais e o cronograma inicial;\n' +
        '• Ofício Circular nº 22/2026 – CBMAC-PROAD (12.69.16), Protocolo nº 23076.071149/2026-14, emitido em 10 de setembro de 2026: prorrogou o prazo para indicação formal das Comissões Setoriais até 25 de setembro de 2026;\n' +
        '• Ofício Circular nº 47/2026 – DGPD-PROAD (12.69.02), Protocolo nº 23076.093869/2026-02, emitido em 23 de novembro de 2026: prorrogou o prazo final de conclusão do levantamento e encaminhamento dos relatórios setoriais via SIPAC para o dia 04 de dezembro de 2026.'
      : 'As Unidades Gestoras da UFPE foram formalmente comunicadas sobre a abertura do Inventário Anual de Bens Móveis, exercício ' + exercicio + ', por meio dos atos normativos expedidos pela Diretoria de Gestão Patrimonial e Documental (DGPD) em conjunto com a Coordenação de Patrimônio e Almoxarifado Central (CPAC), acompanhados das instruções operacionais, cronograma e acesso ao ambiente informatizado.',

    analiseDadosGerais:
  'Para a execução do inventário do exercício de 2026, foram formalizadas 31 Comissões Setoriais por meio de Portarias de Pessoal expedidas em outubro de 2026 e atualizadas em 23 de dezembro de 2026 (Processo nº 23076.078311/2026-58), atuando integralmente sob o formato de Comissão Setorial, com ' + t.totalServidoresDesignados + ' servidores designados registrados no sistema, conforme consolidado na Tabela 1. ' + ugsPendentesTexto + '\n\n' +
  'Registre-se que os bens pertencentes à UFPE localizados no Hospital das Clínicas permanecem cedidos à Empresa Brasileira de Serviços Hospitalares (EBSERH), competindo à cessionária a execução do respectivo levantamento patrimonial. Da mesma forma, eventuais unidades administrativas sem código próprio de Unidade Gestora no SIAFI têm seus registros consolidados junto ao Gabinete do Reitor.\n\n' +
  'Ao todo, foram inventariados fisicamente ' + t.totalBensInventariados.toLocaleString('pt-BR') + ' bens móveis permanentes distribuídos entre ' + t.ugsComLevantamento + ' Unidades Gestoras com levantamento registrado, frente a uma carga patrimonial de ' + t.totalBensSiads.toLocaleString('pt-BR') + ' itens no SIADS' + (t.pctCoberturaGlobalSiads !== null ? ' (cobertura física global de ' + t.pctCoberturaGlobalSiads + '%)' : '') + '. Os maiores volumes inventariados concentraram-se nas seguintes unidades: ' + (topUgsTexto || 'conforme detalhado na Tabela 5') + '.',

    analiseConservacaoInserviveis:
      'A classificação do estado de conservação dos bens inventariados observou os critérios estabelecidos pelo Decreto nº 9.373/2018 (art. 3º), distinguindo os bens em uso daqueles considerados inservíveis (ociosos, recuperáveis, antieconômicos e irrecuperáveis). Do total de ' + totalInv.toLocaleString('pt-BR') + ' itens levantados, ' + (cons.EM_USO || 0).toLocaleString('pt-BR') + ' encontram-se em pleno uso, enquanto ' + totalInserviveis.toLocaleString('pt-BR') + ' itens foram classificados como inservíveis (' + (cons.OCIOSO || 0).toLocaleString('pt-BR') + ' ociosos, ' + (cons.RECUPERAVEL || 0).toLocaleString('pt-BR') + ' recuperáveis, ' + (cons.ANTIECONOMICO || 0).toLocaleString('pt-BR') + ' antieconômicos e ' + (cons.IRRECUPERAVEL || 0).toLocaleString('pt-BR') + ' irrecuperáveis), subsidiando diretamente o planejamento institucional de reaproveitamento e desfazimento.',

    analiseIndicadoresComplementares:
      'Com a informatização do processo no exercício de ' + exercicio + ', foi possível apurar indicadores gerenciais detalhados de saneamento e governança patrimonial: foram contabilizados ' + (t.totalSemPlaqueta || 0).toLocaleString('pt-BR') + ' itens sem plaqueta física de tombamento (dos quais ' + (t.totalSemPlaquetaComProcesso || 0).toLocaleString('pt-BR') + ' já possuem processo administrativo de regularização vinculado), atingiu-se o índice de ' + (t.pctCorresponsavelGlobal || 0) + '% de bens com corresponsável patrimonial identificado em campo, e foram convertidos ' + (conv.convertidos || 0).toLocaleString('pt-BR') + ' registros de tombamento SIPAC → SIADS pela equipe técnica de apoio.',

    consideracoesFinais:
      'A conclusão do Inventário Anual de Bens Móveis referente ao exercício de ' + exercicio + ' consolida um avanço estrutural na gestão patrimonial da UFPE, evidenciado pela utilização do sistema informatizado específico (Módulo Inventário) e pela atuação estruturada das Comissões Setoriais.\n\n' +
      'Ressalte-se que a persistência da omissão ou o descumprimento reiterado das obrigações de inventário por parte das unidades gestoras inadimplentes poderá ensejar a instauração de processo administrativo de apuração de responsabilidade, nos termos da legislação vigente, quando caracterizada conduta omissiva que comprometa a regularidade da gestão patrimonial institucional.\n\n' +
      'Concluídos os trabalhos do exercício de ' + exercicio + ', submetemos o presente Relatório Final à apreciação superior e damos por encerrado o inventário anual.'
  };
}