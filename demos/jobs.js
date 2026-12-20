const en = new URLSearchParams(location.search).get("lang") === "en";
const el = (id) => document.getElementById(id);
const query = el("query"),
  city = el("city"),
  country = el("country"),
  contract = el("type"),
  results = el("results"),
  article = document.querySelector("article");
const mobile = matchMedia("(max-width:850px)");
if (en) {
  document.documentElement.lang = "en";
  document.title = "Job Boarding · Demo";
  document.querySelector("h1").textContent = "Find the role that fits you";
  el("note").textContent =
    "Search demo · Sample listings only. Applications are disabled.";
  el("clear").textContent = "Reset";
  query.placeholder = "Role, company, keyword";
  city.placeholder = "City, remote";
  country.options[1].text = "Spain";
  country.options[2].text = "United Kingdom";
  country.options[2].defaultSelected = true;
  country.setAttribute("aria-label", "Country");
  contract.setAttribute("aria-label", "Contract");
}
for (const input of [query, city])
  input.setAttribute("aria-label", input.placeholder);
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
function contracts() {
  contract.replaceChildren(
    new Option(en ? "All contracts" : "Tous les contrats", ""),
  );
  for (const name of new Set(
    offers.filter((r) => r[0] === country.value).map((r) => r[8]),
  ))
    contract.add(new Option(name, name));
}
function part(tag, content) {
  const element = document.createElement(tag);
  element.textContent = content;
  return element;
}
function show(row, button, clicked) {
  const [
    ,
    company,
    title,
    summary,
    description,
    salary,
    location,
    hours,
    type,
  ] = row;
  for (const item of results.children)
    item.setAttribute("aria-pressed", String(item === button));
  const back = part("button", en ? "← All results" : "← Les résultats");
  back.onclick = () => {
    document.body.classList.remove("detail");
    button.focus();
  };
  article.hidden = false;
  article.replaceChildren(
    back,
    part("small", company + " / " + type),
    part("h2", title),
    part("p", location + " · " + hours),
    part("strong", salary),
    part("h3", en ? "Role overview" : "Description du poste"),
    part("p", summary + " " + description),
  );
  if (clicked && mobile.matches) {
    document.body.classList.add("detail");
    article.focus();
    article.scrollIntoView();
  }
}
function search() {
  document.body.classList.remove("detail");
  const rows = offers.filter(
    (r) =>
      r[0] === country.value &&
      (!contract.value || r[8] === contract.value) &&
      normalize(r[6]).includes(normalize(city.value)) &&
      normalize(r.slice(1, 5).join(" ")).includes(normalize(query.value)),
  );
  el("count").textContent =
    rows.length +
    (en ? " results" : " résultat" + (rows.length === 1 ? "" : "s"));
  results.replaceChildren();
  article.hidden = true;
  for (const r of rows) {
    const button = part("button", "");
    button.append(
      part("small", r[1] + " · " + r[8]),
      part("b", r[2]),
      part("span", r[6]),
      part("span", r[5]),
    );
    button.onclick = () => show(r, button, true);
    results.append(button);
  }
  if (rows.length) show(rows[0], results.firstChild, false);
  else
    results.append(
      part(
        "p",
        en
          ? "Try another keyword or reset your filters."
          : "Essayez un autre mot-clé ou réinitialisez les filtres.",
      ),
    );
}
country.oninput = contracts;
const form = document.querySelector("form");
form.oninput = search;
form.onsubmit = (e) => {
  e.preventDefault();
  search();
};
form.onreset = () =>
  setTimeout(() => {
    contracts();
    search();
  }, 0);
contracts();
search();
