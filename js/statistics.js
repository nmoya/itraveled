for (const chart of document.querySelectorAll(".calendar-heatmap, .first-visit-chart")) {
  const links = [...chart.querySelectorAll("a")];
  if (links.length < 2) continue;

  document.getElementById(chart.getAttribute("aria-describedby")).querySelector("span").hidden = false;
  let current = links[0];
  for (const link of links.slice(1)) link.tabIndex = -1;

  chart.addEventListener("focusin", ({ target }) => {
    if (!links.includes(target)) return;
    current.tabIndex = -1;
    current = target;
    current.tabIndex = 0;
  });

  chart.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const { key } = event;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(key)) return;
    event.preventDefault();
    const vertical = key === "ArrowUp" || key === "ArrowDown";
    const candidates = vertical && current.dataset.month
      ? links.filter((link) => link.dataset.month === current.dataset.month)
      : links;
    const step = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
    const index = candidates.indexOf(current) + step;
    if (key === "Home") links[0].focus();
    else if (key === "End") links.at(-1).focus();
    else candidates[index]?.focus();
  });
}
