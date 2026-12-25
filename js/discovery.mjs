export const bindDiscovery = (form, render, timelineOrder) => {
  const fields = [...form.elements].filter((field) => field.name);
  const names = new Set(fields.map((field) => field.name));
  let oldest = false;
  let editing = false;

  const update = (replace = false) => {
    render(oldest);
    const url = new URL(location.href);
    const params = url.searchParams;
    const values = new FormData(form);
    for (const name of names) {
      const value = values.get(name)?.trim();
      if (!value || (name === "order" && value === "name")) params.delete(name);
      else params.set(name, name === "photos" ? "1" : value);
    }
    if (timelineOrder) {
      if (oldest) params.set("order", "oldest");
      else params.delete("order");
      if (url.hash.startsWith("#year-") && !document.getElementById(url.hash.slice(1))) {
        url.hash = "";
      }
    }
    if (url.href !== location.href) {
      history[replace ? "replaceState" : "pushState"](null, "", url);
    }
  };

  const applyFilters = (params) => {
    editing = false;
    const letter = params.get("letter");
    const hasLetter = fields.some((field) => field.name === "letter" && field.value === letter);
    for (const field of fields) {
      let value = params.get(field.name) || "";
      if (field.name === "month") value = value.replace(/^0([1-9])$/, "$1");
      if (field.type === "checkbox") field.checked = value === "1";
      else if (field.type === "radio") field.checked = hasLetter ? field.value === letter : field.defaultChecked;
      else {
        field.value = value.trim();
        if (field.selectedIndex === -1) field.selectedIndex = 0;
      }
    }
  };

  const restore = () => {
    const params = new URLSearchParams(location.search);
    oldest = params.get("order") === "oldest";
    applyFilters(params);
    update(true);
  };

  form.addEventListener("input", (event) => {
    const typing = event.target === form.elements.query;
    update(typing && editing);
    editing = typing;
  });
  form.elements.query.addEventListener("blur", () => { editing = false; });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    editing = false;
  });
  form.addEventListener("reset", (event) => {
    event.preventDefault();
    applyFilters(new URLSearchParams());
    update();
    form.elements.query.focus();
  });
  timelineOrder?.addEventListener("click", () => {
    editing = false;
    oldest = !oldest;
    update();
  });
  window.addEventListener("popstate", restore);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });
  restore();
  form.hidden = false;
};
