// Endereço da API da Raia, rodando no próprio computador.
const API_URL = "http://127.0.0.1:5000";

// Como cada esforço aparece na tela.
const EFFORT_LABELS = {
  light: "Leve",
  moderate: "Moderado",
  hard: "Forte",
};

// Busca os treinos na API e desenha um card para cada um.
async function loadWorkouts() {
  try {
    const response = await fetch(`${API_URL}/workouts`);
    const data = await response.json();
    renderWorkouts(data.workouts);
  } catch (error) {
    showEmptyMessage("Não foi possível falar com a API. Ela está ligada?");
  }
}

// Troca o conteúdo da lista pelos cards dos treinos recebidos.
function renderWorkouts(workouts) {
  const list = document.getElementById("workout-list");
  list.replaceChildren();
  if (workouts.length === 0) {
    showEmptyMessage("Nenhum treino registrado ainda.");
    return;
  }
  document.getElementById("empty-message").hidden = true;
  for (const workout of workouts) {
    list.append(createWorkoutCard(workout));
  }
}

// Mostra a mensagem que aparece no lugar da lista.
function showEmptyMessage(text) {
  const message = document.getElementById("empty-message");
  message.textContent = text;
  message.hidden = false;
}

// Monta o card de um treino, um elemento de cada vez.
function createWorkoutCard(workout) {
  const card = document.createElement("li");
  card.className = "workout-card";
  card.dataset.effort = workout.effort;

  const title = document.createElement("h3");
  title.textContent = formatDate(workout.workout_date);

  const distance = document.createElement("p");
  distance.className = "workout-distance";
  distance.textContent = `${workout.total_distance_in_meters} m`;

  const details = document.createElement("p");
  details.className = "workout-details";
  details.textContent = [
    `Piscina de ${workout.pool_length_in_meters} m`,
    EFFORT_LABELS[workout.effort],
    formatPace(workout),
  ].join(" · ");

  card.append(title, distance, details);

  if (!workout.fits_pool) {
    const warning = document.createElement("p");
    warning.className = "workout-warning";
    warning.textContent = "A distância não fecha com a piscina.";
    card.append(warning);
  }
  return card;
}

// Transforma "2026-12-01" em "01/12/2026".
function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

// Transforma 105 segundos em "1:45 /100 m", com "~" se for estimado.
function formatPace(workout) {
  const seconds = workout.pace_seconds_per_100_meters;
  if (seconds === null) {
    return "Sem ritmo";
  }
  const rounded = Math.round(seconds);
  const minutes = Math.floor(rounded / 60);
  const remainingSeconds = String(rounded % 60).padStart(2, "0");
  const prefix = workout.is_pace_estimated ? "~" : "";
  return `${prefix}${minutes}:${remainingSeconds} /100 m`;
}

loadWorkouts();
