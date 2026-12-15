// Ajudantes para montar elementos da página. O texto entra sempre por
// textContent, nunca como HTML, para evitar a injeção de código (XSS).

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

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

// Um ícone Lucide do conjunto que está no index.html: um <svg> com um
// <use> que aponta para o <symbol> do ícone, como "#icon_plus".
function createIcon(name, size) {
  const icon = document.createElementNS(SVG_NAMESPACE, "svg");
  icon.setAttribute("class", "icon");
  icon.setAttribute("width", size);
  icon.setAttribute("height", size);
  icon.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NAMESPACE, "use");
  use.setAttribute("href", `#icon_${name}`);
  icon.append(use);
  return icon;
}

// Um botão que chama onClick, com o conteúdo informado (texto, ícone ou
// os dois). O type "button" impede que ele envie um formulário.
function createButton(className, onClick, ...content) {
  const button = createElement("button", className);
  button.type = "button";
  button.append(...content);
  button.addEventListener("click", onClick);
  return button;
}

// Um link com cara de botão, que leva a outra tela.
function createButtonLink(className, href, ...content) {
  const link = createElement("a", className);
  link.href = href;
  link.append(...content);
  return link;
}

// A etiqueta da origem do treino: registrado à mão.
function createSourceTag() {
  return createElement("span", "tag tag_manual", "Manual");
}

// Um card com três linhas de skeleton, no lugar do conteúdo enquanto
// ele carrega.
function createSkeletonCard(extraClass) {
  const card = createElement("div", `skeleton_card ${extraClass}`);
  for (let index = 0; index < 3; index += 1) {
    card.append(createElement("div", "skeleton_block skeleton_line"));
  }
  return card;
}

// Aviso de erro ao carregar: callout de atenção com o ícone de alerta,
// a frase e o botão "Tentar de novo", que chama a função recebida.
function createLoadErrorCallout(retry) {
  const callout = createElement("div", "callout callout_attention");
  callout.setAttribute("role", "alert");
  const content = createElement("div", "callout_content");
  content.append(
    createElement("p", "", "Não foi possível carregar seus treinos."),
    createButton("button button_secondary", retry, "Tentar de novo"),
  );
  callout.append(createIcon("alert_triangle", 22), content);
  return callout;
}
