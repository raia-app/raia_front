// Tela Calendário (screen_05_calendar), só na visão de mês (A19): a
// grade do mês, com a cor do esforço em cada dia treinado, e o painel
// do dia escolhido, com Editar e Excluir. Ao abrir, o dia escolhido é
// hoje, ou o dia que vier no endereço (#calendario/2026-12-10).

const calendarContent = document.getElementById("calendar_content");

// A ordem dos esforços, do mais leve ao mais pesado. Em dias com mais
// de um treino, vale o esforço mais alto (screen_05).
const EFFORT_ORDER = ["light", "moderate", "hard"];

// A classe de cor de cada esforço no calendar_day.
const DAY_CLASSES = {
  light: "day_light",
  moderate: "day_moderate",
  hard: "day_heavy",
};

const WEEKDAY_NAMES = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

// O estado da tela: os treinos da API, o mês mostrado, o dia escolhido
// e o treino esperando a confirmação de exclusão.
let calendarWorkouts = [];
let shownMonth = currentMonthKey();
let selectedDate = todayIso();
let workoutToDelete = null;

// Busca os treinos (GET /workouts) e monta a tela, com o carregamento
// antes e o aviso de erro se a busca falhar (A17).
async function loadCalendar(date) {
  selectedDate = isPastOrToday(date) ? date : todayIso();
  shownMonth = monthKey(selectedDate);
  workoutToDelete = null;
  calendarContent.replaceChildren(createSkeletonCard("skeleton_recent"));
  try {
    calendarWorkouts = await listWorkouts();
    renderCalendar();
  } catch (error) {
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

// Os treinos de um dia, na ordem em que foram registrados.
function workoutsOfDay(date) {
  return calendarWorkouts
    .filter((workout) => workout.workout_date === date)
    .sort((first, second) => first.workout_id - second.workout_id);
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
// Misto, quando os estilos variam, como no painel do dia do design.
function workoutStroke(workout) {
  const strokes = new Set(workout.sets.map((workoutSet) => workoutSet.stroke));
  return strokes.size === 1 ? [...strokes][0] : "mixed";
}

// "Piscina 25 m · 1.500 m · 28:00". Com várias séries, o fim é
// "3 séries"; sem tempo, "sem tempo informado", como no Início.
function workoutSummary(workout) {
  const start =
    `Piscina ${workout.pool_length_in_meters} m · ` +
    `${formatNumber(workout.total_distance_in_meters)} m · `;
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
    createMonthButton("chevron_left", "Mês anterior", previousMonthKey),
    createElement("h2", "title", formatMonthTitle(shownMonth)),
    createMonthButton("chevron_right", "Próximo mês", nextMonthKey),
  );
  return header;
}

// Um botão só com ícone, que troca o mês mostrado. O dia escolhido
// continua o mesmo, no painel ao lado.
function createMonthButton(iconName, label, changeMonth) {
  const button = createElement("button", "button button_secondary button_icon");
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.append(createIcon(iconName, 18));
  button.addEventListener("click", () => {
    shownMonth = changeMonth(shownMonth);
    renderCalendar();
    calendarContent.querySelector(`[aria-label="${label}"]`).focus();
  });
  return button;
}

// A grade de 7 colunas: os nomes dos dias, as casas vazias antes do
// dia 1 (a semana começa na segunda, D7) e os dias do mês.
function createMonthGrid() {
  const grid = createElement("div", "calendar_grid");
  for (const name of WEEKDAY_NAMES) {
    grid.append(createElement("span", "label calendar_weekday", name));
  }
  const [year, month] = shownMonth.split("-").map(Number);
  // getDay() conta do domingo (0); aqui a conta começa na segunda.
  const blanks = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  for (let index = 0; index < blanks; index += 1) {
    grid.append(createElement("span"));
  }
  const daysInMonth = new Date(year, month, 0).getDate();
  for (let day = 1; day <= daysInMonth; day += 1) {
    grid.append(createDay(isoDateOf(year, month, day), day));
  }
  return grid;
}

// Um calendar_day. Dias futuros só aparecem apagados, sem ação (D8).
// Os outros são botões que escolhem o dia; os treinados levam a cor e
// a palavra do esforço mais alto.
function createDay(date, day) {
  if (date > todayIso()) {
    const future = createElement("span", "calendar_day day_future");
    future.setAttribute("aria-label", `Dia ${day}, no futuro`);
    future.append(createElement("span", "", String(day)));
    return future;
  }
  const effort = strongestEffort(workoutsOfDay(date));
  const button = createElement("button", "calendar_day");
  button.type = "button";
  button.append(createElement("span", "", String(day)));
  if (effort === null) {
    button.setAttribute("aria-label", `Dia ${day}, sem treino`);
  } else {
    const effortName = EFFORT_NAMES[effort].toLowerCase();
    button.classList.add(DAY_CLASSES[effort]);
    button.setAttribute("aria-label", `Dia ${day}, treino ${effortName}`);
    button.append(createElement("span", "calendar_day_effort", effortName));
  }
  const isSelected = date === selectedDate;
  button.classList.toggle("day_selected", isSelected);
  button.setAttribute("aria-pressed", String(isSelected));
  button.addEventListener("click", () => selectDay(date));
  return button;
}

// Escolhe um dia: guarda no endereço, sem recarregar a tela, para que
// a volta da edição caia no mesmo dia.
function selectDay(date) {
  selectedDate = date;
  workoutToDelete = null;
  history.replaceState(null, "", `#calendario/${date}`);
  renderCalendar();
  calendarContent.querySelector(".day_selected").focus();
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
  const add = createElement("a", "button button_primary button_block");
  add.href = `#registrar/${selectedDate}`;
  add.append(
    createIcon("plus", 18),
    workouts.length === 0
      ? "Registrar treino neste dia"
      : "Adicionar outro treino neste dia",
  );
  card.append(add);
  return card;
}

// A caixa de um treino: etiquetas, resumo e os botões Editar e Excluir.
function createWorkoutBox(workout) {
  const box = createElement("div", "calendar_workout");
  const tags = createElement("div", "calendar_workout_tags");
  tags.append(
    createElement("span", "tag tag_plain", STROKE_NAMES[workoutStroke(workout)]),
    createElement("span", "tag tag_plain", EFFORT_NAMES[workout.effort]),
    createElement("span", "tag tag_manual", "Manual"),
  );
  const summary = createElement("p");
  summary.append(createElement("strong", "", workoutSummary(workout)));

  const edit = createElement("a", "button button_secondary button_compact");
  edit.href = `#editar/${workout.workout_id}`;
  edit.append(createIcon("pencil", 16), "Editar");
  const remove = createElement(
    "button",
    "button button_secondary button_compact",
  );
  remove.type = "button";
  remove.append(createIcon("trash", 16), "Excluir");
  remove.addEventListener("click", () => askToDelete(workout));
  const actions = createElement("div", "calendar_workout_actions");
  actions.append(edit, remove);

  box.append(tags, summary, actions);
  return box;
}

// ---------- Exclusão ----------

// Pede a confirmação: o card aparece abaixo do painel, com o foco no
// Cancelar, a escolha que não apaga nada.
function askToDelete(workout) {
  workoutToDelete = workout;
  renderCalendar();
  calendarContent.querySelector("#cancel_delete").focus();
}

// O card de confirmação, sem a frase das conquistas, que ainda não
// existem no MVP (A19).
function createDeleteConfirmation() {
  const card = createElement("section", "card delete_confirmation");
  card.setAttribute("role", "alertdialog");
  card.setAttribute("aria-labelledby", "delete_title");
  const title = createElement("h3", "delete_title", "Excluir este treino?");
  title.id = "delete_title";
  const confirm = createElement("button", "button button_danger", "Excluir");
  confirm.type = "button";
  confirm.addEventListener("click", confirmDelete);
  const cancel = createElement("button", "button button_secondary", "Cancelar");
  cancel.type = "button";
  cancel.id = "cancel_delete";
  cancel.addEventListener("click", () => {
    workoutToDelete = null;
    renderCalendar();
  });
  const actions = createElement("div", "calendar_workout_actions");
  actions.append(confirm, cancel);
  card.append(
    createElement("p", "label", "Confirmação ao excluir"),
    title,
    actions,
  );
  return card;
}

// Exclui (DELETE /workouts/{id}) e busca a lista de novo. Se falhar,
// o card de confirmação mostra a mensagem.
async function confirmDelete() {
  try {
    await deleteWorkout(workoutToDelete.workout_id);
    workoutToDelete = null;
    calendarWorkouts = await listWorkouts();
    renderCalendar();
  } catch (error) {
    const card = calendarContent.querySelector(".delete_confirmation");
    card.querySelector(".delete_error")?.remove();
    card.append(createElement("p", "field_error delete_error", error.message));
  }
}
