import { bindDiscovery } from "./discovery.mjs";

const order = document.querySelector("#timeline-order");
const timeline = document.querySelector(".timeline");

if (order && timeline) {
  const filters = document.querySelector("#timeline-filters");
  const results = document.querySelector("#timeline-results");
  const yearNav = document.querySelector(".timeline-years");
  const yearSections = new Map([...timeline.querySelectorAll("section")].map((section) => [
    section.id, { section, link: yearNav.querySelector(`[href="#${section.id}"]`) },
  ]));
  const tripCount = (count) => `${count} ${count === 1 ? "trip" : "trips"}`;
  const normalize = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  let week = 0;
  const trips = [...timeline.querySelectorAll("article")]
    .sort((a, b) => a.dataset.timelineOrder - b.dataset.timelineOrder)
    .map((row) => {
      const { weeksFromPrevious, year, month, days, places, countries } = row.dataset;
      week += Number(weeksFromPrevious);
      if (!filters) return { row, week };
      const names = countries ? countries.split("\n") : [];
      return {
        row, week, year, month, countries: names,
        text: normalize([row.querySelector("a").textContent, places, ...names].join(" ")),
        photos: Boolean(row.querySelector(".timeline-photo-count")),
        duration: days === "1" ? "day" : Number(days) <= 7 ? "short" : "long",
      };
    });

  const matches = () => {
    if (!filters) return trips.slice();
    const { query, year, month, country, duration, photos } = filters.elements;
    const term = normalize(query.value);
    return trips.filter((trip) =>
      trip.text.includes(term) &&
      (!year.value || trip.year === year.value) &&
      (!month.value || trip.month === month.value) &&
      (!country.value || trip.countries.includes(country.value)) &&
      (!duration.value || trip.duration === duration.value) &&
      (!photos.checked || trip.photos)
    );
  };

  const render = (ascending) => {
    const visible = matches();
    if (!ascending) visible.reverse();
    const groups = new Map();
    visible.forEach(({ row, week, year }, index) => {
      const gap = index ? Math.abs(week - visible[index - 1].week) : 0;
      const firstInYear = yearNav && !groups.has(year);
      const target = firstInYear ? yearSections.get(`year-${year}`).section : row;
      target.style.setProperty("--weeks-from-previous", gap.toFixed(1));
      if (firstInYear) groups.set(year, []);
      if (yearNav) groups.get(year).push(row);
    });
    if (yearNav) {
      const links = [];
      const sections = [];
      for (const [year, rows] of groups) {
        const { section, link } = yearSections.get(`year-${year}`);
        const heading = section.querySelector("h2");
        heading.querySelector("span").textContent = tripCount(rows.length);
        section.replaceChildren(heading, ...rows);
        sections.push(section);
        links.push(link);
      }
      yearNav.replaceChildren(...links);
      yearNav.hidden = !links.length;
      timeline.replaceChildren(...sections);
    } else {
      timeline.replaceChildren(...visible.map(({ row }) => row));
    }
    if (results) {
      results.textContent = visible.length
        ? tripCount(visible.length)
        : "0 trips. Try a different search or clear the filters.";
    }

    const label = ascending ? "Oldest first" : "Newest first";
    const action = ascending ? "Show newest first" : "Show oldest first";
    order.textContent = `${ascending ? "↑" : "↓"} ${label}`;
    order.title = action;
    order.setAttribute("aria-label", `${label}. ${action}`);
  };

  if (filters) {
    const { year, country } = filters.elements;
    const years = new Set(trips.map((trip) => trip.year));
    const countries = new Set(trips.flatMap((trip) => trip.countries));
    for (const value of [...years].reverse()) year.add(new Option(value));
    for (const name of [...countries].sort((a, b) => a.localeCompare(b))) {
      country.add(new Option(name));
    }

    bindDiscovery(filters, render, order);
    document.querySelector("#timeline-clear").addEventListener("click", () => filters.reset());
  } else {
    let ascending = false;
    order.addEventListener("click", () => {
      ascending = !ascending;
      render(ascending);
    });
    render(ascending);
  }
  order.parentElement.hidden = false;
}
