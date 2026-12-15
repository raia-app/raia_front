// Ajudantes para montar elementos da página. O texto entra sempre por
// textContent, nunca como HTML, para evitar a injeção de código (XSS).

// Cria um elemento com classe e texto opcionais.
function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

// Ícones Lucide usados nas telas, copiados do canvas de alta
// fidelidade. É marcação fixa, escrita aqui, e não dado do usuário:
// por isso pode entrar como HTML.
const ICON_PATHS = {
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  pencil:
    '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  trash:
    '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>' +
    '<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  chevron_left: '<path d="m15 18-6-6 6-6"/>',
  chevron_right: '<path d="m9 18 6-6-6-6"/>',
  alert_triangle:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16' +
    'a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
};

// Cria um ícone Lucide: grade de 24, traço de 2, pontas arredondadas.
function createIcon(name, size) {
  const svgNamespace = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(svgNamespace, "svg");
  icon.setAttribute("width", size);
  icon.setAttribute("height", size);
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("stroke-width", "2");
  icon.setAttribute("stroke-linecap", "round");
  icon.setAttribute("stroke-linejoin", "round");
  icon.setAttribute("aria-hidden", "true");
  icon.style.flex = "none";
  icon.innerHTML = ICON_PATHS[name];
  return icon;
}

// skeleton_card: um card com três linhas de skeleton, no lugar do
// conteúdo enquanto ele carrega. Usado no Início e no Calendário.
function createSkeletonCard(extraClass) {
  const card = createElement("div", `skeleton_card ${extraClass}`);
  for (let index = 0; index < 3; index += 1) {
    card.append(createElement("div", "skeleton_block skeleton_line"));
  }
  return card;
}

// Aviso de erro ao carregar (A17): callout attention com o ícone
// alert_triangle, a frase e o botão "Tentar de novo", que chama a
// função recebida.
function createLoadErrorCallout(retry) {
  const callout = createElement("div", "callout callout_attention");
  callout.setAttribute("role", "alert");
  const content = createElement("div", "callout_content");
  const button = createElement(
    "button",
    "button button_secondary",
    "Tentar de novo",
  );
  button.type = "button";
  button.addEventListener("click", retry);
  content.append(
    createElement("p", "", "Não foi possível carregar seus treinos."),
    button,
  );
  callout.append(createIcon("alert_triangle", 22), content);
  return callout;
}
