// Tela Registrar treino (screen_04_log_workout). Dois modos no mesmo
// formulário: o total (D2), um treino com uma série, e o por séries,
// uma set_row por série. A mesma tela edita um treino, com os campos
// preenchidos. Decisões A18: sem o bloco calculado e piscina de 25 ou
// 50 m. Para onde Salvar e Cancelar levam: ao Início, quando a tela
// abre pelo menu; ao Calendário, no dia do treino, quando abre por lá.

const workoutForm = document.getElementById("workout_form");
const totalFields = document.getElementById("total_fields");
const setsFields = document.getElementById("sets_fields");
const setList = document.getElementById("set_list");
const setRowTemplate = document.getElementById("set_row_template");
const distanceCallout = document.getElementById("distance_callout");
const formError = document.getElementById("form_error");

// A classe que marca a opção escolhida, para cada tipo de botão.
const SELECTED_CLASSES = {
  chip: "chip_selected",
  effort_option: "effort_option_selected",
  segmented_option: "segmented_option_selected",
};

// Fica true quando a pessoa clica em "Está certo, manter" (D4).
let distanceConfirmed = false;

// Conta as set_row já criadas, para cada campo ganhar um id único.
let setRowCount = 0;

// O número do treino em edição, ou null quando é um treino novo.
let editingWorkoutId = null;

// O dia do Calendário para onde voltar, ou null para voltar ao Início.
let returnDate = null;

// Liga os botões e campos da tela. Roda uma vez, ao abrir a página.
function setUpLogWorkout() {
  for (const button of document.querySelectorAll(
    "#stroke_selector button, #effort_selector button",
  )) {
    button.addEventListener("click", () => selectOption(button));
  }
  for (const button of document.querySelectorAll("#mode_selector button")) {
    button.addEventListener("click", () => {
      selectOption(button);
      showMode(button.dataset.value);
    });
  }
  workoutForm.elements.distance_in_meters.addEventListener(
    "input",
    onDistanceOrPoolChange,
  );
  workoutForm.elements.pool_length_in_meters.addEventListener(
    "change",
    onDistanceOrPoolChange,
  );
  document
    .getElementById("fix_distance")
    .addEventListener("click", () =>
      workoutForm.elements.distance_in_meters.focus(),
    );
  document
    .getElementById("keep_distance")
    .addEventListener("click", keepDistance);
  document.getElementById("add_set").addEventListener("click", () => {
    addSetRow().querySelector("select").focus();
  });
  document
    .getElementById("cancel_workout")
    .addEventListener("click", () => leave(returnDate));
  workoutForm.addEventListener("submit", saveWorkout);
}

// Abre o registro de um treino novo. Vindo do Calendário, a data do
// dia escolhido chega preenchida, e a tela volta para lá ao terminar.
function openLogWorkout(date) {
  resetForm();
  editingWorkoutId = null;
  returnDate = isPastOrToday(date) ? date : null;
  if (returnDate) {
    workoutForm.elements.workout_date.value = returnDate;
  }
}

// Abre a edição: busca o treino (GET /workouts/{id}) e preenche os
// campos. Ao terminar, a tela volta ao Calendário, no dia do treino.
async function openEditWorkout(workoutId) {
  resetForm();
  editingWorkoutId = workoutId;
  returnDate = todayIso();
  try {
    const workout = await getWorkout(workoutId);
    returnDate = workout.workout_date;
    fillForm(workout);
  } catch (error) {
    showFormError(error.message);
  }
}

// Deixa o formulário como novo: modo total, campos vazios, a data de
// hoje, Crawl e Moderado escolhidos, e uma série vazia esperando no
// modo por séries.
function resetForm() {
  workoutForm.reset();
  workoutForm.elements.workout_date.value = todayIso();
  workoutForm.elements.workout_date.max = todayIso();
  selectValue("mode_selector", "total");
  showMode("total");
  selectValue("stroke_selector", "freestyle");
  selectValue("effort_selector", "moderate");
  setList.replaceChildren();
  addSetRow();
  distanceConfirmed = false;
  distanceCallout.hidden = true;
  formError.hidden = true;
}

// Se o texto é uma data "aaaa-mm-dd" de hoje ou do passado (D8).
function isPastOrToday(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date ?? "") && date <= todayIso();
}

// Preenche os campos com um treino guardado. Uma série só abre no modo
// total (D2); mais de uma, no modo por séries.
function fillForm(workout) {
  const fields = workoutForm.elements;
  fields.workout_date.value = workout.workout_date;
  fields.pool_length_in_meters.value = workout.pool_length_in_meters;
  selectValue("effort_selector", workout.effort);
  if (workout.sets.length === 1) {
    const [onlySet] = workout.sets;
    selectValue("stroke_selector", onlySet.stroke);
    fields.distance_in_meters.value = onlySet.distance_in_meters;
    fields.duration.value =
      onlySet.duration_in_seconds === null
        ? ""
        : formatDuration(onlySet.duration_in_seconds);
    // A distância já foi aceita ao salvar (D4): o aviso só volta se ela
    // mudar.
    distanceConfirmed = true;
    return;
  }
  selectValue("mode_selector", "sets");
  showMode("sets");
  setList.replaceChildren();
  for (const workoutSet of workout.sets) {
    fillSetRow(addSetRow(), workoutSet);
  }
}

// Preenche uma set_row com uma série guardada.
function fillSetRow(row, workoutSet) {
  row.querySelector('[data-field="stroke"]').value = workoutSet.stroke;
  row.querySelector('[data-field="distance"]').value =
    workoutSet.distance_in_meters;
  row.querySelector('[data-field="time"]').value =
    workoutSet.duration_in_seconds === null
      ? ""
      : formatMinutesAndSeconds(workoutSet.duration_in_seconds);
}

// ---------- segmented_control, stroke_selector e effort_selector ----------

// Marca a opção clicada e desmarca as outras do mesmo grupo. O estado
// fica em aria-pressed, para o leitor de tela, e na classe *_selected,
// para o desenho.
function selectOption(chosen) {
  const kind = Object.keys(SELECTED_CLASSES).find((name) =>
    chosen.classList.contains(name),
  );
  for (const option of chosen.parentElement.querySelectorAll("button")) {
    const isChosen = option === chosen;
    option.classList.toggle(SELECTED_CLASSES[kind], isChosen);
    option.setAttribute("aria-pressed", String(isChosen));
  }
}

// Marca, num grupo, a opção de valor informado, como "freestyle".
function selectValue(groupId, value) {
  selectOption(document.querySelector(`#${groupId} [data-value="${value}"]`));
}

// O valor da opção marcada num grupo, como "freestyle".
function selectedValue(groupId) {
  return document.querySelector(`#${groupId} [aria-pressed="true"]`).dataset
    .value;
}

// Mostra os campos de um modo e esconde os do outro. O modo escondido
// também fica desligado (disabled), para o navegador não cobrar os
// campos obrigatórios dele.
function showMode(mode) {
  const isTotal = mode === "total";
  totalFields.hidden = !isTotal;
  totalFields.disabled = !isTotal;
  setsFields.hidden = isTotal;
  setsFields.disabled = isTotal;
}

// ---------- set_row ----------

// Copia o molde da set_row para o fim da lista e devolve a linha nova.
function addSetRow() {
  setRowCount += 1;
  const row = setRowTemplate.content.firstElementChild.cloneNode(true);
  for (const field of row.querySelectorAll("[data-field]")) {
    field.id = `set_${setRowCount}_${field.dataset.field}`;
    row.querySelector(`[data-label-for="${field.dataset.field}"]`).htmlFor =
      field.id;
  }
  row
    .querySelector('[data-action="remove"]')
    .addEventListener("click", () => removeSetRow(row));
  setList.append(row);
  numberSetRows();
  return row;
}

// Tira a série da lista. Um treino precisa de pelo menos uma série:
// na última que sobra, o botão só limpa os campos.
function removeSetRow(row) {
  if (setList.children.length === 1) {
    for (const input of row.querySelectorAll("input")) {
      input.value = "";
    }
    const stroke = row.querySelector("select");
    stroke.selectedIndex = 0;
    stroke.focus();
    return;
  }
  row.remove();
  numberSetRows();
  document.getElementById("add_set").focus();
}

// Nomeia cada botão de remover pela posição: "Remover série 2". O
// leitor de tela lê esse nome, já que o botão só tem o ícone.
function numberSetRows() {
  [...setList.children].forEach((row, index) => {
    row
      .querySelector('[data-action="remove"]')
      .setAttribute("aria-label", `Remover série ${index + 1}`);
  });
}

// ---------- Aviso da distância que não fecha (D4) ----------

// Mudou a distância ou a piscina: o aviso volta a valer.
function onDistanceOrPoolChange() {
  distanceConfirmed = false;
  updateDistanceCallout();
}

// Mostra o aviso quando a distância não fecha com a piscina. Ele não
// bloqueia o envio: a distância é aceita e só sinalizada (D4).
function updateDistanceCallout() {
  const distance = Number(workoutForm.elements.distance_in_meters.value);
  const pool = Number(workoutForm.elements.pool_length_in_meters.value);
  const fits = distance === 0 || distance % pool === 0;
  distanceCallout.hidden = fits || distanceConfirmed;
  document.getElementById("distance_callout_title").textContent =
    `${formatNumber(distance)} m não fecha com piscina de ${pool} m.`;
}

// "Está certo, manter": esconde o aviso até a distância mudar.
function keepDistance() {
  distanceConfirmed = true;
  updateDistanceCallout();
}

// ---------- Salvar ----------

// Monta o treino no formato da API. A data, a piscina e o esforço são
// do treino; as séries dependem do modo.
function buildWorkout() {
  const fields = workoutForm.elements;
  const sets =
    selectedValue("mode_selector") === "total"
      ? [buildTotalSet()]
      : buildSetsFromRows();
  return {
    workout_date: fields.workout_date.value,
    pool_length_in_meters: Number(fields.pool_length_in_meters.value),
    effort: selectedValue("effort_selector"),
    sets,
  };
}

// Modo total: uma série só, com o estilo dos chips (D2).
function buildTotalSet() {
  const fields = workoutForm.elements;
  return {
    stroke: selectedValue("stroke_selector"),
    distance_in_meters: Number(fields.distance_in_meters.value),
    duration_in_seconds: parseDuration(fields.duration.value),
  };
}

// Modo por séries: uma série para cada set_row, na ordem da tela.
function buildSetsFromRows() {
  return [...setList.children].map((row) => ({
    stroke: row.querySelector('[data-field="stroke"]').value,
    distance_in_meters: Number(
      row.querySelector('[data-field="distance"]').value,
    ),
    duration_in_seconds: parseDuration(
      row.querySelector('[data-field="time"]').value,
    ),
  }));
}

// Envia o treino: POST /workouts para um novo, PUT /workouts/{id} para
// um editado. Deu certo: sai da tela. Deu errado: mostra a mensagem.
async function saveWorkout(event) {
  event.preventDefault();
  formError.hidden = true;
  const workout = buildWorkout();
  try {
    if (editingWorkoutId === null) {
      await createWorkout(workout);
    } else {
      await updateWorkout(editingWorkoutId, workout);
    }
    leave(returnDate === null ? null : workout.workout_date);
  } catch (error) {
    showFormError(error.message);
  }
}

// Mostra uma mensagem no aviso de erro do formulário.
function showFormError(message) {
  document.getElementById("form_error_text").textContent = message;
  formError.hidden = false;
}

// Sai da tela: para o Calendário, no dia informado, ou para o Início
// quando não há dia (A18).
function leave(date) {
  location.hash = date === null ? "#inicio" : `#calendario/${date}`;
}
