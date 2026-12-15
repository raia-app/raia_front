// Formatos de exibição: números com o ponto de milhar do Brasil, datas
// e meses por extenso, tempos como no cronômetro e os nomes dos estilos
// e dos esforços. Tem também a leitura do tempo digitado, o caminho de
// volta do formatDuration.

const MONTH_NAMES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

// Os nomes de cada estilo e de cada esforço, como a API os devolve.
const STROKE_NAMES = {
  freestyle: "Crawl",
  backstroke: "Costas",
  breaststroke: "Peito",
  butterfly: "Borboleta",
  drill: "Educativo",
  mixed: "Misto",
};

const EFFORT_NAMES = { light: "Leve", moderate: "Moderado", hard: "Pesado" };

// ---------- Números ----------

// 2000 vira "2.000".
function formatNumber(value) {
  return value.toLocaleString("pt-BR");
}

// 14200 metros viram "14,2" (quilômetros, com uma casa decimal).
function formatKilometers(meters) {
  return (meters / 1000).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

// "Piscina 25 m · 1.500 m": a piscina e a distância total do treino.
function formatPoolAndDistance(workout) {
  return (
    `Piscina ${workout.pool_length_in_meters} m · ` +
    `${formatNumber(workout.total_distance_in_meters)} m`
  );
}

// ---------- Datas e meses ----------

// "2026-12-01" vira "01/12/2026".
function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

// "2026-12" vira "dezembro".
function formatMonthName(key) {
  return MONTH_NAMES[Number(key.slice(5, 7)) - 1];
}

// "2026-12" vira "dezembro de 2026".
function formatMonth(key) {
  return `${formatMonthName(key)} de ${key.slice(0, 4)}`;
}

// "2026-12" vira "Dezembro de 2026", com maiúscula, para um título.
function formatMonthTitle(key) {
  const month = formatMonth(key);
  return month[0].toUpperCase() + month.slice(1);
}

// "2026-12-05" vira "5 de dezembro".
function formatDayAndMonth(isoDate) {
  const day = Number(isoDate.slice(8, 10));
  return `${day} de ${formatMonthName(monthKey(isoDate))}`;
}

// ---------- Tempos ----------

// 450 segundos viram "7:30", e 3920 viram "65:20": sempre em minutos e
// segundos, como no tempo de uma série.
function formatMinutesAndSeconds(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  return `${minutes}:${twoDigits(totalSeconds % 60)}`;
}

// 2530 segundos viram "42:10", e 3920 viram "1:05:20": com as horas só
// quando passa de uma hora.
function formatDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  if (hours === 0) {
    return formatMinutesAndSeconds(totalSeconds);
  }
  const rest = totalSeconds % 3600;
  return `${hours}:${twoDigits(Math.floor(rest / 60))}:${twoDigits(rest % 60)}`;
}

// 126 segundos por 100 metros viram "2:06 /100 m".
function formatPace(secondsPer100Meters) {
  return `${formatDuration(Math.round(secondsPer100Meters))} /100 m`;
}

// "45:32" vira 2732 segundos e "1:05:20" vira 3920. Vazio vira null:
// o tempo é opcional. O formato já foi conferido pelo pattern do campo.
function parseDuration(text) {
  const trimmed = text.trim();
  if (trimmed === "") {
    return null;
  }
  let seconds = 0;
  for (const part of trimmed.split(":")) {
    seconds = seconds * 60 + Number(part);
  }
  return seconds;
}
