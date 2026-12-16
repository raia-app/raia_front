// Configuração do ESLint, o lint do JavaScript. Ele roda no GitHub
// Actions (.github/workflows/ci.yml), e não no computador: o front não
// tem Node.js nem package.json, para seguir só com HTML, CSS e JS.
//
// O arquivo não importa nenhum pacote: as regras estão escritas aqui,
// uma por uma, para o pipeline precisar só do próprio ESLint.

// Os scripts são clássicos (sem import e export), carregados em ordem
// pelo index.html, e as funções de um arquivo ficam visíveis para os
// seguintes. Esta lista diz ao ESLint o que cada arquivo empresta dos
// outros. Um nome fora dela, num arquivo que não o define, é erro de
// digitação ou dependência esquecida.
const sharedNames = {
  // Do navegador.
  browser: ["document", "window", "location", "history", "fetch"],
  // js/api.js
  api: [
    "checkHealth",
    "listWorkouts",
    "getWorkout",
    "createWorkout",
    "updateWorkout",
    "deleteWorkout",
  ],
  // js/dates.js
  dates: [
    "twoDigits",
    "todayIso",
    "isPastOrToday",
    "monthKey",
    "currentMonthKey",
    "shiftMonth",
    "dateInMonth",
    "daysInMonth",
    "weekdaysBeforeFirstDay",
  ],
  // js/format.js
  format: [
    "STROKE_NAMES",
    "EFFORT_NAMES",
    "formatNumber",
    "formatKilometers",
    "formatPoolAndDistance",
    "formatDate",
    "formatMonthName",
    "formatMonth",
    "formatMonthTitle",
    "formatDayAndMonth",
    "formatMinutesAndSeconds",
    "formatDuration",
    "formatPace",
    "parseDuration",
  ],
  // js/dom.js
  dom: [
    "createElement",
    "createIcon",
    "createButton",
    "createButtonLink",
    "createSourceTag",
    "createSkeletonCard",
    "createLoadErrorCallout",
  ],
  // js/home.js, js/log_workout.js e js/calendar.js: o que o app.js chama.
  screens: [
    "loadHome",
    "setUpLogWorkout",
    "openLogWorkout",
    "openEditWorkout",
    "loadCalendar",
  ],
  // js/router.js
  router: [
    "UNAVAILABLE_SCREEN_ID",
    "currentRoute",
    "routeParameter",
    "showCurrentScreen",
    "showUnavailableScreen",
  ],
};

// No formato do ESLint: { nome: "readonly" }, sem permitir reatribuir.
const globals = Object.fromEntries(
  Object.values(sharedNames)
    .flat()
    .map((name) => [name, "readonly"]),
);

export default [
  {
    files: ["js/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "script",
      globals,
    },
    rules: {
      // Erros prováveis.
      "no-undef": "error",
      // vars: "local" porque, em scripts clássicos, as funções de topo
      // são usadas por outros arquivos, que o ESLint não enxerga.
      "no-unused-vars": ["error", { vars: "local", args: "after-used" }],
      // builtinGlobals: false porque cada arquivo define os nomes que
      // a lista acima empresta aos outros.
      "no-redeclare": ["error", { builtinGlobals: false }],
      "no-const-assign": "error",
      "no-dupe-keys": "error",
      "no-duplicate-case": "error",
      "no-dupe-else-if": "error",
      "no-self-assign": "error",
      "no-unreachable": "error",
      "use-isnan": "error",
      "valid-typeof": "error",
      // Código mais seguro e mais claro.
      eqeqeq: "error",
      curly: "error",
      "no-var": "error",
      "prefer-const": "error",
      // Nada de innerHTML: o texto entra por textContent, contra a
      // injeção de código (XSS).
      "no-restricted-properties": [
        "error",
        {
          property: "innerHTML",
          message: "Use textContent ou createElement.",
        },
      ],
      // Linhas de até 80 colunas, como no resto do projeto.
      "max-len": ["error", { code: 80, ignoreUrls: true }],
      // O mesmo limite de complexidade do ruff na API (C90, até 10).
      complexity: ["error", 10],
    },
  },
];
