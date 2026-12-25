import { normalize } from "./destination-names.mjs";
import { bindDiscovery } from "./discovery.mjs";

const root = document.querySelector("[data-destinations]");
const form = root.querySelector("form");
const { query, country, order } = form.elements;
const letters = form.querySelector(".destination-letters");
const grid = root.querySelector("[data-grid]");
const status = root.querySelector("[role=status]");
const alphabetical = new Intl.Collator("en", { sensitivity: "base" }).compare;
const cards = Array.from(grid.children, (link) => {
  const name = normalize(link.querySelector("strong").textContent);
  return {
    link,
    name,
    letter: name.charAt(0).toUpperCase(),
    country: link.dataset.country,
    visits: Number(link.dataset.visits),
    recent: Number(link.dataset.recent || 0),
  };
});

const options = (key) => [...new Set(cards.map((card) => card[key]))].sort(alphabetical);
if (country) {
  for (const name of options("country")) country.add(new Option(name, name));
}
for (const letter of ["", ...options("letter")]) {
  const label = document.createElement("label");
  const radio = document.createElement("input");
  radio.type = "radio";
  radio.name = "letter";
  radio.value = letter;
  radio.defaultChecked = !letter;
  label.append(radio, letter || "All");
  letters.append(label);
}

const render = () => {
  const search = normalize(query.value);
  const initial = form.elements.letter.value;
  const sort = order.value;
  const matches = cards.filter((card) =>
    card.name.includes(search)
    && (!initial || card.letter === initial)
    && (!country?.value || card.country === country.value)
  ).sort((a, b) => {
    const difference = sort === "name" ? 0 : b[sort] - a[sort];
    return difference || alphabetical(a.name, b.name);
  });
  grid.replaceChildren(...matches.map(({ link }) => link));
  const count = matches.length;
  const noun = country
    ? (count === 1 ? "place" : "places")
    : (count === 1 ? "country" : "countries");
  status.textContent = count
    ? `${count} ${noun}`
    : `0 ${noun}. Try a different name or clear all filters.`;
};

bindDiscovery(form, render);
