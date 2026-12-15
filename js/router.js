// Roteamento por hash: a página tem várias telas, e só uma aparece de
// cada vez, conforme o fim do endereço. Funciona com o index.html
// aberto direto do disco.
//
// O endereço pode trazer um complemento depois da barra:
//   #calendario/2026-12-10  o calendário aberto nesse dia
//   #registrar/2026-12-10   o registro com essa data já preenchida
//   #editar/7               a edição do treino de número 7

// Para cada endereço: o id da tela e o título da aba, como no canvas.
// A edição usa a mesma tela do registro, preenchida (screen_04).
const ROUTES = {
  "#inicio": { screenId: "screen_home", title: "Raia: início" },
  "#registrar": {
    screenId: "screen_log_workout",
    title: "Raia: registrar treino",
  },
  "#editar": { screenId: "screen_log_workout", title: "Raia: editar treino" },
  "#calendario": { screenId: "screen_calendar", title: "Raia: calendário" },
};

// Sem # ou com um # desconhecido, abre o Início.
const DEFAULT_ROUTE = "#inicio";

// A tela mostrada no lugar de qualquer outra quando a API está fora
// do ar (A17).
const UNAVAILABLE_SCREEN_ID = "screen_unavailable";

// O endereço da tela atual, sem o complemento: "#calendario/2026-12-10"
// vira "#calendario".
function currentRoute() {
  const route = location.hash.split("/")[0];
  return ROUTES[route] ? route : DEFAULT_ROUTE;
}

// O complemento do endereço, ou null quando não há: em
// "#calendario/2026-12-10", devolve "2026-12-10".
function routeParameter() {
  const slash = location.hash.indexOf("/");
  return slash === -1 ? null : location.hash.slice(slash + 1);
}

// Mostra só a tela de id informado e esconde todas as outras.
function showOnly(screenId) {
  const screenIds = Object.values(ROUTES).map((screen) => screen.screenId);
  for (const id of [...screenIds, UNAVAILABLE_SCREEN_ID]) {
    document.getElementById(id).hidden = id !== screenId;
  }
}

// Mostra a tela do endereço atual e marca o item ativo do menu.
function showCurrentScreen() {
  const route = currentRoute();
  showOnly(ROUTES[route].screenId);

  for (const link of document.querySelectorAll(".nav_link")) {
    const isActive = link.getAttribute("href") === route;
    link.classList.toggle("nav_link_active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  document.title = ROUTES[route].title;
  window.scrollTo(0, 0);
}

// Troca a tela atual pelo aviso de API fora do ar. O menu continua
// marcando a tela que a pessoa pediu.
function showUnavailableScreen() {
  showOnly(UNAVAILABLE_SCREEN_ID);
}
