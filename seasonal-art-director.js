// language: JavaScript, file: seasonal-art-director.js, target: browser
// Applies a quiet, date-driven art direction without changing the page content.
(function seasonalArtDirector() {
  const root = document.documentElement;
  const preview = new URLSearchParams(location.search).get("tema");
  const month = new Date().getMonth() + 1;
  const themes = {
    natal: { label: "dezembro · natal", months: [12] },
    verao: { label: "verão", months: [1, 2] },
    outono: { label: "outono", months: [3, 4, 5] },
    inverno: { label: "inverno", months: [6, 7, 8] },
    primavera: { label: "primavera", months: [9, 10, 11] }
  };
  const active = themes[preview] ? preview :
    Object.keys(themes).find(name => themes[name].months.includes(month)) || "primavera";

  root.dataset.season = active;
  root.dataset.seasonYear = String(new Date().getFullYear());
  const label = root.querySelector("[data-season-label]");
  if (label) label.textContent = themes[active].label;
})();
