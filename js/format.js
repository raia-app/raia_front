// Formatos de exibição, como o design mostra: números com o ponto de
// milhar do Brasil, datas dd/mm/aaaa e tempos como no cronômetro.

const MONTH_NAMES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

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

// "2026-12-01" vira "01/12/2026". A data é lida como texto, e não com
// new Date(), para não mudar de dia por causa do fuso (D7).
function formatDate(isoDate) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

// 2530 segundos viram "42:10"; 3920 viram "1:05:20".
function formatDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`;
  }
  return `${minutes}:${seconds}`;
}

// 126 segundos por 100 metros viram "2:06 /100 m".
function formatPace(secondsPer100Meters) {
  return `${formatDuration(Math.round(secondsPer100Meters))} /100 m`;
}

// O mês de uma data "aaaa-mm-dd", como "2026-12".
function monthKey(isoDate) {
  return isoDate.slice(0, 7);
}

// "2026-12" vira "dezembro de 2026".
function formatMonth(key) {
  const [year, month] = key.split("-");
  return `${MONTH_NAMES[Number(month) - 1]} de ${year}`;
}

// "2026-12" vira "dezembro".
function formatMonthName(key) {
  return MONTH_NAMES[Number(key.split("-")[1]) - 1];
}

// O mês anterior: "2026-01" vira "2025-12".
function previousMonthKey(key) {
  const [year, month] = key.split("-").map(Number);
  if (month === 1) {
    return `${year - 1}-12`;
  }
  return `${year}-${String(month - 1).padStart(2, "0")}`;
}

// O mês de hoje, no fuso do computador, como "2026-12".
function currentMonthKey() {
  return monthKey(todayIso());
}

// A data de hoje como "2026-12-13", no fuso do computador. O mês do
// getMonth() começa em zero, por isso o + 1.
function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// "45:32" vira 2732 segundos e "1:05:20" vira 3920. Vazio vira null:
// o tempo é opcional (D1).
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
