"use strict";
const config = window.PORTFOLIO_CONFIG;
const $ = id => document.getElementById(id);
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const tags = text => {
  const box = element("div", "", "tags");
  String(text || "").split(",").map(x => x.trim()).filter(Boolean).forEach(x => box.append(element("span", x)));
  return box;
};
function safeLink(value, label) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const a = element("a", label);
    a.href = url.href; a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  } catch { return null; }
}
let callbackSequence = 0;
function jsonp(url, parameter) {
  return new Promise((resolve, reject) => {
    const callback = "portfolioCallback" + Date.now() + "_" + ++callbackSequence;
    const script = document.createElement("script");
    const finish = (error, value) => {
      clearTimeout(timer); script.remove(); delete window[callback];
      error ? reject(error) : resolve(value);
    };
    const timer = setTimeout(() => finish(new Error("Request timed out")), 12000);
    window[callback] = value => finish(null, value);
    script.onerror = () => finish(new Error("Unable to load Google data"));
    url.searchParams.set(parameter === "tqx" ? "tqx" : parameter, parameter === "tqx" ? "out:json;responseHandler:" + callback : callback);
    url.searchParams.set("_", Date.now().toString());
    script.src = url.href;
    document.head.append(script);
  });
}
async function loadSheet(id) {
  const url = new URL("https://docs.google.com/spreadsheets/d/" + id + "/gviz/tq");
  url.searchParams.set("gid", "0"); url.searchParams.set("headers", "1"); url.searchParams.set("tq", "select *");
  const result = await jsonp(url, "tqx");
  if (result.status !== "ok" || !result.table) throw new Error("Sheet unavailable");
  const normalize = val => String(val ?? "").trim().toLowerCase();
  return result.table.rows.map(row => Object.fromEntries(result.table.cols.map((col, i) => [normalize(col.label), String(row.c?.[i]?.f ?? row.c?.[i]?.v ?? "").trim()]))).filter(row => Object.values(row).some(Boolean));
}
function renderExperience(rows) {
  if (rows.some(r => !r.role)) throw new Error("Invalid roles");
  const items = rows.map(r => {
    const card = element("article", "", "job");
    card.append(element("div", [r.start,r.end || "Present"].filter(Boolean).join(" – "), "job-date"));
    const body = element("div");
    body.append(element("h3", r.role), element("p", [r.company,r.location].filter(Boolean).join(" · "), "company"));
    if (r.summary) body.append(element("p", r.summary));
    if (r.responsibilities) {
      const list = element("ul");
      r.responsibilities.split(/;|\n/).map(x => x.trim()).filter(Boolean).forEach(x => list.append(element("li", x)));
      body.append(list);
    }
    if (r.technologies) body.append(tags(r.technologies));
    card.append(body); return card;
  });
  $("experience-list").replaceChildren(...items);
}
let selectedCategory = "All";
function renderProjects(rows) {
  if (rows.some(r => !r.title)) throw new Error("Invalid projects");
  const categories = ["All", ...new Set(rows.map(r => r.category).filter(Boolean))];
  if (!categories.includes(selectedCategory)) selectedCategory = "All";
  const cards = rows.map(r => {
    const card = element("article", "", "project");
    card.dataset.category = r.category || "";
    if (r.category) card.append(element("span", r.category, "category"));
    card.append(element("h3", r.title), element("p", r.description));
    if (r.technologies) card.append(tags(r.technologies));
    const link = safeLink(r.url, "View project ↗"); if (link) card.append(link);
    return card;
  });
  $("projects-list").replaceChildren(...cards);
  const filters = $("project-filters");
  function select(category) {
    selectedCategory = category;
    cards.forEach(card => {card.hidden = category !== "All" && card.dataset.category !== category;});
    [...filters.children].forEach(button => button.setAttribute("aria-pressed", String(button.textContent === category)));
  }
  filters.replaceChildren(...categories.map(category => {
    const button = element("button", category); button.type = "button"; button.addEventListener("click", () => select(category)); return button;
  }));
  filters.hidden = categories.length <= 1; select(selectedCategory);
}
function renderCertifications(rows) {
  if (rows.some(r => !r.title)) throw new Error("Invalid courses");
  $("certifications-list").replaceChildren(...rows.map(r => {
    const card = element("article");
    if (r.category) card.append(element("small", r.category));
    card.append(element("h3", r.title), element("p", [r.issuer,r.date].filter(Boolean).join(" · ")));
    const link = safeLink(r["credential url"], "View credential ↗"); if (link) card.append(link);
    return card;
  }));
}
async function refreshData() {
  const renderers = {experience:renderExperience, projects:renderProjects, certifications:renderCertifications};
  await Promise.all(Object.entries(config.sheets).map(async ([key,id]) => {
    try {
      const rows = await loadSheet(id); renderers[key](rows);
      $(key + "-status").textContent = rows.length ? "" : "No entries have been added yet.";
    } catch {
      $(key + "-status").textContent = "Live data is temporarily unavailable. Showing the last available information.";
    }
  }));
}
function initDocuments() {
  if (!config.appsScriptUrl) return;
  jsonp(new URL(config.appsScriptUrl + "?action=documents"), "callback").then(result => {
    for (const key of ["resume","cover"]) {
      const file = result[key]; if (!file) continue;
      const link = safeLink(file.url, "View latest PDF ↗");
      if (link) { $(""+key+"-link").href = link.href; $(""+key+"-link").textContent = link.textContent; $(key+"-note").textContent = file.name; }
    }
  }).catch(() => {});
}
function initContact() {
  if (!config.appsScriptUrl) return;
  try {
    const url = new URL(config.appsScriptUrl);
    if (url.origin !== "https://script.google.com" || !url.pathname.endsWith("/exec")) return;
    const iframe = element("iframe");
    iframe.src = url.href; iframe.title = "Contact Gaurav Kulkarni"; iframe.loading = "lazy";
    $("contact-preview").replaceWith(iframe);
  } catch {}
}
const menu = document.querySelector(".menu");
const nav = $("navigation");
menu.addEventListener("click", () => { const open = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", String(open)); });
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {nav.classList.remove("open"); menu.setAttribute("aria-expanded","false");}));
document.querySelector(".portrait img").addEventListener("error", e => e.currentTarget.remove());
$("year").textContent = new Date().getFullYear();
refreshData();
setInterval(() => {if (!document.hidden) refreshData();}, 120000);
initContact();
initDocuments();
