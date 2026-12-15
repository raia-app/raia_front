// Tela Início: o título com a mensagem do mês, as métricas Treinos e
// Distância e os Treinos recentes.

const homeScreen = document.getElementById("screen_home");

const RECENT_WORKOUTS_LIMIT = 4;

// Busca os treinos e monta a tela, mostrando o carregamento antes e o
// aviso de erro se a busca falhar. Se a API está no ar é conferido
// antes, pelo app.js.
async function loadHome() {
  homeScreen.setAttribute("aria-busy", "true");
  homeScreen.replaceChildren(...createHomeLoading());
  try {
    const workouts = await listWorkouts();
    homeScreen.replaceChildren(...createHome(workouts));
  } catch {
    homeScreen.replaceChildren(createLoadErrorCallout(loadHome));
  } finally {
    homeScreen.removeAttribute("aria-busy");
  }
}

// Os blocos da tela, conforme haja treinos ou não.
function createHome(workouts) {
  const thisMonth = currentMonthKey();
  const thisMonthWorkouts = workoutsOfMonth(workouts, thisMonth);
  const heading = createHeading(thisMonth, thisMonthWorkouts.length);
  if (workouts.length === 0) {
    return [heading, createEmptyState()];
  }
  const lastMonth = shiftMonth(thisMonth, -1);
  return [
    heading,
    createMetrics(
      thisMonthWorkouts,
      workoutsOfMonth(workouts, lastMonth),
      lastMonth,
    ),
    createRecentWorkouts(workouts),
  ];
}

// ---------- Cálculos de exibição (só contagem e soma) ----------

// Os treinos de um mês, como "2026-12".
function workoutsOfMonth(workouts, key) {
  return workouts.filter((workout) => monthKey(workout.workout_date) === key);
}

// A soma das distâncias que a API já calculou para cada treino.
function totalDistance(workouts) {
  return workouts.reduce(
    (meters, workout) => meters + workout.total_distance_in_meters,
    0,
  );
}

// O tempo das séries que têm tempo: as mesmas que a API usa para o
// ritmo.
function timedSeconds(workout) {
  return workout.sets.reduce(
    (seconds, workoutSet) => seconds + (workoutSet.duration_in_seconds ?? 0),
    0,
  );
}

// Os treinos mais recentes primeiro: pela data e, no mesmo dia, pelo
// número do treino.
function mostRecent(workouts, limit) {
  const sorted = [...workouts].sort(
    (first, second) =>
      second.workout_date.localeCompare(first.workout_date) ||
      second.workout_id - first.workout_id,
  );
  return sorted.slice(0, limit);
}

// ---------- Blocos da tela ----------

// O rótulo do mês, "Seu mês na água", a mensagem e o botão.
function createHeading(key, count) {
  const row = createElement("div", "heading_row");
  const titleBlock = createElement("div", "title_block");
  titleBlock.append(
    createElement("p", "label", formatMonth(key)),
    createElement("h1", "title_display", "Seu mês na água"),
    createElement("p", "lead_text", monthMessage(count)),
  );
  row.append(titleBlock, createRegisterLink());
  return row;
}

// O botão Registrar treino, no título e no estado vazio.
function createRegisterLink() {
  return createButtonLink(
    "button button_primary",
    "#registrar",
    createIcon("plus", 18),
    "Registrar treino",
  );
}

// A mensagem do mês, com o singular certo, e uma frase própria para o
// mês sem treinos.
function monthMessage(count) {
  if (count === 0) {
    return "Ainda não há treinos este mês.";
  }
  const times = count === 1 ? "1 vez" : `${count} vezes`;
  return `Você treinou ${times} este mês. Boa constância!`;
}

// As métricas Treinos e Distância, comparadas com o mês anterior.
function createMetrics(thisMonth, lastMonth, lastMonthKey) {
  const lastMonthName = formatMonthName(lastMonthKey);
  const row = createElement("div", "metrics_row");
  row.append(
    createMetricCard(
      "Treinos",
      formatNumber(thisMonth.length),
      "",
      `${formatNumber(lastMonth.length)} em ${lastMonthName}`,
    ),
    createMetricCard(
      "Distância",
      formatKilometers(totalDistance(thisMonth)),
      "km",
      `${formatKilometers(totalDistance(lastMonth))} km em ${lastMonthName}`,
    ),
  );
  return row;
}

// Um card de métrica: rótulo, número com a unidade e uma nota.
function createMetricCard(label, value, unit, note) {
  const card = createElement("section", "card metric_card");
  const valueLine = createElement("p");
  valueLine.append(createElement("span", "number number_large", value));
  if (unit) {
    valueLine.append(" ", createElement("span", "unit", unit));
  }
  card.append(
    createElement("p", "label", label),
    valueLine,
    createElement("p", "muted", note),
  );
  return card;
}

// O card "Treinos recentes", com até 4 linhas de treino.
function createRecentWorkouts(workouts) {
  const card = createElement("section", "card");
  const header = createElement("div", "card_header");
  const link = createElement("a", "", "Ver no calendário");
  link.href = "#calendario";
  header.append(createElement("h2", "title", "Treinos recentes"), link);
  card.append(header);
  for (const workout of mostRecent(workouts, RECENT_WORKOUTS_LIMIT)) {
    card.append(createWorkoutRow(workout));
  }
  return card;
}

// Uma linha de treino: título, subtítulo e a etiqueta de origem.
function createWorkoutRow(workout) {
  const row = createElement("div", "workout_row");
  const text = createElement("div");
  text.append(
    createElement("strong", "", formatPoolAndDistance(workout)),
    createElement("p", "muted", workoutSubtitle(workout)),
  );
  row.append(text, createSourceTag());
  return row;
}

// "01/12/2026 · 42:10 · 2:06 /100 m", ou "· sem tempo informado".
function workoutSubtitle(workout) {
  const date = formatDate(workout.workout_date);
  if (workout.pace_seconds_per_100_meters === null) {
    return `${date} · sem tempo informado`;
  }
  return (
    `${date} · ${formatDuration(timedSeconds(workout))} · ` +
    formatPace(workout.pace_seconds_per_100_meters)
  );
}

// Estado vazio, para quem ainda não registrou nenhum treino.
function createEmptyState() {
  const card = createElement("section", "card empty_state");
  const text = createElement("p");
  text.append(
    createElement("strong", "", "Seu fio começa aqui."),
    " Cada treino que você registrar vira uma conta no seu fio. " +
      "Não precisa de relógio: registre o primeiro treino.",
  );
  card.append(text, createRegisterLink());
  return card;
}

// Carregamento: os mesmos blocos da tela, com skeleton no lugar do
// conteúdo. Eles ficam direto na tela, como os de verdade, para os
// espaços entre os blocos serem os mesmos.
function createHomeLoading() {
  const heading = createElement("div", "title_block");
  for (const widthClass of [
    "skeleton_label",
    "skeleton_title",
    "skeleton_text",
  ]) {
    heading.append(
      createElement("div", `skeleton_block skeleton_line ${widthClass}`),
    );
  }
  const metrics = createElement("div", "metrics_row");
  for (let index = 0; index < 2; index += 1) {
    metrics.append(createSkeletonCard("metric_card skeleton_metric"));
  }
  return [heading, metrics, createSkeletonCard("skeleton_recent")];
}
