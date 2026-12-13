// Roteamento por hash: a página tem três telas, e só uma aparece de
// cada vez, conforme o fim do endereço (#inicio, #registrar ou
// #calendario). Funciona com o index.html aberto direto do disco.

// Para cada endereço: o id da tela e o título da aba, como no canvas.
const ROUTES = {
  "#inicio": { screenId: "screen_home", title: "Raia: início" },
  "#registrar": {
    screenId: "screen_log_workout",
    title: "Raia: registrar treino",
  },
  "#calendario": { screenId: "screen_calendar", title: "Raia: calendário" },
};

// Sem # ou com um # desconhecido, abre o Início.
const DEFAULT_ROUTE = "#inicio";

// Mostra a tela do endereço atual e marca o item ativo do menu.
function showCurrentScreen() {
  const route = ROUTES[location.hash] ? location.hash : DEFAULT_ROUTE;

  for (const [hash, screen] of Object.entries(ROUTES)) {
    document.getElementById(screen.screenId).hidden = hash !== route;
  }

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

window.addEventListener("hashchange", showCurrentScreen);
