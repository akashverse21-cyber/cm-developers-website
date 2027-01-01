import {requestLink,todayIST,visitTimes} from "./whatsapp.js";
const $ = (s) => document.querySelector(s),
  app = $("#app");
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const link = (route, label) => `<a class="cta" href="#${route}">${label}</a>`;
const section = (title, body, tag = "Casa Garden") =>
  `<section><small>${tag}</small><h2>${title}</h2>${body}</section>`;
const photo = (file, alt) =>
  `<img loading="lazy" src="/${file}.jpg" alt="${alt}">`;
const info = {
  project: [
    "Casa Garden",
    "Explore the plotted layout at Kanji Village. The drawings show a central avenue, intersecting roads and a park reserve. Confirm boundaries and current terms with CM Developers before deciding.",
    link("plan", "Explore master plan") + " " + link("explorer", "3D explorer"),
  ],
  about: [
    "CM Developers",
    "Based in Tiruvannamalai, Tamil Nadu, CM Developers handles enquiries for residential plots, agricultural land and individual houses.",
    link("contact", "Contact the team"),
  ],
  plan: [
    "The master plan",
    "Follow the roads and select a numbered plot to request its details.",
    link("plan", "Open interactive plan ↗"),
  ],
  amenities: [
    "Proposed landscape",
    "The plan marks land for a park, public purposes and power infrastructure. The entrance, planting, lighting and play equipment in the visualisation are design proposals.",
    link("explorer", "Explore in 3D"),
  ],
  tour: [
    "A journey through Casa Garden",
    "Take a 90-second conceptual tour from the approach road to the park.",
    link("tour", "▷  Play walkthrough"),
  ],
  location: [
    "Kanji Village",
    "Tiruvannamalai, Tamil Nadu. Contact the team for the current approach route and meeting point.",
    link("visit", "Arrange a visit"),
  ],
  gallery: [
    "Concept gallery",
    "Illustrations of residential land and the countryside. These images do not show current site conditions.",
    photo("entrance", "Concept entrance") +
      photo("residential-plots", "Illustrated tree-lined road") +
      photo("agricultural-land", "Illustrated fields"),
  ],
  contact: [
    "Speak with our team",
    '<a href="tel:+919047774005">+91 90477 74005</a><br><a href="mailto:cmdevelopers4005@gmail.com">cmdevelopers4005@gmail.com</a>',
    link("enquiry", "Enquire now") +
      ' <a href="https://wa.me/919047774005">WhatsApp</a>',
  ],
};
function article(k) {
  const [title, body, action] = info[k];
  if (k === "project" || k === "tour" || k === "amenities") {
    return `<section class="split feature"><div><small>${k === "amenities" ? "Proposed amenities" : "CM Developers"}</small><h2>${title}</h2><p>${body}</p>${action}</div><figure>${photo(k === "amenities" ? "residential-plots" : "entrance", "Proposed design")}<figcaption>Concept visualisation</figcaption></figure></section>`;
  }
  if (k === "plan")
    return section(
      title,
      `<div class=split><div><p>${body}</p>${action}<h3>Find a plot</h3><label>Plot number<input id="lookup" type=number min=1 max=129></label><button id="findPlot">View details</button></div><div id="mini"></div></div>`,
    );

  return section(
    title,
    `<p>${body}</p>${action}`,
    k === "amenities" ? "Proposed amenities" : "CM Developers",
  );
}
let layoutPromise;
function layoutData(){
  return layoutPromise ||= fetch("/layout.json").then(r=>{if(!r.ok) throw Error("Layout unavailable");return r.json()});
}
async function plots(){return (await layoutData()).plots.map(({n})=>({n,status:"Unknown"}))}
const input = (k, t = "text", required = false) =>
  `<label>${k.replaceAll("_", " ")}${Array.isArray(t) ? `<select name="${k}">${t.map((v) => `<option>${v}</option>`).join("")}</select>` : `<input name="${k}" type="${t}" ${required ? "required" : ""}>`}</label>`;
const form = (a, fields, title) =>
  `<form data-action="${a}">${fields}<button>${title}</button><output role=status></output></form>`;
function enquiry(n, visit) {
  const dateFields = visit ? `<label>Preferred date (IST)<input name="preferred_date" type="date" min="${todayIST()}" required></label><label>Preferred time (IST)<select name="preferred_time" required><option value="">Select a time</option>${visitTimes.map(t=>`<option value="${t}">${t}</option>`).join("")}</select></label>` : "";
  return section(
    visit ? "Request a site visit" : "Project enquiry",
    form("enquiry", (visit ? '<input type="hidden" name="intent" value="visit">' : '')+
      input("first_name","text",true)+input("last_name","text",true)+
      '<label>Mobile<input name="mobile" type="tel" inputmode="numeric" pattern="[6-9][0-9]{9}" maxlength="10" required></label>'+
      input("email","email")+
      `<label>Plot number (optional)<input name="plot" type="number" min="1" max="129" value="${n||""}"></label>`+
      dateFields+input("budget")+
      '<label>Remarks<textarea name="remarks"></textarea></label><label><input type="checkbox" required name="consent" value="yes">I agree to share these details with CM Developers via WhatsApp.</label><p class="public-note">Your details are not stored by this website. Review the message in WhatsApp and send it yourself. Site visits are subject to confirmation. <a href="#privacy">Privacy information</a></p>',
      "Prepare WhatsApp message"
    )
  );
}
const colors = {
  Available: "#81b58d",
  Reserved: "#efb752",
  Booked: "#89bde5",
  Sold: "#eb9188",
  Blocked: "#a7a49d",
  Unknown: "#f8f5ee",
};
function details(p) {
  return `<aside><h3>Plot ${p.n}</h3>Kanji Village · ${p.status === "Unknown" ? "Availability unconfirmed" : p.status}
<p>${[
    ["area", " sq ft"],
    ["dimensions", ""],
    ["road", " m"],
    ["facing", ""],
    ["rate", " INR / sq ft"],
    ["total", " INR before taxes and charges"],
  ]
    .map(([k, u]) => k + " — " + (p[k] != null ? esc(p[k]) + u : "On request"))
    .join("<br>")}</p>
<div class=row>${link("enquiry/" + p.n, "Enquire now")}${link("visit/" + p.n, "Schedule site visit")}${link("explorer/" + p.n, "3D view")}<a href="https://wa.me/919047774005?text=Casa%20Garden%20plot%20${p.n}">WhatsApp</a><button onclick="print()">Print / Save PDF</button></div></aside>`;
}
let disposePlan,
  revision = 0;
async function plan(n) {
  const ticket = revision;
  app.innerHTML = '<section role="status">Loading master plan…</section>';
  try {
    const [rows] = await Promise.all([
      plots(),
      window.mountOption3 ? null : import("/option3.js"),
    ]);
    if (ticket !== revision) return;
    document.body.classList.add("planning");
    app.innerHTML = '<div id="option3"></div>';
    disposePlan = window.mountOption3($("#option3"), {
      rows,
      initial: n,
      logo: document.querySelector(".brand img").src,
      publicOnly: true,
    });
  } catch {
    if (ticket === revision)
      app.innerHTML = section("Plan unavailable", link("home", "Back home"));
  }
}
app.onsubmit = (e) => {
  const f=e.target;
  if(f.dataset.action!=="enquiry")return;
  e.preventDefault();
  const status=f.querySelector("output");
  status.replaceChildren();
  try{
    const url=requestLink(Object.fromEntries(new FormData(f)));
    const msg=document.createElement("p");
    msg.textContent="Your message is ready. Open WhatsApp, review the details and send it to CM Developers. No request has been sent yet.";
    const a=document.createElement("a");
    a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.className="cta";a.textContent="Open WhatsApp";
    status.append(msg,a);
  }catch(err){status.textContent=err.message}
};
app.addEventListener("input",e=>{const form=e.target.closest?.('form[data-action="enquiry"]'); if(form)form.querySelector("output").replaceChildren()});
$("#menu").onclick = () => $("nav").classList.toggle("open");
async function route() {
  revision++;
  disposePlan?.();
  disposePlan = null;
  document.body.classList.remove("planning");

  $("nav").classList.remove("open");
  scrollTo(0, 0);
  const [k, id] = location.hash.slice(1).split("/"),
    n = Number.isInteger(+id) && +id > 0 && +id <= 129 ? +id : 0;
  if (k === "privacy") {
    app.innerHTML=section("Privacy information",'<p>This website does not save enquiry or appointment details. Information you enter is used locally to prepare a WhatsApp message. Opening WhatsApp shares the message with WhatsApp; sending it shares it with CM Developers so the team can contact you and arrange a visit.</p><p>Visits and plot availability are confirmed directly by the team. Contact us if you have questions about your information.</p>'+link("contact","Contact CM Developers"));
    return;
  }
  if (k === "admin") {location.replace("#home"); return;}
  if (["plan", "plot"].includes(k)) return plan(n);
  if (["tour", "explorer"].includes(k)) {
    if (!document.createElement("canvas").getContext("webgl2")) return plan(n);
    app.innerHTML = section(
      k === "tour" ? "Virtual walkthrough" : "Township explorer",
      `<p>Select a plot from above or use W / S on the avenue. Concept visualisation · Access widths, finishes and amenities subject to verification.</p><div class=row>${["pause", "resume", "skip", "replay"].map((a) => `<button data-tour="${a}">${a}</button>`).join("")}<button id=full>Fullscreen</button>${link("plan", "2D plan")}<output></output></div><iframe title="Casa Garden 3D" src="/view.html?${k}${n ? "&plot=" + n : ""}"></iframe><div id="parcel"></div>`,
    );
    $("#full").onclick = () => $("section").requestFullscreen();
    document
      .querySelectorAll("[data-tour]")
      .forEach(
        (b) =>
          (b.onclick = () =>
            $("iframe").contentWindow.postMessage(
              b.dataset.tour,
              location.origin,
            )),
      );
    onmessage = async (e) => {
      if (e.source === $("iframe")?.contentWindow && e.data.parcel) {
        const row = (await plots()).find((p) => p.n === e.data.parcel);
        if (row && $("#parcel")) $("#parcel").innerHTML = details(row);
      }
      if (e.source === $("iframe")?.contentWindow && e.data.caption)
        $("output").textContent = e.data.seconds + "s · " + e.data.caption;
    };
    return;
  }
  if (["visit", "enquiry"].includes(k)) {
    app.innerHTML = enquiry(n, k === "visit");
    return;
  }
  if (Object.hasOwn(info, k)) {
    app.innerHTML = article(k);
    return;
  }
  app.innerHTML =
    `<div class=hero><small>Casa Garden</small><h1>A Place to Grow.<br><em>A Home to Belong.</em></h1><div class=row>${link("project", "Explore Project　↗")}${link("plan", "View Master Plan")}</div><div class=bottom><a href="#project">↓　Explore Kanji Village</a> <span>Concept illustration</span></div></div>` +
    ["project", "plan", "amenities", "tour", "location", "gallery"]
      .map(article)
      .join("") +
    enquiry(0, true) +
    article("contact");
  $("#findPlot").onclick = () => {
    const v = $("#lookup");
    v.required = true;
    if (v.reportValidity()) location.hash = "plot/" + v.value;
  };
  const d = await layoutData();
  if ($("#mini"))
    $("#mini").innerHTML =
      `<svg viewBox="-60 -175 150 200"><polygon fill="#a7a49d" points="${d.boundary.join(" ")}"/><polygon fill="#83a680" points="${d.park.join(" ")}"/>${d.plots.map((l) => `<a href="#plot/${l.n}" aria-label="Plot ${l.n}"><polygon fill="#f8f5ee" stroke="#173f35" stroke-width=".25" points="${l.p.join(" ")}"/></a>`).join("")}</svg>`;
}
onhashchange = route;
route();
