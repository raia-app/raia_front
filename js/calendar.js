// Tela Calendário, na visão de mês: a grade do mês, com a cor do
// esforço em cada dia treinado, e o painel do dia escolhido, com Editar
// e Excluir. Ao abrir, o dia escolhido é hoje, ou o dia que vier no
// endereço (#calendario/2026-12-10).

const calendarContent = document.getElementById("calendar_content");

// A ordem dos esforços, do mais leve ao mais pesado. Em dias com mais
// de um treino, vale o esforço mais alto.
const EFFORT_ORDER = ["light", "moderate", "hard"];

// A classe de cor de cada esforço no calendar_day.
const DAY_CLASSES = {
  light: "day_light",
  moderate: "day_moderate",
  hard: "day_heavy",
};

const WEEKDAY_NAMES = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

// O estado da tela: os treinos da API, agrupados por dia, o mês
// mostrado, o dia escolhido e o treino esperando a confirmação de
// exclusão.
let workoutsByDate = new Map();
let shownMonth = currentMonthKey();
let selectedDate = todayIso();
let workoutToDelete = null;

// Busca os treinos (GET /workouts) e monta a tela, com o carregamento
// antes e o aviso de erro se a busca falhar.
async function loadCalendar(date) {
  selectedDate = isPastOrToday(date) ? date : todayIso();
  shownMonth = monthKey(selectedDate);
  workoutToDelete = null;
  calendarContent.replaceChildren(createSkeletonCard("skeleton_recent"));
  try {
    workoutsByDate = groupByDate(await listWorkouts());
    renderCalendar();
  } catch {
    calendarContent.replaceChildren(
      createLoadErrorCallout(() => loadCalendar(selectedDate)),
    );
  }
}

// Monta de novo a grade e o painel, a partir do estado.
function renderCalendar() {
  const layout = createElement("div", "calendar_layout");
  const aside = createElement("aside", "calendar_aside");
  aside.append(createDayPanel());
  if (workoutToDelete !== null) {
    aside.append(createDeleteConfirmation());
  }
  layout.append(createMonthCard(), aside);
  calendarContent.replaceChildren(layout);
}

// ---------- Cálculos ----------

// Agrupa os treinos por data, uma vez só, e deixa os de cada dia na
// ordem em que foram registrados.
function groupByDate(workouts) {
  const groups = new Map();
  for (const workout of workouts) {
    const day = groups.get(workout.workout_date) ?? [];
    day.push(workout);
    groups.set(workout.workout_date, day);
  }
  for (const day of groups.values()) {
    day.sort((first, second) => first.workout_id - second.workout_id);
  }
  return groups;
}

// Os treinos de um dia; uma lista vazia quando não há nenhum.
function workoutsOfDay(date) {
  return workoutsByDate.get(date) ?? [];
}

// O esforço mais alto entre os treinos do dia, ou null sem treino.
function strongestEffort(workouts) {
  let strongest = null;
  for (const workout of workouts) {
    const order = EFFORT_ORDER.indexOf(workout.effort);
    if (strongest === null || order > EFFORT_ORDER.indexOf(strongest)) {
      strongest = workout.effort;
    }
  }
  return strongest;
}

// O estilo do treino: o da série, quando todas são do mesmo estilo; ou
// Misto, quando os estilos variam.
function workoutStroke(workout) {
  const strokes = new Set(workout.sets.map((workoutSet) => workoutSet.stroke));
  return strokes.size === 1 ? [...strokes][0] : "mixed";
}

// "Piscina 25 m · 1.500 m · 28:00". Com várias séries, o fim é
// "3 séries"; sem tempo, "sem tempo informado", como no Início.
function workoutSummary(workout) {
  const start = `${formatPoolAndDistance(workout)} · `;
  if (workout.sets.length > 1) {
    return `${start}${workout.sets.length} séries`;
  }
  const seconds = workout.sets[0].duration_in_seconds;
  return seconds === null
    ? `${start}sem tempo informado`
    : `${start}${formatDuration(seconds)}`;
}

// ---------- Card do mês ----------

// O card com as setas, a grade e a legenda.
function createMonthCard() {
  const card = createElement("section", "card calendar_month");
  card.append(createMonthHeader(), createMonthGrid(), createLegend());
  return card;
}

// As setas de mês anterior e próximo, com o título no meio.
function createMonthHeader() {
  const header = createElement("div", "row_between calendar_month_header");
  header.append(
    createMonthButton("chevron_left", "Mês anterior", -1),
    createElement("h2", "title", formatMonthTitle(shownMonth)),
    createMonthButton("chevron_right", "Próximo mês", 1),
  );
  return header;
}

// Um botão só com ícone, que anda um mês para trás (-1) ou para a
// frente (1). O dia escolhido continua o mesmo, no painel ao lado.
function createMonthButton(iconName, label, months) {
  const button = createButton(
    "button button_secondary button_icon",
    () => {
      shownMonth = shiftMonth(shownMonth, months);
      renderCalendar();
      calendarContent.querySelector(`[aria-label="${label}"]`).focus();
    },
    createIcon(iconName, 18),
  );
  button.setAttribute("aria-label", label);
  return button;
}

// A grade de 7 colunas: os nomes dos dias, as casas vazias antes do
// dia 1 (a semana começa na segunda) e os dias do mês.
function createMonthGrid() {
  const grid = createElement("div", "calendar_grid");
  for (const name of WEEKDAY_NAMES) {
    grid.append(createElement("span", "label calendar_weekday", name));
  }
  const blanks = weekdaysBeforeFirstDay(shownMonth);
  for (let index = 0; index < blanks; index += 1) {
    grid.append(createElement("span"));
  }
  const days = daysInMonth(shownMonth);
  for (let day = 1; day <= days; day += 1) {
    grid.append(createDay(dateInMonth(shownMonth, day), day));
  }
  return grid;
}

// Um calendar_day: um botão que escolhe o dia. Os dias treinados levam
// a cor e a palavra do esforço mais alto. Os dias futuros ficam
// desligados, porque não se registra treino no futuro.
function createDay(date, day) {
  const button = createButton("calendar_day", () => selectDay(date));
  button.append(createElement("span", "", String(day)));
  if (date > todayIso()) {
    button.disabled = true;
    button.setAttribute("aria-label", `Dia ${day}, no futuro`);
    return button;
  }
  const effort = strongestEffort(workoutsOfDay(date));
  if (effort === null) {
    button.setAttribute("aria-label", `Dia ${day}, sem treino`);
  } else {
    const effortName = EFFORT_NAMES[effort].toLowerCase();
    button.classList.add(DAY_CLASSES[effort]);
    button.setAttribute("aria-label", `Dia ${day}, treino ${effortName}`);
    button.append(createElement("span", "calendar_day_effort", effortName));
  }
  button.setAttribute("aria-pressed", String(date === selectedDate));
  return button;
}

// Escolhe um dia: guarda no endereço, sem recarregar a tela, para que
// a volta da edição caia no mesmo dia.
function selectDay(date) {
  selectedDate = date;
  workoutToDelete = null;
  history.replaceState(null, "", `#calendario/${date}`);
  renderCalendar();
  calendarContent.querySelector('.calendar_day[aria-pressed="true"]').focus();
}

// A legenda das cores, com a regra dos dias com mais de um treino.
function createLegend() {
  const legend = createElement("div", "calendar_legend");
  for (const effort of EFFORT_ORDER) {
    const item = createElement("span", "calendar_legend_item");
    const swatch = createElement(
      "span",
      `calendar_legend_swatch ${DAY_CLASSES[effort]}`,
    );
    item.append(swatch, EFFORT_NAMES[effort]);
    legend.append(item);
  }
  legend.append(
    createElement(
      "span",
      "muted",
      "Em dias com mais de um treino, vale o esforço mais alto.",
    ),
  );
  return legend;
}

// ---------- Painel do dia ----------

// O card do dia escolhido: os treinos, com Editar e Excluir, e o botão
// de registrar outro. Sem treino: "Nenhum treino neste dia".
function createDayPanel() {
  const card = createElement("section", "card calendar_day_panel");
  const heading = createElement("div");
  heading.append(
    createElement("h2", "title", formatDayAndMonth(selectedDate)),
    createElement("p", "muted", "Treinos do dia"),
  );
  card.append(heading);
  const workouts = workoutsOfDay(selectedDate);
  for (const workout of workouts) {
    card.append(createWorkoutBox(workout));
  }
  if (workouts.length === 0) {
    card.append(createElement("p", "", "Nenhum treino neste dia"));
  }
  card.append(
    createButtonLink(
      "button button_primary button_block",
      `#registrar/${selectedDate}`,
      createIcon("plus", 18),
      workouts.length === 0
        ? "Registrar treino neste dia"
        : "Adicionar outro treino neste dia",
    ),
  );
  return card;
}

// A caixa de um treino: etiquetas, resumo e os botões Editar e Excluir.
function createWorkoutBox(workout) {
  const box = createElement("div", "calendar_workout");
  const tags = createElement("div", "calendar_workout_tags");
  tags.append(
    createElement(
      "span",
      "tag tag_plain",
      STROKE_NAMES[workoutStroke(workout)],
    ),
    createElement("span", "tag tag_plain", EFFORT_NAMES[workout.effort]),
    createSourceTag(),
  );
  const summary = createElement("p");
  summary.append(createElement("strong", "", workoutSummary(workout)));
  const actions = createElement("div", "calendar_workout_actions");
  actions.append(
    createButtonLink(
      "button button_secondary button_compact",
      `#editar/${workout.workout_id}`,
      createIcon("pencil", 16),
      "Editar",
    ),
    createButton(
      "button button_secondary button_compact",
      () => askToDelete(workout),
      createIcon("trash", 16),
      "Excluir",
    ),
  );
  box.append(tags, summary, actions);
  return box;
}

// ---------- Exclusão ----------

// Pede a confirmação: o card aparece abaixo do painel, com o foco no
// Cancelar, a escolha que não apaga nada.
function askToDelete(workout) {
  workoutToDelete = workout;
  renderCalendar();
  document.getElementById("cancel_delete").focus();
}

// O card de confirmação, com Excluir e Cancelar.
function createDeleteConfirmation() {
  const card = createElement("section", "card delete_confirmation");
  card.setAttribute("role", "alertdialog");
  card.setAttribute("aria-labelledby", "delete_title");
  const title = createElement("h3", "delete_title", "Excluir este treino?");
  title.id = "delete_title";
  const cancel = createButton(
    "button button_secondary",
    cancelDelete,
    "Cancelar",
  );
  cancel.id = "cancel_delete";
  const actions = createElement("div", "calendar_workout_actions");
  actions.append(
    createButton("button button_danger", confirmDelete, "Excluir"),
    cancel,
  );
  card.append(
    createElement("p", "label", "Confirmação ao excluir"),
    title,
    actions,
  );
  return card;
}

// "Cancelar": fecha a confirmação sem apagar nada.
function cancelDelete() {
  workoutToDelete = null;
  renderCalendar();
}

// Exclui (DELETE /workouts/{id}) e carrega o calendário de novo, no
// mesmo dia. Enquanto o pedido não termina, os botões ficam
// desligados, para um segundo clique não pedir a exclusão duas vezes.
// Se a exclusão falhar, o card de confirmação mostra a mensagem.
async function confirmDelete(event) {
  const buttons = event.currentTarget.parentElement.querySelectorAll("button");
  for (const button of buttons) {
    button.disabled = true;
  }
  try {
    await deleteWorkout(workoutToDelete.workout_id);
  } catch (error) {
    showDeleteError(error.message);
    for (const button of buttons) {
      button.disabled = false;
    }
    return;
  }
  loadCalendar(selectedDate);
}

// Mostra a mensagem de erro dentro do card de confirmação.
function showDeleteError(message) {
  document.getElementById("delete_error")?.remove();
  const error = createElement("p", "", message);
  error.id = "delete_error";
  error.setAttribute("role", "alert");
  document.getElementById("delete_title").parentElement.append(error);
}
