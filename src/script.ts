const CSS_STYLES: string[] = ["style-1.css", "style-2.css", "style-3.css"];
let currentStyleIndex: number = 0;

function loadCSS(): void {
  const link: HTMLLinkElement = createCSSLink(currentStyleIndex);
  document.head.appendChild(link);
}

function createCSSLink(styleIndex: number): HTMLLinkElement {
  const fileName: string = CSS_STYLES[styleIndex];
  const link: HTMLLinkElement = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `/${fileName}`;

  return link;
}

function switchCSS(styleIndex: number): void {
  currentStyleIndex = styleIndex;
  removeCurrentCSS();
  loadCSS();
}

function removeCurrentCSS(): void {
  document
    .querySelectorAll('link[rel="stylesheet"]')
    .forEach((link) => link.remove());
}

function createStyleButtons(): void {
  const buttonBox: HTMLElement | null = document.getElementById("switch-css-btn-box");

  if (!buttonBox) {
    return;
  }

  CSS_STYLES.forEach((_, index) => {
    const button = createStyleButton(index);
    buttonBox.appendChild(button);
  });
}

function createStyleButton(styleIndex: number): HTMLButtonElement {
  const button: HTMLButtonElement = document.createElement("button");
  button.textContent = `Styl ${styleIndex + 1}`;
  button.className = "switch-css-btn";
  button.dataset.styleIndex = styleIndex.toString();
  button.addEventListener("click", () => {
    switchCSS(styleIndex);
  });

  return button;
}

document.addEventListener("DOMContentLoaded", () => {
  loadCSS();
  createStyleButtons();
});
