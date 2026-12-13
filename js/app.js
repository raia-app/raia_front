// Ponto de partida. A cada troca de tela: mostra a tela, confere se a
// API está no ar (GET /health) e busca os dados dela. Com a API fora
// do ar, qualquer tela dá lugar ao aviso "Tentar de novo" (A17).

async function openCurrentScreen() {
  showCurrentScreen();
  try {
    await checkHealth();
  } catch (error) {
    document
      .getElementById(UNAVAILABLE_SCREEN_ID)
      .replaceChildren(createLoadErrorCallout(openCurrentScreen));
    showUnavailableScreen();
    return;
  }
  if (currentRoute() === "#inicio") {
    loadHome();
  }
}

window.addEventListener("hashchange", openCurrentScreen);

openCurrentScreen();
