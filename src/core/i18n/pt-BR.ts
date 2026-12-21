export interface LocaleDictionary {
  meta: {
    code: string;
    nativeName: string;
    htmlLang: string;
    appTitle: string;
    appDescription: string;
  };
  nav: {
    hub: string;
    circuit: string;
    evolution: string;
    methodology: string;
    account: string;
    startCircuit: string;
    backToHub: string;
    skipToMain: string;
    homeAriaLabel: string;
  };
  pillars: {
    reflex: string;
    motor: string;
    memory: string;
    perception: string;
    logic: string;
    processing: string;
  };
  windows: {
    daily: string;
    weekly: string;
    monthly: string;
    annual: string;
    dailySub: string;
    weeklySub: string;
    monthlySub: string;
    annualSub: string;
  };
  inputProfiles: {
    all: string;
    pointer: string;
    touch: string;
    detectedDevice: string;
    mobile: string;
    tablet: string;
    desktop: string;
  };
  tiers: {
    tierElite: string;
    tierAdvanced: string;
    tierAboveAverage: string;
    tierAverage: string;
    tierDeveloping: string;
  };
  units: {
    ms: string;
    msPerTarget: string;
    percent: string;
    level: string;
    steps: string;
    digits: string;
    words: string;
    seconds: string;
    points: string;
    numbers: string;
    wpm: string;
    errorMs: string;
    bitsPerSec: string;
    cowanK: string;
  };
  metrics: {
    accuracy: string;
    bestRound: string;
    falseStarts: string;
    hits: string;
    misses: string;
    mistakes: string;
    avgDecision: string;
    streak: string;
    completed: string;
    consistency: string;
    correctRate: string;
    falseAlarms: string;
    totalWords: string;
    rawWpm: string;
    characters: string;
    highestLevel: string;
    avgDeviation: string;
    flankerCost: string;
    ruleShifts: string;
    perseveration: string;
    optimalSolves: string;
    totalMoves: string;
    dPrime: string;
    ies: string;
    lapses: string;
    simonCost: string;
  };
  hub: {
    headline: string;
    subtitle: string;
    overallAverage: string;
    vsPrevious: string;
    noDataYet: string;
    startFirstTest: string;
    sessionsInPeriod: string;
    activeStreak: string;
    days: string;
    bestPillar: string;
    radarTitle: string;
    radarCompareToggle: string;
    evolutionTitle: string;
    catalogTitle: string;
    allPillars: string;
    periodAvg: string;
    personalBest: string;
    notPlayed: string;
    playTest: string;
    runCircuitStandard: string;
    cookieAccountLabel: string;
    exportCard: string;
    recommendedNext: string;
    searchPlaceholder: string;
    noMatchingTests: string;
    pillarCalibration: string;
  };
  arena: {
    startTest: string;
    playAgain: string;
    nextInCircuit: string;
    finishCircuit: string;
    cancel: string;
    soundOn: string;
    soundOff: string;
    hapticsOn: string;
    hapticsOff: string;
    loadingModule: string;
    howToPlay: string;
    controlsHint: string;
    yourBest: string;
    yourAvg: string;
    normalizedScore: string;
    estimatedPercentile: string;
    topPercent: string;
    newRecord: string;
    percentileDisclaimer: string;
    getReady: string;
    skipCountdown: string;
    round: string;
    lives: string;
    timeLeft: string;
    score: string;
    level: string;
    submit: string;
    clear: string;
  };
  circuit: {
    title: string;
    subtitle: string;
    standardTitle: string;
    standardDesc: string;
    standardMeta: string;
    completeTitle: string;
    completeDesc: string;
    completeMeta: string;
    startStandard: string;
    startComplete: string;
    stepProgress: string;
    stageComplete: string;
    nextStageIn: string;
    continueNow: string;
    reportTitle: string;
    overallIndex: string;
    downloadCard: string;
    copySummary: string;
    copied: string;
    restartCircuit: string;
    recentCircuits: string;
    noCircuitsYet: string;
    abortCircuit: string;
  };
  evolution: {
    title: string;
    subtitle: string;
    selectTest: string;
    allTestsOverview: string;
    recentHistory: string;
    noAttemptsInWindow: string;
    dateCol: string;
    testCol: string;
    inputCol: string;
    resultCol: string;
    indexCol: string;
    percentileCol: string;
    totalSessions: string;
    averageIndex: string;
    bestIndex: string;
  };
  account: {
    title: string;
    subtitle: string;
    activeAccount: string;
    displayName: string;
    saveProfile: string;
    saved: string;
    switchOrCreate: string;
    createAccount: string;
    newAccountPlaceholder: string;
    languageTitle: string;
    languageSubtitle: string;
    contributeLanguage: string;
    preferencesTitle: string;
    cookieNoticeTitle: string;
    cookieNoticeBody: string;
    backupTitle: string;
    exportJson: string;
    importJson: string;
    importSuccess: string;
    importError: string;
    downloadCard: string;
    dangerZone: string;
    resetAccountData: string;
    confirmReset: string;
    cancelReset: string;
    resetDone: string;
    appearanceTitle: string;
    appearanceSubtitle: string;
    themeLabel: string;
    fontLabel: string;
    fontPrecision: string;
    fontPrecisionDesc: string;
    fontHyperlegible: string;
    fontHyperlegibleDesc: string;
  };
  themes: {
    obsidian: string;
    obsidianDesc: string;
    clinical: string;
    clinicalDesc: string;
    amber: string;
    amberDesc: string;
    'high-contrast': string;
    'high-contrastDesc': string;
  };
  methodology: {
    headerKicker: string;
    title: string;
    subtitle: string;
    normTitle: string;
    normBody: string;
    normFormulaLabel: string;
    normInverseNote: string;
    percentileFormulaLabel: string;
    percentileNote: string;
    tiersTableTitle: string;
    colTier: string;
    colIndex: string;
    colTop: string;
    aggTitle: string;
    aggPillarsTitle: string;
    aggPillarsDesc: string;
    aggDeltaTitle: string;
    aggDeltaDesc: string;
    aggInputTitle: string;
    aggInputDesc: string;
    algosTitle: string;
    algoMedianTitle: string;
    algoMedianDesc: string;
    algoSdtTitle: string;
    algoSdtDesc: string;
    algoIesTitle: string;
    algoIesDesc: string;
    algoCowanTitle: string;
    algoCowanDesc: string;
    algoFittsTitle: string;
    algoFittsDesc: string;
    algoConflictTitle: string;
    algoConflictDesc: string;
    noteTitle: string;
    noteBody: string;
  };
  tests: Record<
    string,
    {
      name: string;
      shortDesc: string;
      instructions: string;
      controls: string;
    }
  >;
  gameplay: {
    waitForGreen: string;
    tapNow: string;
    tooEarly: string;
    tapToContinue: string;
    waitForTone: string;
    tonePlayed: string;
    visualCueToggle: string;
    goSignal: string;
    noGoSignal: string;
    doNotTap: string;
    holdOrFollow: string;
    listenBeat: string;
    keepRhythm: string;
    memorizePattern: string;
    reproducePattern: string;
    watchSequence: string;
    yourTurn: string;
    memorizeNumber: string;
    typeNumber: string;
    seenWord: string;
    newWord: string;
    findNextNumber: string;
    findOddTile: string;
    sameRotated: string;
    mirroredDifferent: string;
    chooseInkColor: string;
    nextInSequence: string;
    tapInOrder: string;
    startTypingHere: string;
    nBackMatch: string;
    nBackNoMatch: string;
    nBackWarmup: string;
    nBackRule: string;
    hit: string;
    miss: string;
    wrong: string;
    flankerPrompt: string;
    directionLeft: string;
    directionRight: string;
    fittsStartHint: string;
    fittsAlternateHint: string;
    findNextNode: string;
    wcstPrompt: string;
    wcstCorrect: string;
    wcstIncorrect: string;
    wcstChoosePile: string;
    tolTargetLabel: string;
    tolOptimalMoves: string;
    tolMovesUsed: string;
    tolControlsHint: string;
    pvtWaitCounter: string;
    pvtStopCounter: string;
    choicePrompt: string;
    changeStudy: string;
    changeRetention: string;
    changeProbe: string;
    changeSame: string;
    changeDifferent: string;
    simonRuleLeft: string;
    simonRuleRight: string;
    matrixPrompt: string;
    backwardWatch: string;
    backwardTypeReverse: string;
  };
  stroopColors: {
    cyan: string;
    amber: string;
    emerald: string;
    rose: string;
  };
  verbalWords: string[];
  typingSentences: string[];
}

export const ptBR: LocaleDictionary = {
  meta: {
    code: 'pt-BR',
    nativeName: 'Português (Brasil)',
    htmlLang: 'pt-BR',
    appTitle: 'NeuroBench — Laboratório de Benchmark Cognitivo',
    appDescription:
      'Meça e acompanhe sua evolução cognitiva diária, semanal, mensal e anual em 30 desafios neuropsicológicos modulares de reação, coordenação, memória, percepção, lógica e processamento.',
  },
  nav: {
    hub: 'Hub',
    circuit: 'Circuito',
    evolution: 'Evolução',
    methodology: 'Cálculos',
    account: 'Conta',
    startCircuit: 'Iniciar Circuito',
    backToHub: 'Voltar ao Hub',
    skipToMain: 'Ir para o conteúdo principal',
    homeAriaLabel: 'NeuroBench — voltar ao Hub central',
  },
  pillars: {
    reflex: 'Reflexo e Inibição',
    motor: 'Coordenação Motora',
    memory: 'Memória',
    perception: 'Percepção Visual',
    logic: 'Raciocínio Lógico',
    processing: 'Escrita e Processamento',
  },
  windows: {
    daily: 'Diária',
    weekly: 'Semanal',
    monthly: 'Mensal',
    annual: 'Anual',
    dailySub: 'Hoje por horário',
    weeklySub: 'Últimos 7 dias',
    monthlySub: 'Últimos 30 dias',
    annualSub: 'Últimos 12 meses',
  },
  inputProfiles: {
    all: 'Todos os perfis',
    pointer: 'Mouse / Teclado',
    touch: 'Toque',
    detectedDevice: 'Layout ativo',
    mobile: 'Telefone',
    tablet: 'Tablet / Laptop',
    desktop: 'PC Desktop',
  },
  tiers: {
    tierElite: 'Elite Cognitiva',
    tierAdvanced: 'Avançado',
    tierAboveAverage: 'Acima da Média',
    tierAverage: 'Referência',
    tierDeveloping: 'Em Evolução',
  },
  units: {
    ms: 'ms',
    msPerTarget: 'ms/alvo',
    percent: '%',
    level: 'nível',
    steps: 'passos',
    digits: 'dígitos',
    words: 'palavras',
    seconds: 's',
    points: 'pts',
    numbers: 'números',
    wpm: 'WPM',
    errorMs: 'ms erro',
    bitsPerSec: 'bits/s',
    cowanK: 'K',
  },
  metrics: {
    accuracy: 'Precisão',
    bestRound: 'Melhor rodada',
    falseStarts: 'Falsos inícios',
    hits: 'Acertos',
    misses: 'Erros',
    mistakes: 'Falhas',
    avgDecision: 'Tempo médio',
    streak: 'Maior sequência',
    completed: 'Concluídos',
    consistency: 'Consistência',
    correctRate: 'Taxa de acerto',
    falseAlarms: 'Falsos cliques',
    totalWords: 'Palavras vistas',
    rawWpm: 'WPM bruto',
    characters: 'Caracteres',
    highestLevel: 'Nível máximo',
    avgDeviation: 'Desvio médio',
    flankerCost: 'Custo Flanker',
    ruleShifts: 'Trocas de regra',
    perseveration: 'Perseveração',
    optimalSolves: 'Soluções ótimas',
    totalMoves: 'Movimentos',
    dPrime: "Sensibilidade d'",
    ies: 'IES (Eficiência)',
    lapses: 'Lapsos (>500ms)',
    simonCost: 'Custo Simon',
  },
  hub: {
    headline: 'Hub Central de Desempenho',
    subtitle: 'Acompanhe a média das suas métricas cognitivas e sua evolução ao longo do tempo.',
    overallAverage: 'Média Cognitiva',
    vsPrevious: 'vs. período anterior',
    noDataYet: 'Sem medições neste período',
    startFirstTest: 'Fazer primeiro teste',
    sessionsInPeriod: 'Testes no período',
    activeStreak: 'Sequência ativa',
    days: 'dias',
    bestPillar: 'Pilar em destaque',
    radarTitle: 'Radar de 6 Pilares',
    radarCompareToggle: 'Comparar período anterior',
    evolutionTitle: 'Curva de Evolução',
    catalogTitle: 'Catálogo Modular de Desafios',
    allPillars: 'Todos',
    periodAvg: 'Média',
    personalBest: 'Recorde',
    notPlayed: 'Sem registro',
    playTest: 'Iniciar',
    runCircuitStandard: 'Circuito 6 Pilares',
    cookieAccountLabel: 'Conta local',
    exportCard: 'Card PNG',
    recommendedNext: 'Próximo sugerido',
    searchPlaceholder: 'Buscar desafio ou paradigma...',
    noMatchingTests: 'Nenhum desafio corresponde ao filtro.',
    pillarCalibration: 'Calibração por Pilar',
  },
  arena: {
    startTest: 'Iniciar Teste',
    playAgain: 'Jogar Novamente',
    nextInCircuit: 'Próximo Desafio',
    finishCircuit: 'Ver Relatório Final',
    cancel: 'Sair',
    soundOn: 'Som ativo',
    soundOff: 'Som mudo',
    hapticsOn: 'Vibração ativa',
    hapticsOff: 'Vibração desligada',
    loadingModule: 'Carregando módulo do desafio...',
    howToPlay: 'Como funciona',
    controlsHint: 'Controles',
    yourBest: 'Seu recorde',
    yourAvg: 'Média recente',
    normalizedScore: 'Índice normalizado',
    estimatedPercentile: 'Percentil estimado',
    topPercent: 'Top {value}%',
    newRecord: 'Novo recorde pessoal',
    percentileDisclaimer: 'Percentil estimado com base em curvas normativas calibradas localmente.',
    getReady: 'Prepare-se',
    skipCountdown: 'Começar agora',
    round: 'Rodada',
    lives: 'Vidas',
    timeLeft: 'Tempo',
    score: 'Pontos',
    level: 'Nível',
    submit: 'Confirmar',
    clear: 'Limpar',
  },
  circuit: {
    title: 'Modo Circuito',
    subtitle: 'Percorra os pilares cognitivos em sequência como uma gincana calibrada e consolide seu perfil.',
    standardTitle: 'Circuito Padrão · 6 Pilares',
    standardDesc: 'Um desafio representativo de cada pilar cognitivo para medir seu índice geral em poucos minutos.',
    standardMeta: '6 testes · ~4 minutos',
    completeTitle: 'Circuito Completo · 30 Desafios',
    completeDesc: 'Avaliação exaustiva passando por todos os 30 módulos de reflexo, motor, memória, percepção, lógica e processamento.',
    completeMeta: '30 testes · ~22 minutos',
    startStandard: 'Iniciar Circuito Padrão',
    startComplete: 'Iniciar Circuito Completo',
    stepProgress: 'Etapa {current} de {total}',
    stageComplete: 'Etapa concluída',
    nextStageIn: 'Próximo desafio em {seconds}s',
    continueNow: 'Avançar agora',
    reportTitle: 'Relatório Consolidado do Circuito',
    overallIndex: 'Índice Geral do Circuito',
    downloadCard: 'Baixar Card PNG',
    copySummary: 'Copiar Resumo',
    copied: 'Resumo copiado',
    restartCircuit: 'Novo Circuito',
    recentCircuits: 'Circuitos Recentes',
    noCircuitsYet: 'Conclua um circuito para registrar seu primeiro relatório consolidado.',
    abortCircuit: 'Encerrar Circuito',
  },
  evolution: {
    title: 'Evolução e Histórico',
    subtitle: 'Analise médias diárias, semanais, mensais e anuais e inspecione cada sessão registrada na sua conta.',
    selectTest: 'Filtrar por desafio',
    allTestsOverview: 'Todos os 30 desafios',
    recentHistory: 'Sessões Registradas',
    noAttemptsInWindow: 'Nenhuma tentativa encontrada para os filtros selecionados.',
    dateCol: 'Data',
    testCol: 'Desafio',
    inputCol: 'Entrada',
    resultCol: 'Resultado',
    indexCol: 'Índice',
    percentileCol: 'Percentil',
    totalSessions: 'Total de sessões',
    averageIndex: 'Média do recorte',
    bestIndex: 'Melhor índice',
  },
  account: {
    title: 'Conta Local e Dados',
    subtitle: 'Sua conta, idioma e resumo das médias ficam salvos nos cookies deste navegador, com histórico completo vinculado ao perfil.',
    activeAccount: 'Perfil ativo',
    displayName: 'Nome ou apelido',
    saveProfile: 'Salvar perfil',
    saved: 'Perfil atualizado',
    switchOrCreate: 'Contas neste navegador',
    createAccount: 'Criar conta',
    newAccountPlaceholder: 'Nome da nova conta',
    languageTitle: 'Idioma da plataforma',
    languageSubtitle: 'Altera toda a interface e os bancos de palavras/frases dos jogos linguísticos.',
    contributeLanguage: 'Quer adicionar um novo idioma no GitHub? Consulte o guia CONTRIBUTING_I18N.md no repositório.',
    preferencesTitle: 'Preferências sensoriais',
    cookieNoticeTitle: 'Armazenamento local em cookies do navegador',
    cookieNoticeBody:
      'O NeuroBench é 100% estático e privado: nenhuma pontuação sai do seu dispositivo. Caso você limpe cookies e dados do site no navegador, seu histórico será apagado — use o backup JSON abaixo para guardar uma cópia.',
    backupTitle: 'Backup e Card Compartilhável',
    exportJson: 'Exportar Backup JSON',
    importJson: 'Importar Backup JSON',
    importSuccess: 'Backup restaurado com sucesso.',
    importError: 'Arquivo JSON inválido ou incompatível.',
    downloadCard: 'Baixar Card PNG',
    dangerZone: 'Limpeza de dados',
    resetAccountData: 'Zerar histórico desta conta',
    confirmReset: 'Confirmar limpeza',
    cancelReset: 'Cancelar',
    resetDone: 'Histórico da conta zerado.',
    appearanceTitle: 'Tema visual e legibilidade',
    appearanceSubtitle: 'Ajuste contraste, temperatura de cor e tipografia acessível para sessões prolongadas.',
    themeLabel: 'Tema da interface',
    fontLabel: 'Família tipográfica',
    fontPrecision: 'Precisão (Plus Jakarta)',
    fontPrecisionDesc: 'Neo-grotesca técnica + JetBrains Mono tabular',
    fontHyperlegible: 'Atkinson Hyperlegible',
    fontHyperlegibleDesc: 'Projetada pelo Braille Institute contra ambiguidade de caracteres',
  },
  themes: {
    obsidian: 'Obsidian Lab',
    obsidianDesc: 'Escuro anti-halaçāo + ciano',
    clinical: 'Daylight Clinical',
    clinicalDesc: 'Claro suíço + azul cobalto',
    amber: 'Amber Telemetry',
    amberDesc: 'Noturno baixo azul + âmbar',
    'high-contrast': 'Alto Contraste AAA',
    'high-contrastDesc': 'WCAG 2.2 AAA (7:1+ visibilidade)',
  },
  methodology: {
    headerKicker: 'testes · 6 pilares · 100% local',
    title: 'Como os Cálculos Funcionam',
    subtitle:
      'Resumo direto das fórmulas usadas no NeuroBench para transformar tempos, acertos e níveis em índice 0–100, percentil estimado e métricas psicométricas.',
    normTitle: 'Índice Normalizado (0–100) e Percentil',
    normBody:
      'Cada teste gera uma unidade própria (ms, WPM, bits/s, dígitos ou Cowan K). Para permitir comparação no radar e na média geral, todo resultado bruto é convertido para uma escala comum de 0 a 100 entre uma referência inicial (10 pts) e um alvo de elite (98 pts).',
    normFormulaLabel: 'Escala linear calibrada (maior = melhor)',
    normInverseNote:
      'Em testes onde menor é melhor (como ms de reação ou segundos na Tabela de Schulte), o numerador é invertido: (base − x) / (base − elite).',
    percentileFormulaLabel: 'Curva logística de percentil estimado',
    percentileNote:
      'Converte o índice 0–100 em uma faixa suave de percentil (1 a 99) centrada em 52 pontos, exibida como "Top X%".',
    tiersTableTitle: 'Faixas de Classificação',
    colTier: 'Faixa',
    colIndex: 'Índice',
    colTop: 'Estimativa',
    aggTitle: 'Média por Pilar, Evolução e Entrada',
    aggPillarsTitle: '6 Pilares × 5 Testes',
    aggPillarsDesc:
      'Cada pilar calcula a média dos índices normalizados registrados nos seus testes dentro da janela selecionada. A Média Cognitiva geral é a média dos pilares com atividade.',
    aggDeltaTitle: 'Janelas Temporais e Delta',
    aggDeltaDesc:
      'Os recortes Diário, Semanal (7d), Mensal (30d) e Anual (12m) comparam sua média atual diretamente contra o período imediatamente anterior para calcular o ganho ou queda em pontos.',
    aggInputTitle: 'Separação Mouse vs. Toque',
    aggInputDesc:
      'Cada tentativa salva se foi feita por mouse/teclado ou tela sensível ao toque. Você pode filtrar separadamente para evitar que a latência do dispositivo distorça sua curva.',
    algosTitle: 'Métricas Psicométricas dos Jogos',
    algoMedianTitle: 'Mediana, MAD e Consistência (IIV)',
    algoMedianDesc:
      'Nos testes de reação e PVT usamos a Mediana em vez da média simples, impedindo que uma única distração (lapso >500 ms) destrua o resultado. A consistência mede o quanto suas rodadas ficaram estáveis usando o desvio mediano absoluto escalado.',
    algoSdtTitle: "Teoria de Detecção de Sinais (d')",
    algoSdtDesc:
      'Usada em Go/No-Go, Memória Verbal, N-Back e Detecção de Mudança. Separa sensibilidade real de chute aleatório comparando taxa de acertos (H) contra falsos alarmes (FA) com correção log-linear.',
    algoIesTitle: 'Eficiência Inversa (IES)',
    algoIesDesc:
      'Aplicada no Stroop, Simon e Reação de Escolha. Divide o tempo de resposta pela precisão para penalizar respostas apressadas com muitos erros — quanto menor o IES, mais rápido e preciso você foi.',
    algoCowanTitle: "Capacidade Visual (Cowan's K)",
    algoCowanDesc:
      'Na Detecção de Mudança, estima quantos objetos visuais (K) você consegue manter simultaneamente na memória de trabalho a partir do tamanho do conjunto (N) e da diferença entre acertos e falsos alarmes.',
    algoFittsTitle: 'Vazão Motora (Lei de Fitts)',
    algoFittsDesc:
      'No Fitts Shuttle, relaciona a distância (D) e a largura (W) das barras ao tempo de movimento, expressando sua coordenação motora fina em bits por segundo.',
    algoConflictTitle: 'Custo de Conflito e Caminho Ótimo (BFS)',
    algoConflictDesc:
      'No Flanker e no Simon medimos quantos milissegundos extras o cérebro leva em estímulos conflitantes. Na Torre de Londres, sua eficiência compara suas jogadas ao mínimo matemático exato calculado por busca em largura (BFS).',
    noteTitle: 'Transparência e Privacidade',
    noteBody:
      'Todos os cálculos rodam localmente no seu navegador, sem servidores externos. As curvas e percentis servem para acompanhamento pessoal e comparação longitudinal — não substituem avaliação clínica ou diagnóstico médico.',
  },
  tests: {
    'visual-reaction': {
      name: 'Tempo de Reação Visual',
      shortDesc: 'Reflexo puro ao estímulo visual verde em 5 rodadas.',
      instructions: 'Aguarde o painel mudar para verde e clique ou toque o mais rápido possível. Cliques antecipados reiniciam a rodada.',
      controls: 'Mouse, toque na tela ou barra de espaço',
    },
    'auditory-reaction': {
      name: 'Reação Auditiva',
      shortDesc: 'Reflexo rápido ao estímulo sonoro calibrado via Web Audio.',
      instructions: 'Fique atento ao sinal sonoro puro. Assim que ouvir o bip (ou ver o pulso opcional), reaja imediatamente em 5 rodadas.',
      controls: 'Mouse, toque na tela ou barra de espaço',
    },
    'go-no-go': {
      name: 'Go / No-Go',
      shortDesc: 'Velocidade de resposta combinada com freio de impulso.',
      instructions: 'Reaja rapidamente quando aparecer o círculo verde (AÇÃO). Não clique nem toque quando surgir o losango rosa (BLOQUEIO).',
      controls: 'Mouse, toque ou barra de espaço (30s)',
    },
    'aim-trainer': {
      name: 'Precisão de Alvos',
      shortDesc: 'Acerte 25 alvos sequenciais com rapidez e exatidão.',
      instructions: 'Clique ou toque no centro de cada alvo assim que ele surgir. Medimos o tempo médio por alvo e sua precisão.',
      controls: 'Mouse ou toque direto na arena',
    },
    tracking: {
      name: 'Rastreamento Contínuo',
      shortDesc: 'Mantenha o cursor ou dedo sobre o alvo em movimento por 20s.',
      instructions: 'Acompanhe o alvo enquanto ele muda de direção suavemente em 60+ FPS. Quanto maior a permanência dentro do alvo, maior sua nota.',
      controls: 'Mouse no PC ou arraste contínuo com o dedo no celular',
    },
    'internal-rhythm': {
      name: 'Precisão de Ritmo Interno',
      shortDesc: 'Mantenha a cadência do metrônomo no silêncio absoluto.',
      instructions: 'Ouça e observe 4 batidas guia. Quando o metrônomo silenciar, continue batendo no mesmo ritmo por 8 pulsos seguidos.',
      controls: 'Mouse, toque ou barra de espaço',
    },
    'visual-memory': {
      name: 'Memória Visual',
      shortDesc: 'Memorize posições iluminadas em grades progressivas.',
      instructions: 'Observe os blocos acesos por um instante e selecione exatamente os mesmos após apagarem. Você tem 3 vidas.',
      controls: 'Clique ou toque nos blocos da grade',
    },
    'sequence-memory': {
      name: 'Memória de Sequência',
      shortDesc: 'Repita padrões temporais com notas harmônicas por bloco.',
      instructions: 'Acompanhe a ordem em que os blocos acendem e soam, e reproduza a sequência completa. A cada rodada, mais um passo é adicionado.',
      controls: 'Clique ou toque na grade 3×3',
    },
    'number-memory': {
      name: 'Memória Numérica',
      shortDesc: 'Recorde sequências crescentes de dígitos sob tempo limitado.',
      instructions: 'Memorize o número exibido antes de a barra terminar e digite exatamente o que viu. Cada acerto adiciona mais um dígito.',
      controls: 'Teclado físico ou teclado tátil embutido',
    },
    'verbal-memory': {
      name: 'Memória Verbal',
      shortDesc: 'Identifique se cada palavra já apareceu na sessão ou é nova.',
      instructions: 'As palavras surgem uma por vez. Escolha NOVA na primeira aparição ou JÁ VI se ela já apareceu antes. 3 vidas.',
      controls: 'Botões na tela ou teclas A / D',
    },
    'schulte-table': {
      name: 'Tabela de Schulte',
      shortDesc: 'Visão periférica e varredura rápida de 1 a 25 na grade.',
      instructions: 'Mantenha o olhar próximo ao centro e clique nos números de 1 até 25 na ordem crescente no menor tempo possível.',
      controls: 'Clique ou toque rápido na grade 5×5',
    },
    'anomaly-detection': {
      name: 'Detecção de Anomalia',
      shortDesc: 'Encontre o único elemento sutilmente diferente em 45s.',
      instructions: 'Identifique a peça com cor, rotação ou formato diferente das demais. A grade cresce e a diferença fica mais sutil a cada nível.',
      controls: 'Clique ou toque na peça diferente',
    },
    'mental-rotation': {
      name: 'Rotação Mental 2D',
      shortDesc: 'Decida se a segunda forma foi rotacionada ou espelhada.',
      instructions: 'Compare os dois blocos geométricos em 45s. Escolha IGUAL se for apenas rotação ou ESPELHADA se tiver sido invertida.',
      controls: 'Botões na tela ou teclas A / D',
    },
    stroop: {
      name: 'Efeito Stroop',
      shortDesc: 'Escolha a cor da tinta ignorando o texto escrito em 30s.',
      instructions: 'Ignore o significado da palavra e selecione a COR em que ela está pintada. Rápido e preciso!',
      controls: 'Botões coloridos ou teclas 1, 2, 3, 4',
    },
    'math-patterns': {
      name: 'Cálculo e Padrões',
      shortDesc: 'Aritmética rápida e sequências lógicas adaptativas em 45s.',
      instructions: 'Resolva contas rápidas e descubra o próximo número de cada sequência lógica escolhendo entre as 4 alternativas.',
      controls: 'Botões de alternativa ou teclas 1, 2, 3, 4',
    },
    'n-back': {
      name: 'N-Back Espacial',
      shortDesc: 'Memória de trabalho: compare com a posição de 2 passos atrás.',
      instructions: 'Acompanhe a posição do bloco na grade 3×3 ao longo de 20 estímulos. Pressione REPETIU sempre que coincidir com 2 passos atrás.',
      controls: 'Botão na tela ou barra de espaço',
    },
    'chimp-test': {
      name: 'Teste do Chimpanzé',
      shortDesc: 'Memorize posições numéricas que somem ao clicar no 1.',
      instructions: 'Clique nos números em ordem crescente. Assim que tocar no número 1, todos os outros ficam ocultos. Você tem 3 vidas.',
      controls: 'Clique ou toque nos blocos na ordem',
    },
    'typing-speed': {
      name: 'Velocidade de Escrita',
      shortDesc: 'Medição de palavras por minuto (WPM) e precisão em 30s.',
      instructions: 'Digite o texto exibido com naturalidade e precisão. O cronômetro começa no primeiro caractere digitado.',
      controls: 'Teclado físico ou teclado do celular',
    },
    'eriksen-flanker': {
      name: 'Eriksen Flanker',
      shortDesc: 'Atenção seletiva: responda à seta central ignorando os flancos.',
      instructions: 'Indique a direção da seta CENTRAL destacada ignorando as setas laterais (congruentes ou conflitantes) durante 30s.',
      controls: 'Botões Esquerda/Direita ou teclas A / D / Setas',
    },
    'fitts-shuttle': {
      name: 'Lei de Fitts (Throughput)',
      shortDesc: 'Medição de vazão motora em bits/s alternando barras calibradas.',
      instructions: 'Alterne cliques ou toques entre a barra esquerda e a direita com rapidez e exatidão conforme a largura diminui.',
      controls: 'Mouse ou toque direto nas barras destacadas',
    },
    'trail-making-b': {
      name: 'Trilha Alternada (TMT-B)',
      shortDesc: 'Flexibilidade cognitiva alternando números e letras (1-A-2-B...).',
      instructions: 'Conecte os 20 nós em ordem alternada crescente: 1 → A → 2 → B até 10 → J no menor tempo possível.',
      controls: 'Clique ou toque nos nós na sequência alternada',
    },
    'wisconsin-sort': {
      name: 'Cartas de Wisconsin (WCST)',
      shortDesc: 'Descubra a regra oculta e adapte-se quando ela mudar sem aviso.',
      instructions: 'Classifique 24 cartas em uma das 4 pilhas por cor, forma ou quantidade. A regra muda silenciosamente a cada 5 acertos.',
      controls: 'Clique nas pilhas ou teclas 1, 2, 3, 4',
    },
    'digit-symbol': {
      name: 'Codificação Símbolo-Dígito',
      shortDesc: 'Velocidade de processamento WAIS decodificando símbolos em 45s.',
      instructions: 'Use a legenda superior (1 a 9) para digitar rapidamente o número correspondente a cada símbolo exibido.',
      controls: 'Teclado numérico (1-9) ou botões na tela',
    },
    'tower-of-london': {
      name: 'Torre de Londres',
      shortDesc: 'Planejamento executivo reproduzindo 5 alvos no mínimo de jogadas.',
      instructions: 'Mova as esferas uma por vez entre os 3 pinos (capacidades 3, 2 e 1) até igualar o diagrama alvo no menor número de movimentos.',
      controls: 'Clique nos pinos ou teclas 1, 2, 3',
    },
    'pvt-vigilance': {
      name: 'Vigilância Psicomotora (PVT)',
      shortDesc: 'Atenção sustentada e detecção de lapsos com cronômetro LED.',
      instructions: 'Observe o visor escuro. Assim que o contador de milissegundos disparar em intervalos imprevisíveis, pare-o imediatamente em 8 rodadas.',
      controls: 'Clique, toque na tela ou barra de espaço',
    },
    'choice-reaction': {
      name: 'Reação de Escolha (Hick-Hyman)',
      shortDesc: 'Decisão motora rápida entre 4 canais calibrados (16 estímulos).',
      instructions: 'Acione o painel correspondente assim que ele iluminar. Mede a velocidade de decisão sob incerteza de 2 bits (4 escolhas).',
      controls: 'Toque nos painéis ou teclas D, F, J, K / 1–4',
    },
    'change-detection': {
      name: 'Detecção de Mudança (Cowan K)',
      shortDesc: 'Capacidade de memória de trabalho visual em matrizes coloridas.',
      instructions: 'Memorize os blocos exibidos rapidamente. Após a pausa, informe se o arranjo permaneceu IGUAL ou se algum bloco MUDOU de cor.',
      controls: 'Botões Igual / Mudou ou teclas A / D',
    },
    'simon-task': {
      name: 'Conflito Espacial de Simon',
      shortDesc: 'Inibição de compatibilidade espacial em 30s (Círculo vs Losango).',
      instructions: 'Pressione ESQUERDA para o círculo ciano e DIREITA para o losango âmbar, ignorando em qual lado da tela o símbolo aparece.',
      controls: 'Botões Esquerda/Direita ou teclas A / D / Setas',
    },
    'matrix-reasoning': {
      name: 'Matrizes Progressivas (Raven)',
      shortDesc: 'Dedução lógica não-verbal em 10 matrizes geométricas 3×3.',
      instructions: 'Descubra as regras de forma, quantidade, rotação e preenchimento em cada matriz 3×3 e escolha a peça que completa o espaço "?".',
      controls: 'Clique nas alternativas ou teclas 1, 2, 3, 4',
    },
    'backward-span': {
      name: 'Amplitude Numérica Inversa',
      shortDesc: 'Manipulação ativa na memória de trabalho: digite os números ao contrário.',
      instructions: 'Observe cada dígito exibido em sequência e digite toda a série na ORDEM INVERSA. Protocolo WAIS-IV com duas chances.',
      controls: 'Teclado numérico ou teclado tátil embutido',
    },
  },
  gameplay: {
    waitForGreen: 'Aguarde o verde...',
    tapNow: 'AGORA!',
    tooEarly: 'Muito cedo! Aguarde o sinal verde.',
    tapToContinue: 'Toque ou clique para continuar',
    waitForTone: 'Escute atentamente...',
    tonePlayed: 'SINAL! REAGIR!',
    visualCueToggle: 'Pulso visual acessível',
    goSignal: 'AÇÃO · CLIQUE',
    noGoSignal: 'BLOQUEIO · PARE',
    doNotTap: 'Não reaja ao bloqueio',
    holdOrFollow: 'Mantenha-se sobre o alvo',
    listenBeat: 'Ouça o ritmo ({step}/4)',
    keepRhythm: 'Mantenha o ritmo ({step}/8)',
    memorizePattern: 'Memorize as posições',
    reproducePattern: 'Reproduza o padrão',
    watchSequence: 'Observe a sequência...',
    yourTurn: 'Sua vez!',
    memorizeNumber: 'Memorize o número',
    typeNumber: 'Qual era o número?',
    seenWord: 'Já vi',
    newWord: 'Nova',
    findNextNumber: 'Próximo número',
    findOddTile: 'Encontre a peça diferente',
    sameRotated: 'Igual (Rotacionada)',
    mirroredDifferent: 'Espelhada',
    chooseInkColor: 'Escolha a COR da tinta',
    nextInSequence: 'Qual completa a expressão ou sequência?',
    tapInOrder: 'Toque na ordem crescente começando pelo 1',
    startTypingHere: 'Comece a digitar aqui...',
    nBackMatch: 'Repetiu (2 atrás)',
    nBackNoMatch: 'Diferente',
    nBackWarmup: 'Memorizando posições iniciais...',
    nBackRule: 'Compare com 2 passos atrás',
    hit: 'Acerto',
    miss: 'Fora',
    wrong: 'Erro',
    flankerPrompt: 'Responda apenas à seta CENTRAL',
    directionLeft: 'Esquerda',
    directionRight: 'Direita',
    fittsStartHint: 'Toque na barra destacada para iniciar a medição',
    fittsAlternateHint: 'Alterne rapidamente entre as barras destacadas',
    findNextNode: 'Próximo nó',
    wcstPrompt: 'Descubra a regra oculta (cor, forma ou quantidade)',
    wcstCorrect: 'Correto — mantenha a hipótese',
    wcstIncorrect: 'Incorreto — teste outra dimensão',
    wcstChoosePile: 'Escolha uma das 4 pilhas acima',
    tolTargetLabel: 'Configuração Alvo',
    tolOptimalMoves: 'Ótimo',
    tolMovesUsed: 'Movimentos',
    tolControlsHint: 'Selecione um pino para pegar a esfera do topo e clique no pino de destino (ou teclas 1-3).',
    pvtWaitCounter: 'Mantenha vigilância — aguarde o contador disparar...',
    pvtStopCounter: 'PARE O CONTADOR!',
    choicePrompt: 'Acione o painel iluminado o mais rápido possível',
    changeStudy: 'Memorize o arranjo',
    changeRetention: 'Mantenha na mente...',
    changeProbe: 'Algum bloco mudou de cor?',
    changeSame: 'Igual',
    changeDifferent: 'Mudou',
    simonRuleLeft: 'Círculo Ciano = Esquerda',
    simonRuleRight: 'Losango Âmbar = Direita',
    matrixPrompt: 'Qual peça completa a matriz 3×3?',
    backwardWatch: 'Memorize a sequência...',
    backwardTypeReverse: 'Digite na ordem INVERSA',
  },
  stroopColors: {
    cyan: 'Ciano',
    amber: 'Âmbar',
    emerald: 'Verde',
    rose: 'Rosa',
  },
  verbalWords: [
    'horizonte', 'bússola', 'sinapse', 'maré', 'cristal', 'farol', 'turbina', 'enigma',
    'ponte', 'espelho', 'prisma', 'cometa', 'relógio', 'âncora', 'floresta', 'neblina',
    'mosaico', 'satélite', 'trilha', 'alquimia', 'caderno', 'teclado', 'lâmpada', 'oceano',
    'montanha', 'pêndulo', 'código', 'sinal', 'ritmo', 'eco', 'sombra', 'aurora',
    'labirinto', 'lente', 'vetor', 'órbita', 'pulso', 'semente', 'vulcão', 'cascata',
    'miragem', 'estação', 'mapa', 'escudo', 'flecha', 'cúpula', 'mármore', 'chama',
    'vento', 'raiz', 'nuvem', 'estrela', 'folha', 'pedra', 'vidro', 'ferro',
    'prata', 'cobre', 'areia', 'gelo', 'trovão', 'brisa', 'vereda', 'porto',
    'torre', 'jardim', 'lagoa', 'deserto', 'ilha', 'serra', 'vale', 'cais',
  ],
  typingSentences: [
    'A precisão mental melhora quando treinamos foco e constância todos os dias.',
    'Medir tempo de reação exige calma, atenção estável e resposta limpa sem antecipar.',
    'Pequenos ganhos diários em memória de trabalho se acumulam em grandes resultados no mês.',
    'Nosso cérebro reconhece padrões geométricos muito antes de formular palavras completas.',
    'Alternar entre velocidade de escrita e exatidão reduz erros sob pressão no trabalho.',
    'Treinar visão periférica amplia a velocidade de leitura e a detecção de detalhes sutis.',
    'O ritmo interno funciona como um relógio silencioso calibrado pela prática regular.',
    'Quando o estímulo visual entra em conflito com o texto, o controle inibitório entra em ação.',
    'Acompanhar médias semanais e mensais revela progresso real além de um único recorde.',
    'Descanso adequado e hidratação impactam diretamente a velocidade de processamento cognitivo.',
    'Interfaces limpas e responsivas permitem medir o usuário em vez de medir a lentidão da tela.',
    'Dominar atalhos e coordenação motora fina transforma tarefas complexas em fluxos naturais.',
    'Cada teste modular registra seu desempenho de forma privada diretamente no navegador.',
    'A consistência entre rodadas vale tanto quanto um pico isolado de velocidade.',
  ],
};
