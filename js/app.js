// Ponto de partida. A cada troca de tela: mostra a tela, confere se a
// API está no ar (GET /health) e prepara a tela. Com a API fora do ar,
// qualquer tela dá lugar ao aviso "Tentar de novo" (A17).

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
  const route = currentRoute();
  const parameter = routeParameter();
  if (route === "#inicio") {
    loadHome();
  } else if (route === "#registrar") {
    openLogWorkout(parameter);
  } else if (route === "#editar") {
    openEditWorkout(Number(parameter));
  } else if (route === "#calendario") {
    loadCalendar(parameter);
  }
}

window.addEventListener("hashchange", openCurrentScreen);

setUpLogWorkout();
openCurrentScreen();
