import { createRoot } from "react-dom/client";
import css from "./styles.css";
import {requestLink,todayIST} from "../../casa-garden-public/whatsapp.js";
import landscape from "./landscape.png";
window.mountOption3 = (host, props) => {
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = css
    .replace("/assets/landscape.png", landscape)
    .replace(":root", ":host")
    .replace("'Cormorant Garamond'", "Casa");
  const container = document.createElement("div");
  shadow.append(style, container);
  const root = createRoot(container);
  root.render(<App {...props} />);
  return () => root.unmount();
};
import React, { useMemo, useRef, useState } from "react";
import {
  Search,
  ChevronDown,
  ChevronUp,
  Plus,
  Minus,
  Maximize,
  Minimize,
  X,
  CalendarDays,
  Clock,
  ArrowUpRight,
  ArrowRight,
  SlidersHorizontal,
  Menu,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import map from "./map.json";

const statuses = [
  ["Available", "#a1b67d"],
  ["Reserved", "#ddb063"],
  ["Booked", "#91b8d1"],
  ["Sold", "#d7a098"],
  ["Blocked", "#a9a99c"],
  ["Unknown", "#f6f3e9"],
];
const today = todayIST;
const listTimes = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];
const initialFilters = {
  plot: "",
  status: "Any",
  area: "Any",
  facing: "Any",
  minPrice: "",
  maxPrice: "",
  road: "",
  corner: "Any",
};
export function App({ rows, initial, logo, publicOnly }) {
  const inventory = useMemo(() => new Map(rows.map((r) => [r.n, r])), [rows]);
  const [message, setMessage] = useState("");

  const [filter, setFilter] = useState(initialFilters),
    [applied, setApplied] = useState(initialFilters);
  const [selected, setSelected] = useState(initial || 1),
    [panel, setPanel] = useState(true),
    [advanced, setAdvanced] = useState(false),
    [zoom, setZoom] = useState(1),
    [pan, setPan] = useState({ x: 0, y: 0 }),
    [full, setFull] = useState(false),
    [mobileNav, setMobileNav] = useState(false);
  const [booking, setBooking] = useState(false),
    [scheduleOpen, setScheduleOpen] = useState(true),
    [date, setDate] = useState(""),
    [time, setTime] = useState(""),
    [error, setError] = useState(""),
    [sent, setSent] = useState(false),
    [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    first: "",
    last: "",
    mobile: "",
    email: "",
    budget: "",
    remarks: "",
    consent: false,
  });
  const drag = useRef(null),
    mapRef = useRef(null);

  const current = inventory.get(selected);
  const availability = (p) =>
    p.status === "Unknown" ? "Availability unconfirmed" : p.status;
  const matches = (id, f) => {
    const p = inventory.get(id);
    return (
      (!f.plot.trim() || id === Number(f.plot)) &&
      (f.status === "Any" || p.status === f.status) &&
      (f.area === "Any" ||
        (p.area != null &&
          (f.area.startsWith("Below")
            ? p.area < 1000
            : f.area.startsWith("Above")
              ? p.area > 1500
              : p.area >= 1000 && p.area <= 1500))) &&
      (f.facing === "Any" ||
        p.facing?.toLowerCase() === f.facing.toLowerCase()) &&
      (!f.minPrice || (p.total != null && +p.total >= +f.minPrice)) &&
      (!f.maxPrice || (p.total != null && +p.total <= +f.maxPrice)) &&
      (!f.road || (p.road != null && +p.road === +f.road)) &&
      (f.corner === "Any" || p.corner === (f.corner === "Yes"))
    );
  };
  const hits = map.plots.filter((p) => matches(p.id, applied));
  const ids = new Set(hits.map((p) => p.id));
  const selectPlot = (id) => {
    setSelected(id);
    setFull(false);
    history.replaceState(null, "", "#plot/" + id);
    if (innerWidth < 800)
      requestAnimationFrame(() =>
        mapRef.current
          ?.getRootNode()
          .querySelector(".drawer")
          ?.scrollIntoView(),
      );
    setPanel(true);
    setError("");
    setSent(false);
    setMessage("");
  };
  const change = (key, v) => setFilter((f) => ({ ...f, [key]: v }));
  const apply = () => {
    setApplied({ ...filter });
    const match = map.plots.find((p) => matches(p.id, filter));
    if (match) selectPlot(match.id);
    else setPanel(false);
  };
  const reset = () => {
    setFilter(initialFilters);
    setApplied(initialFilters);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };
  const updateZoom = (n) => setZoom((z) => Math.min(3, Math.max(0.75, z + n)));
  const book = () => {
    setSent(false);
    setMessage("");
    setError("");
    setBooking(true);
    setPanel(true);
  };
  const continueBooking = () => {
    if (!date || !time) {
      setError("Choose a preferred date and time to continue.");
      return;
    }
    book();
  };
  const nav = (n) => {
    setMobileNav(false);
    if (n === "Master Plan") setPanel(true);
    else location.hash = n.toLowerCase();
  };
  const submit = (e) => {
    e.preventDefault();
    setError("");
    try {
      const hour = String((Number(time.split(":")[0]) % 12) + (time.endsWith("PM") ? 12 : 0)).padStart(2,"0");
      const url = requestLink({
        intent:"visit", preferred_date:date, preferred_time:hour+":"+time.slice(-5,-3),
        first_name:form.first,last_name:form.last,mobile:form.mobile,email:form.email,
        plot:selected,budget:form.budget,remarks:form.remarks,consent:form.consent?"yes":"no",
      });
      setMessage(url);
      setSent(true);
    } catch(err){setError(err.message);}
  };
  const field = (n, v) => setForm((f) => ({ ...f, [n]: v }));
  return (
    <div className={"app " + (full ? "fullscreen" : "")}>
      <header className="header">
        <a
          href="#home"
          aria-label="Chendur Murugan Developers home"
          onClick={() => nav("Home")}
        >
          <img src={logo} alt="Chendur Murugan Developers" />
        </a>
        <nav className={mobileNav ? "open" : ""} aria-label="Main navigation">
          {[
            "Home",
            "Project",
            "Master Plan",
            "Gallery",
            "Location",
            "Contact",
          ].map((n) => (
            <a
              key={n}
              href={"#" + n.toLowerCase().replace(" ", "-")}
              onClick={(e) => {
                e.preventDefault();
                nav(n);
              }}
            >
              {n}
            </a>
          ))}
        </nav>
        <button className="primary header-book" onClick={book}>
          Book a Site Visit <ArrowUpRight size={15} />
        </button>
        <button
          className="icon mobile-menu"
          onClick={() => setMobileNav((v) => !v)}
          aria-label="Toggle navigation"
        >
          <Menu size={24} />
        </button>
      </header>
      <main className="estate" id="master-plan">
        <div className="main-content">
          <section className="intro">
            <div className="eyebrow">CASA GARDEN</div>
            <h1>Explore the master plan</h1>
            <p>Kanji Village · Tiruvannamalai</p>
            <div className="filters">
              <label className="search-field">
                <Search size={17} />
                <input
                  aria-label="Search plot number"
                  inputMode="numeric"
                  placeholder="Search plot no."
                  value={filter.plot}
                  onChange={(e) =>
                    change("plot", e.target.value.replace(/\D/g, ""))
                  }
                  onKeyDown={(e) => e.key === "Enter" && apply()}
                />
              </label>
              <select
                aria-label="Plot status"
                value={filter.status}
                onChange={(e) => change("status", e.target.value)}
              >
                {["Any", ...statuses.map((x) => x[0])].map((s) => (
                  <option key={s} value={s}>
                    Status: {s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Area"
                value={filter.area}
                onChange={(e) => change("area", e.target.value)}
              >
                {[
                  "Any",
                  "Below 1000 sq ft",
                  "1000–1500 sq ft",
                  "Above 1500 sq ft",
                ].map((x) => (
                  <option key={x} value={x}>
                    Area: {x}
                  </option>
                ))}
              </select>
              <select
                aria-label="Facing"
                value={filter.facing}
                onChange={(e) => change("facing", e.target.value)}
              >
                {["Any", "North", "South", "East", "West"].map((x) => (
                  <option key={x} value={x}>
                    Facing: {x}
                  </option>
                ))}
              </select>
              <button className="primary apply" onClick={apply}>
                Apply
              </button>
              <button
                className="icon advanced"
                aria-label="Advanced filters"
                title="Advanced filters"
                onClick={() => setAdvanced((v) => !v)}
              >
                <SlidersHorizontal size={17} />
              </button>
            </div>
            {advanced && (
              <div className="advanced-panel">
                <label>
                  Min price (₹)
                  <input
                    type="number"
                    min="0"
                    value={filter.minPrice}
                    onChange={(e) => change("minPrice", e.target.value)}
                  />
                </label>
                <label>
                  Max price (₹)
                  <input
                    type="number"
                    min="0"
                    value={filter.maxPrice}
                    onChange={(e) => change("maxPrice", e.target.value)}
                  />
                </label>
                <label>
                  Road width (m)
                  <input
                    type="number"
                    min="0"
                    value={filter.road}
                    onChange={(e) => change("road", e.target.value)}
                  />
                </label>
                <label>
                  Corner plot
                  <select
                    value={filter.corner}
                    onChange={(e) => change("corner", e.target.value)}
                  >
                    <option>Any</option>
                    <option>Yes</option>
                    <option>No</option>
                  </select>
                </label>
                <button className="subtle" onClick={reset}>
                  Reset filters
                </button>
              </div>
            )}
            <div className="legend" aria-label="Plot status legend">
              {statuses.map(([s, c]) => (
                <span key={s}>
                  <i style={{ background: c }} />
                  {s}
                </span>
              ))}
            </div>
            {hits.length !== 129 && (
              <div className="filter-result" role="status">
                {hits.length} matching plots
                {!hits.length
                  ? " · Unknown details are excluded from range searches."
                  : ""}{" "}
                <button className="link" onClick={reset}>
                  Clear filters
                </button>
              </div>
            )}
          </section>
          <section
            className="map-area"
            aria-label="Interactive plot layout"
            ref={mapRef}
          >
            <div className="north">
              <strong>N</strong>
              <ArrowUpRight
                size={32}
                style={{ transform: "rotate(-45deg)" }}
                aria-label="North"
              />
            </div>
            <div className="map-tools">
              <button aria-label="Zoom in" onClick={() => updateZoom(0.25)}>
                <Plus size={21} />
              </button>
              <button aria-label="Zoom out" onClick={() => updateZoom(-0.25)}>
                <Minus size={21} />
              </button>
              <button
                aria-label={full ? "Exit fullscreen" : "Fullscreen map"}
                onClick={() => setFull((v) => !v)}
              >
                {full ? <Minimize size={19} /> : <Maximize size={19} />}
              </button>
              <button
                aria-label="Reset zoom"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
              >
                <RotateCcw size={16} />
              </button>
            </div>
            <svg
              className="plot-map"
              viewBox={`${-68 + 77.5 * (1 - 1 / zoom) - pan.x} ${-185 + 115 * (1 - 1 / zoom) - pan.y} ${155 / zoom} ${232 / zoom}`}
              onPointerDown={(e) => {
                if (e.target.closest("a")) return;
                drag.current = { x: e.clientX, y: e.clientY, p: pan };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!drag.current) return;
                const scale =
                  232 / zoom / e.currentTarget.getBoundingClientRect().height;
                setPan({
                  x: drag.current.p.x + (e.clientX - drag.current.x) * scale,
                  y: drag.current.p.y + (e.clientY - drag.current.y) * scale,
                });
              }}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            >
              {map.shapes.map((p, i) => (
                <polygon
                  key={i}
                  points={p.points}
                  fill={p.fill}
                  stroke="#697066"
                  strokeWidth=".17"
                />
              ))}
              {map.labels.map((t, i) => (
                <text key={i} x={t.x} y={t.y} className="zone-label">
                  {t.label}
                </text>
              ))}
              {map.plots.map((p) => (
                <a
                  key={p.id}
                  href={"#plot-" + p.id}
                  aria-label={
                    "Plot " + p.id + ", " + availability(inventory.get(p.id))
                  }
                  aria-current={selected === p.id ? "true" : undefined}
                  tabIndex={ids.has(p.id) ? 0 : -1}
                  className={
                    "plot " +
                    (selected === p.id ? "selected " : "") +
                    (!ids.has(p.id) ? "filtered" : "")
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    if (ids.has(p.id)) selectPlot(p.id);
                  }}
                >
                  <polygon
                    points={p.points}
                    fill={
                      statuses.find(
                        ([name]) => name === inventory.get(p.id).status,
                      )[1]
                    }
                  />
                  <text textAnchor="middle" x={p.x} y={p.y}>
                    {p.id}
                  </text>
                </a>
              ))}
            </svg>
          </section>
          <div className="map-caption">
            Reference layout · Verify measurements against original drawing.
            External road widths under review.
          </div>
        </div>
        {panel && (
          <aside className="drawer" aria-label="Plot details">
            <div className="drawer-top">
              <h2>{selected ? "Plot " + selected : "Select a plot"}</h2>
              <button
                className="close"
                aria-label="Close plot details"
                onClick={() => {
                  setPanel(false);
                  setBooking(false);
                }}
              >
                <X size={22} />
              </button>
            </div>
            <div className="plot-meta">
              <span className="availability">{availability(current)}</span>
              <button
                className="link view3d"
                onClick={() => (location.hash = "explorer/" + selected)}
              >
                View in 3D <ArrowUpRight size={15} />
              </button>
            </div>
            <dl className="specs">
              {[
                "Area",
                "Dimensions",
                "Road",
                "Facing",
                "Rate",
                "Total price",
              ].map((n, i) => {
                const v =
                  current[
                    ["area", "dimensions", "road", "facing", "rate", "total"][i]
                  ];
                return (
                  <div key={n}>
                    <dt>{n}</dt>
                    <dd>
                      {v == null
                        ? "On request"
                        : v +
                          [
                            " sq ft",
                            "",
                            " m",
                            "",
                            " ₹/sq ft",
                            " ₹ before charges",
                          ][i]}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <div className="schedule">
              <button
                className="schedule-head"
                onClick={() => setScheduleOpen((v) => !v)}
                aria-expanded={scheduleOpen}
              >
                <CalendarDays size={23} />
                <span>Request a site visit</span>
                {scheduleOpen ? (
                  <ChevronUp size={17} />
                ) : (
                  <ChevronDown size={17} />
                )}
              </button>
              {scheduleOpen && (
                <div className="schedule-body">
                  <p>Choose your preferred date and time for a site visit.</p>
                  <div className="date-grid">
                    <label>
                      Preferred date
                      <input
                        aria-label="Preferred date"
                        type="date"
                        min={today()}
                        value={date}
                        onChange={(e) => {
                          setDate(e.target.value);
                          setError("");
                        }}
                      />
                    </label>
                    <label>
                      Preferred time
                      <select
                        aria-label="Preferred time"
                        value={time}
                        onChange={(e) => {
                          setTime(e.target.value);
                          setError("");
                        }}
                      >
                        <option value="">Select a time</option>
                        {listTimes.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {error && !booking && (
                    <p role="alert" className="error">
                      {error}
                    </p>
                  )}
                  <button
                    className="primary continue"
                    onClick={continueBooking}
                  >
                    Continue to request <ArrowRight size={19} />
                  </button>
                </div>
              )}
            </div>
            <div className="extra">
              <a href={"#enquiry/" + selected}>Enquire now</a>
              <a
                href={
                  "https://wa.me/919047774005?text=Casa%20Garden%20plot%20" +
                  selected
                }
              >
                WhatsApp
              </a>
              <button className="link" onClick={() => print()}>
                Print / PDF
              </button>
            </div>
          </aside>
        )}
        {!panel && (
          <button className="primary reopen" onClick={() => setPanel(true)}>
            View plot details <ArrowRight size={16} />
          </button>
        )}
      </main>
      {booking && (
        <div className="modal-overlay" onClick={() => setBooking(false)}>
          <section
            className="booking-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Site visit request"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close modal-close"
              onClick={() => setBooking(false)}
              aria-label="Close booking"
            >
              <X size={23} />
            </button>
            {sent ? (
              <div className="success">
                <CheckCircle2 size={48} />
                <h2>
                  Message ready
                </h2>
                <p>
                  Open WhatsApp, review the message and send it to CM Developers. No request has been sent or stored.
                </p>
                <a className="primary" href={message} target="_blank" rel="noopener noreferrer">Open WhatsApp <ArrowRight size={18}/></a>
                <button className="link" onClick={() => setBooking(false)}>
                  Back to master plan
                </button>
              </div>
            ) : (
              <>
                <div className="eyebrow">CASA GARDEN</div>
                <h2>Request a site visit</h2>
                <p className="booking-sub">
                  Plot {selected} · Kanji Village · {availability(current)}
                </p>
                <form onSubmit={submit}>
                  <div className="booking-fields">
                    <label>
                      First name *
                      <input
                        required
                        value={form.first}
                        onChange={(e) => field("first", e.target.value)}
                      />
                    </label>
                    <label>
                      Last name *
                      <input
                        required
                        value={form.last}
                        onChange={(e) => field("last", e.target.value)}
                      />
                    </label>
                    <label>
                      Mobile *
                      <input
                        required
                        inputMode="numeric"
                        maxLength={10}
                        value={form.mobile}
                        onChange={(e) =>
                          field("mobile", e.target.value.replace(/\D/g, ""))
                        }
                      />
                    </label>
                    <label>
                      Email (optional)
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => field("email", e.target.value)}
                      />
                    </label>
                    <label>
                      Preferred date *
                      <input
                        type="date"
                        required
                        min={today()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </label>
                    <label>
                      Preferred time *
                      <select
                        required
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                      >
                        <option value="">Select a time</option>
                        {listTimes.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <details className="preferences">
                    <summary>Additional preferences (optional)</summary>
                    <label>
                      Budget (₹)
                      <input
                        type="number"
                        min="0"
                        value={form.budget}
                        onChange={(e) => field("budget", e.target.value)}
                      />
                    </label>
                    <label>
                      Remarks
                      <textarea
                        rows="2"
                        value={form.remarks}
                        onChange={(e) => field("remarks", e.target.value)}
                      />
                    </label>
                  </details>
                  <label className="consent">
                    <input
                      type="checkbox"
                      required
                      checked={form.consent}
                      onChange={(e) => field("consent", e.target.checked)}
                    />{" "}
                    I agree to share these details with CM Developers via WhatsApp.
                  </label>
                  {error && (
                    <p className="error" role="alert">
                      {error}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="primary continue"
                  >
                    Prepare WhatsApp message{" "}
                    <ArrowRight size={18} />
                  </button>
                  <p className="form-note">
                    This website does not store your details. You send the message in WhatsApp; requested times are subject to confirmation.
                  </p>
                </form>
              </>
            )}
          </section>
        </div>
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
          <button aria-label="Dismiss notice" onClick={() => setNotice("")}>
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
