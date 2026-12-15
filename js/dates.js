// Contas com datas. As datas andam como texto "aaaa-mm-dd", do jeito
// que a API usa, e os meses como "aaaa-mm". Assim, nenhuma data muda de
// dia por causa do fuso, e comparar duas datas é comparar dois textos.

// 5 vira "05".
function twoDigits(number) {
  return String(number).padStart(2, "0");
}

// A data de hoje, no fuso do computador, como "2026-12-13". O
// getMonth() conta os meses a partir de zero, por isso o + 1.
function todayIso() {
  const now = new Date();
  const month = twoDigits(now.getMonth() + 1);
  return `${now.getFullYear()}-${month}-${twoDigits(now.getDate())}`;
}

// Se o texto é uma data "aaaa-mm-dd" de hoje ou do passado: não se
// registra treino no futuro.
function isPastOrToday(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date ?? "") && date <= todayIso();
}

// O mês de uma data: "2026-12-13" vira "2026-12".
function monthKey(isoDate) {
  return isoDate.slice(0, 7);
}

// O mês de hoje, como "2026-12".
function currentMonthKey() {
  return monthKey(todayIso());
}

// Anda meses para a frente ou para trás: shiftMonth("2026-12", 1) vira
// "2027-01", e shiftMonth("2026-01", -1) vira "2025-12". A conta conta
// os meses desde o ano zero, soma e separa de novo em ano e mês.
function shiftMonth(key, months) {
  const [year, month] = key.split("-").map(Number);
  const monthsSinceYearZero = year * 12 + (month - 1) + months;
  const newYear = Math.floor(monthsSinceYearZero / 12);
  const newMonth = (monthsSinceYearZero % 12) + 1;
  return `${newYear}-${twoDigits(newMonth)}`;
}

// Um dia do mês como data: dateInMonth("2026-12", 5) vira "2026-12-05".
function dateInMonth(key, day) {
  return `${key}-${twoDigits(day)}`;
}

// Quantos dias o mês tem: "2026-02" tem 28. O dia 0 do mês seguinte é
// o último dia deste mês.
function daysInMonth(key) {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month, 0).getDate();
}

// Quantos dias da semana vêm antes do dia 1, numa semana que começa na
// segunda: 0 quando o mês começa na segunda, 6 quando começa no
// domingo. O getDay() conta a partir do domingo, que é o 0.
function weekdaysBeforeFirstDay(key) {
  const [year, month] = key.split("-").map(Number);
  return (new Date(year, month - 1, 1).getDay() + 6) % 7;
}
