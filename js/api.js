// Conversa com a API da Raia. Cada função faz um pedido HTTP e devolve
// os dados, ou lança um erro com uma frase que a pessoa pode ler.

const API_URL = "http://127.0.0.1:5000";

// GET /health: confere se a API está no ar.
async function checkHealth() {
  await request("/health", { method: "GET" }, "A API não respondeu.");
}

// GET /workouts: devolve a lista de treinos guardados.
async function listWorkouts() {
  const body = await request(
    "/workouts",
    { method: "GET" },
    "Não foi possível carregar seus treinos.",
  );
  return body.workouts;
}

// GET /workouts/{id}: devolve um treino, para preencher a edição.
async function getWorkout(workoutId) {
  return request(
    `/workouts/${workoutId}`,
    { method: "GET" },
    "Não foi possível carregar este treino.",
  );
}

// POST /workouts: registra um treino e devolve o treino guardado.
async function createWorkout(workout) {
  return request(
    "/workouts",
    { method: "POST", ...jsonBody(workout) },
    "Não foi possível salvar o treino.",
  );
}

// PUT /workouts/{id}: troca o treino guardado pelo editado.
async function updateWorkout(workoutId, workout) {
  return request(
    `/workouts/${workoutId}`,
    { method: "PUT", ...jsonBody(workout) },
    "Não foi possível salvar o treino.",
  );
}

// DELETE /workouts/{id}: exclui o treino.
async function deleteWorkout(workoutId) {
  return request(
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

// Faz o pedido e devolve o corpo da resposta, ou null quando ela não
// tem corpo (204). Quando algo dá errado, lança um erro com a frase da
// operação, como "Não foi possível salvar o treino.", ou com a frase
// que a própria API mandou.
async function request(path, options, failureMessage) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new Error(failureMessage);
  }
  if (response.status === 204) {
    return null;
  }
  const body = await readJson(response);
  if (response.ok && body !== null) {
    return body;
  }
  throw new Error(errorMessage(response.status, body, failureMessage));
}

// O corpo da resposta em JSON, ou null quando ele não é JSON, como a
// página de erro que o servidor manda quando algo quebra por dentro.
async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

// A frase de um erro: a que a API mandou (um 400 de uma regra do treino
// ou um 404 de treino não encontrado); a de dados inválidos, num 422;
// ou a frase da operação, para qualquer outro caso.
function errorMessage(status, body, failureMessage) {
  if (typeof body?.message === "string") {
    return body.message;
  }
  if (status === 422) {
    return "Confira os dados do treino.";
  }
  return failureMessage;
}
