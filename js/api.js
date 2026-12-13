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
