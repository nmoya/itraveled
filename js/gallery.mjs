const gallery = document.querySelector(".gallery-months");

if (gallery) {
  const sections = [...gallery.querySelectorAll(".gallery-month")];
  const nav = document.querySelector(".gallery-month-nav");
  const links = nav.querySelectorAll("a");
  const defaultId = `gallery-month-${new Date().getMonth() + 1}`;

  function revealMonth(link) {
    const strip = nav.getBoundingClientRect();
    const month = link.getBoundingClientRect();
    if (month.left < strip.left) {
      nav.scrollBy({ left: Math.floor(month.left - strip.left), behavior: "instant" });
    } else if (month.right > strip.right) {
      nav.scrollBy({ left: Math.ceil(month.right - strip.right), behavior: "instant" });
    }
  }

  function showMonth(requestedId = window.location.hash.slice(1)) {
    const selectedId = sections.some((section) => section.id === requestedId)
      ? requestedId
      : defaultId;

    for (const section of sections) {
      section.hidden = section.id !== selectedId;
    }
    for (const link of links) {
      if (link.hash === `#${selectedId}`) {
        link.setAttribute("aria-current", "location");
        revealMonth(link);
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }

  showMonth();
  for (const link of links) {
    link.addEventListener("click", () => showMonth(link.hash.slice(1)));
  }
  window.addEventListener("hashchange", () => showMonth());
}
