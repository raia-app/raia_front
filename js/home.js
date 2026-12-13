// Tela Início (screen_03_home), no recorte do MVP (decisões A14 e A16):
// o título com a mensagem do mês, as métricas Treinos e Distância e os
// Treinos recentes. Sequência, Seu fio, Marcos, Metas ativas e o Ritmo
// na piscina entram depois da entrega da PUC.

const RECENT_WORKOUTS_LIMIT = 4;

// Busca os treinos e monta a tela, mostrando o carregamento antes e o
// aviso de erro se a busca falhar (A17). Se a API está no ar é
// conferido antes, pelo app.js.
async function loadHome() {
  const screen = document.getElementById("screen_home");
  screen.replaceChildren(createHomeLoading());
  try {
    const workouts = await listWorkouts();
    screen.replaceChildren(...createHome(workouts));
  } catch (error) {
    screen.replaceChildren(createLoadErrorCallout(loadHome));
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
  const lastMonth = previousMonthKey(thisMonth);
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

// ---------- Cálculos de exibição (só contagem e soma, A16) ----------

// Os treinos de um mês, como "2026-12".
function workoutsOfMonth(workouts, key) {
  return workouts.filter((workout) => monthKey(workout.workout_date) === key);
}

// A soma das distâncias que a API já calculou para cada treino.
function totalDistance(workouts) {
  let meters = 0;
  for (const workout of workouts) {
    meters += workout.total_distance_in_meters;
  }
  return meters;
}

// O tempo das séries que têm tempo: as mesmas que a API usa para o
// ritmo (D6).
function timedSeconds(workout) {
  let seconds = 0;
  for (const workoutSet of workout.sets) {
    if (workoutSet.duration_in_seconds !== null) {
      seconds += workoutSet.duration_in_seconds;
    }
  }
  return seconds;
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

// Rótulo do mês, "Seu mês na água", a mensagem e o botão.
function createHeading(key, count) {
  const row = createElement("div", "heading_row");
  const titleBlock = createElement("div", "title_block");
  titleBlock.append(
    createElement("p", "label", formatMonth(key)),
    createElement("h1", "title_display", "Seu mês na água"),
    createElement("p", "lead_text", monthMessage(count)),
  );
  const action = createElement("a", "button button_primary");
  action.href = "#registrar";
  action.append(createIcon("plus", 18), "Registrar treino");
  row.append(titleBlock, action);
  return row;
}

// O texto do design, com o singular certo; sem treinos no mês, a
// frase aprovada no 7.2.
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

// metric_card: rótulo, número com unidade e nota.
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

// O card "Treinos recentes", com até 4 workout_row.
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

// workout_row: título, subtítulo e a etiqueta de origem.
function createWorkoutRow(workout) {
  const row = createElement("div", "workout_row");
  const text = createElement("div");
  text.append(
    createElement(
      "strong",
      "",
      `Piscina ${workout.pool_length_in_meters} m · ` +
        `${formatNumber(workout.total_distance_in_meters)} m`,
    ),
    createElement("p", "muted", workoutSubtitle(workout)),
  );
  row.append(text, createElement("span", "tag tag_manual", "Manual"));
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

// Estado vazio, a partir da nota "ESTADO VAZIO · USUÁRIO NOVO" do
// design, sem a parte do .fit (A14).
function createEmptyState() {
  const card = createElement("section", "card empty_state");
  const text = createElement("p");
  text.append(
    createElement("strong", "", "Seu fio começa aqui."),
    " Cada treino que você registrar vira uma conta no seu fio. " +
      "Não precisa de relógio: registre o primeiro treino.",
  );
  const action = createElement("a", "button button_primary");
  action.href = "#registrar";
  action.append(createIcon("plus", 18), "Registrar treino");
  card.append(text, action);
  return card;
}

// screen_03_loading: o mesmo arranjo, com skeleton_block no lugar do
// conteúdo. As larguras e alturas são as do Penpot.
function createHomeLoading() {
  const loading = createElement("div", "stack home_loading");
  loading.setAttribute("aria-busy", "true");
  loading.setAttribute("aria-label", "Carregando o resumo do mês");

  const heading = createElement("div", "title_block");
  for (const width of [160, 420, 360]) {
    const line = createElement("div", "skeleton_block skeleton_line");
    line.style.width = `${width}px`;
    heading.append(line);
  }

  const metrics = createElement("div", "metrics_row");
  for (let index = 0; index < 2; index += 1) {
    metrics.append(createSkeletonCard("metric_card skeleton_metric"));
  }

  loading.append(heading, metrics, createSkeletonCard("skeleton_recent"));
  return loading;
}

// skeleton_card: um card com três linhas de skeleton.
function createSkeletonCard(extraClass) {
  const card = createElement("div", `skeleton_card ${extraClass}`);
  for (let index = 0; index < 3; index += 1) {
    card.append(createElement("div", "skeleton_block skeleton_line"));
  }
  return card;
}
