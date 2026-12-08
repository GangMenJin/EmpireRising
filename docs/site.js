window.lucide?.createIcons();
window.createMouseHover();

if (location.protocol === "file:") document.getElementById("play-link").href = "game.html";

for (const button of document.querySelectorAll("[data-scroll-target]")) {
  const section = document.getElementById(button.dataset.scrollTarget);
  if (!section) continue;

  const showSection = () => {
    section.focus({ preventScroll: true });
    section.scrollIntoView();
  };
  button.addEventListener("click", showSection);

  if (location.hash === `#${section.id}`) {
    const url = new URL(location.href);
    url.hash = "";
    history.replaceState(history.state, "", url);
    showSection();
  }
}
