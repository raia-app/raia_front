// Conversa com a API da Raia. Cada função faz um pedido HTTP e devolve
// os dados, ou lança um erro se a API não responder como esperado.

const API_URL = "http://127.0.0.1:5000";

// GET /health: confere se a API está no ar.
async function checkHealth() {
  const response = await fetch(`${API_URL}/health`);
  if (!response.ok) {
    throw new Error(`GET /health respondeu ${response.status}`);
  }
}

// GET /workouts: devolve a lista de treinos guardados.
async function listWorkouts() {
  const response = await fetch(`${API_URL}/workouts`);
  if (!response.ok) {
    throw new Error(`GET /workouts respondeu ${response.status}`);
  }
  const body = await response.json();
  return body.workouts;
}

// GET /workouts/{id}: devolve um treino, para preencher a edição.
async function getWorkout(workoutId) {
  return requestWorkout(
    `/workouts/${workoutId}`,
    { method: "GET" },
    "Não foi possível carregar este treino.",
  );
}

// POST /workouts: registra um treino e devolve o treino guardado.
async function createWorkout(workout) {
  return requestWorkout(
    "/workouts",
    { method: "POST", ...jsonBody(workout) },
    "Não foi possível salvar o treino.",
  );
}

// PUT /workouts/{id}: troca o treino guardado pelo editado.
async function updateWorkout(workoutId, workout) {
  return requestWorkout(
    `/workouts/${workoutId}`,
    { method: "PUT", ...jsonBody(workout) },
    "Não foi possível salvar o treino.",
  );
}

// DELETE /workouts/{id}: exclui o treino. A resposta 204 não tem corpo.
async function deleteWorkout(workoutId) {
  return requestWorkout(
    `/workouts/${workoutId}`,
    { method: "DELETE" },
    "Não foi possível excluir o treino.",
  );
}

// O cabeçalho e o corpo de um pedido que envia um treino em JSON.
function jsonBody(workout) {
  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(workout),
  };
}

// Faz o pedido e devolve o corpo da resposta (null quando é 204). Nos
// erros, lança a mensagem que a pessoa vai ler: a que a API mandou
// (400 de uma regra do domínio, 404 de treino não encontrado), uma
// genérica quando o formato não passa (422), ou a de quando a API não
// responde.
async function requestWorkout(path, options, offlineMessage) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch (error) {
    throw new Error(offlineMessage);
  }
  if (response.status === 204) {
    return null;
  }
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.message ?? "Confira os dados do treino.");
  }
  return body;
}
