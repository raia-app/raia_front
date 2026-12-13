// Tela Registrar treino (screen_04_log_workout), modo total (D2): um
// treino com uma série. Decisões A18: sem o bloco calculado, piscina
// de 25 ou 50 m, e Salvar e Cancelar levam ao Início.

const workoutForm = document.getElementById("workout_form");
const distanceCallout = document.getElementById("distance_callout");
const formError = document.getElementById("form_error");

// Fica true quando a pessoa clica em "Está certo, manter" (D4).
let distanceConfirmed = false;

// Liga os botões e campos da tela. Roda uma vez, ao abrir a página.
function setUpLogWorkout() {
  for (const button of document.querySelectorAll(
    "#stroke_selector button, #effort_selector button",
  )) {
    button.addEventListener("click", () => selectOption(button));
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
  document
    .getElementById("cancel_workout")
    .addEventListener("click", goHome);
  workoutForm.addEventListener("submit", saveWorkout);
}

// Deixa o formulário como novo sempre que a tela abre: campos vazios,
// a data de hoje, Crawl e Moderado escolhidos, como no design.
function openLogWorkout() {
  workoutForm.reset();
  workoutForm.elements.workout_date.value = todayIso();
  workoutForm.elements.workout_date.max = todayIso();
  selectOption(document.querySelector('#stroke_selector [data-value="freestyle"]'));
  selectOption(document.querySelector('#effort_selector [data-value="moderate"]'));
  distanceConfirmed = false;
  distanceCallout.hidden = true;
  formError.hidden = true;
}

// ---------- stroke_selector e effort_selector ----------

// Marca a opção clicada e desmarca as outras do mesmo grupo. O estado
// fica em aria-pressed, para o leitor de tela, e na classe *_selected,
// para o desenho.
function selectOption(chosen) {
  for (const option of chosen.parentElement.querySelectorAll("button")) {
    const isChosen = option === chosen;
    const selectedClass = option.classList.contains("chip")
      ? "chip_selected"
      : "effort_option_selected";
    option.classList.toggle(selectedClass, isChosen);
    option.setAttribute("aria-pressed", String(isChosen));
  }
}

// O valor da opção marcada num grupo, como "freestyle".
function selectedValue(groupId) {
  return document.querySelector(`#${groupId} [aria-pressed="true"]`).dataset
    .value;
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

// Monta o treino no formato da API: o modo total é uma série só (D2).
function buildWorkout() {
  const fields = workoutForm.elements;
  return {
    workout_date: fields.workout_date.value,
    pool_length_in_meters: Number(fields.pool_length_in_meters.value),
    effort: selectedValue("effort_selector"),
    sets: [
      {
        stroke: selectedValue("stroke_selector"),
        distance_in_meters: Number(fields.distance_in_meters.value),
        duration_in_seconds: parseDuration(fields.duration.value),
      },
    ],
  };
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
