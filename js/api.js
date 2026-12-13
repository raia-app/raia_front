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

// POST /workouts: registra um treino e devolve o treino guardado.
// Nos erros, a mensagem que a pessoa vai ler: a da regra do domínio
// (400), ou uma genérica quando o formato não passa (422) ou a API não
// responde.
async function createWorkout(workout) {
  let response;
  try {
    response = await fetch(`${API_URL}/workouts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(workout),
    });
  } catch (error) {
    throw new Error("Não foi possível salvar o treino.");
  }
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.message ?? "Confira os dados do treino.");
  }
  return body;
}
