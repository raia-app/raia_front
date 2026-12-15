// Tela Registrar treino (screen_04_log_workout). Dois modos no mesmo
// formulário: o total (D2), um treino com uma série, e o por séries,
// uma set_row por série. Decisões A18: sem o bloco calculado, piscina
// de 25 ou 50 m, e Salvar e Cancelar levam ao Início.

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
    .addEventListener("click", goHome);
  workoutForm.addEventListener("submit", saveWorkout);
}

// Deixa o formulário como novo sempre que a tela abre: modo total,
// campos vazios, a data de hoje, Crawl e Moderado escolhidos, e uma
// série vazia esperando no modo por séries.
function openLogWorkout() {
  workoutForm.reset();
  workoutForm.elements.workout_date.value = todayIso();
  workoutForm.elements.workout_date.max = todayIso();
  selectOption(document.querySelector('#mode_selector [data-value="total"]'));
  showMode("total");
  selectOption(document.querySelector('#stroke_selector [data-value="freestyle"]'));
  selectOption(document.querySelector('#effort_selector [data-value="moderate"]'));
  setList.replaceChildren();
  addSetRow();
  distanceConfirmed = false;
  distanceCallout.hidden = true;
  formError.hidden = true;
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

// Envia o treino (POST /workouts). Deu certo: vai para o Início, onde
// o treino novo já aparece. Deu errado: mostra a mensagem no aviso.
async function saveWorkout(event) {
  event.preventDefault();
  formError.hidden = true;
  try {
    await createWorkout(buildWorkout());
    goHome();
  } catch (error) {
    document.getElementById("form_error_text").textContent = error.message;
    formError.hidden = false;
  }
}

// Salvar e Cancelar levam ao Início (A18).
function goHome() {
  location.hash = "#inicio";
}
