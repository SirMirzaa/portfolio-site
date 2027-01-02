// ========== Theme Toggle ==========
// Initialize theme from localStorage or system preference
(function initTheme() {
  const stored = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = stored || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
})();

// Theme toggle button handler
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const root = document.documentElement;
      const current = root.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      const apply = () => {
        root.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
      };
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !reduce) document.startViewTransition(apply);
      else apply();
    });
  }
});

// ========== Data Loading & Rendering ==========
// Loads data from /data/*.json and renders it into index.html.
// Note: fetch() does not work when opening the file directly (file://).
// Use a local server, e.g. the VS Code "Live Server" extension.

async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

const CHEVRON_LEFT = "M14.5 5.5 8 12l6.5 6.5";
const CHEVRON_RIGHT = "M9.5 5.5 16 12l-6.5 6.5";
function chevronSvg(d) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

function tagList(items, interactive = false) {
  const wrap = el("div", "tags");
  items.forEach((t) => {
    if (!interactive) { wrap.append(el("span", "tag", t)); return; }
    const chip = el("span", "tag tag-btn", t);
    wrap.append(chip);
  });
  return wrap;
}

const SKILL_ICON_DIR = "assets/images/skill-icons/";
const skillIcon = (name) => `<img src="${SKILL_ICON_DIR}${name}" alt="" aria-hidden="true" loading="lazy">`;
const SKILL_ICONS = {
  python: skillIcon("python.svg"),
  cpp: skillIcon("cpp.svg"),
  matlab: skillIcon("matlab.svg"),
  api: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="#5b6cf0"/><path d="M9.7 7.2c-1.4 0-1.9.8-1.9 2.1v1.2c0 .8-.4 1.2-1.3 1.2v.6c.9 0 1.3.4 1.3 1.2v1.2c0 1.3.5 2.1 1.9 2.1M14.3 7.2c1.4 0 1.9.8 1.9 2.1v1.2c0 .8.4 1.2 1.3 1.2v.6c-.9 0-1.3.4-1.3 1.2v1.2c0 1.3-.5 2.1-1.9 2.1" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="1.2" fill="#fff"/></svg>',
  html: skillIcon("html5.svg"),
  css: skillIcon("css3.svg"),
  kicad: skillIcon("kicad.svg"),
  etching: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="#1d6b48"/><path d="M7 8h10M7 12h6M7 16h8M15 11h3M15 15h3" fill="none" stroke="#b8f5d4" stroke-width="1.5" stroke-linecap="round"/><path d="M18.5 3.8c1.1 1.6 1.8 2.7 1.8 3.6a1.8 1.8 0 0 1-3.6 0c0-.9.7-2 1.8-3.6z" fill="#ffd166"/><path d="M4 20l2.2-1.2" stroke="#b8f5d4" stroke-width="1.4" stroke-linecap="round"/></svg>',
  wiring: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="#8a5a1c"/><path d="M6 8.5h4l3 4 5-4M6 16h4l3-4" fill="none" stroke="#ffd98a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6" cy="8.5" r="1.5" fill="#ffd98a"/><circle cx="6" cy="16" r="1.5" fill="#ffd98a"/><circle cx="18" cy="8.5" r="1.5" fill="#ffd98a"/></svg>',
  embedded: `<span class="skill-pop-pair">${skillIcon("arduino.svg")}${skillIcon("espressif.svg")}</span>`,
  inventor: skillIcon("inventor.svg"),
  mission: skillIcon("mission-planner.png"),
  proteus: skillIcon("proteus.svg"),
  indonesian: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="#8a2a2a"/><circle cx="12" cy="12" r="7" fill="#fff"/><path d="M5 12a7 7 0 0 1 14 0z" fill="#d62828"/></svg>',
  english: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="#2a4d8f"/><text x="12" y="15.8" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="8.6" font-weight="800" fill="#fff">EN</text></svg>',
  generic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="#4b5563"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
};

const SKILL_INFO = {
  "Python": {
    icon: "python", color: "#3776ab",
    desc: "General-purpose scripting for automation, data processing, and web backends.",
    uses: [
      { name: "Balancing Birotor", use: "Supported data processing and controller analysis around the ground-station workflow." },
      { name: "Climate Impact Calculator", use: "Built the Flask routes and data-driven impact calculations." },
      { name: "Python & AI Projects", use: "Created Discord automation, Weather API integration, and image classification tools." },
    ],
  },
  "C++ (Arduino IDE, VSCode)": {
    icon: "cpp", color: "#00599c",
    desc: "Embedded C++ for firmware, control loops, and hardware-facing tools in Arduino IDE and VS Code.",
    uses: [
      { name: "Balancing Birotor", use: "Wrote the ESP32 firmware with a 500 Hz PID loop and MPU6050 filter." },
      { name: "3-Axis Gimbal Stabilizer", use: "Wrote Arduino Nano firmware for MPU6050 DMP quaternion control and servos." },
      { name: "Smart Hydration Bottle", use: "Wrote ESP32-C3 firmware for LittleFS hosting, JSON endpoints, and LED feedback." },
    ],
  },
  "MATLAB/Simulink": {
    icon: "matlab", color: "#e16737",
    desc: "Model-based design and simulation for control systems and signal analysis.",
    uses: [
      { name: "Boost Converter with Digital PID + Anti-Windup", use: "Simulated the 24 V to 48 V converter and tuned the digital PID controller." },
      { name: "Balancing Birotor", use: "Identified the closed-loop plant with the System Identification Toolbox." },
    ],
  },
  "API Integration": {
    icon: "api", color: "#5b6cf0",
    desc: "Connecting hardware, services, and dashboards through HTTP and JSON interfaces.",
    uses: [
      { name: "Smart Hydration Bottle", use: "Exposed ESP32-C3 JSON endpoints and polled them from the companion dashboard." },
      { name: "VIBROCAP", use: "Connected the ESP32 monitoring node to an offline WiFi AP dashboard with CSV download." },
      { name: "Python & AI Projects", use: "Integrated the Weather API into an automated Python application." },
    ],
  },
  "HTML": {
    icon: "html", color: "#e34f26",
    desc: "Semantic structure for static sites, dashboards, and server-rendered pages.",
    uses: [
      { name: "Climate Impact Calculator", use: "Built Jinja templates and a semantic page structure for the quiz and consultation form." },
      { name: "Python & AI Projects", use: "Built dynamic web application pages driven by Python." },
    ],
  },
  "CSS": {
    icon: "css", color: "#264de4",
    desc: "Responsive layouts, visual polish, and theme systems for the web.",
    uses: [
      { name: "Climate Impact Calculator", use: "Styled the responsive layout and shared Jinja base template." },
      { name: "Python & AI Projects", use: "Styled interactive web applications and responsive components." },
    ],
  },
  "PCB Design (KiCad)": {
    icon: "kicad", color: "#2e9b50",
    desc: "Schematic capture and PCB layout for custom embedded and power hardware.",
    uses: [
      { name: "3-Axis Gimbal Stabilizer", use: "Designed a single-sided PCB with generous tracks and a ground pour." },
      { name: "Smart Hydration Bottle", use: "Designed a ring-shaped PCB with a TP4056 charger, buzzer, and JST connectors." },
      { name: "Robotics Development", use: "Produced PCB layouts for the soccer robot system, covering circuit design and component integration." },
    ],
  },
  "PCB Fabrication (Etching)": {
    icon: "etching", color: "#1d6b48",
    desc: "Fabricating single-sided boards through wet etching with chemical etchant, followed by hand soldering and continuity testing.",
    uses: [
      { name: "3-Axis Gimbal Stabilizer", use: "Soldered and tested the single-sided board after a teammate CNC-milled it." },
      { name: "Personal prototypes", use: "Etched single-sided PCB layouts using etchant solution before assembly." },
    ],
  },
  "Circuit Wiring & Integration": {
    icon: "wiring", color: "#8a5a1c",
    desc: "Safe assembly, harness routing, and integration of power and signal circuits.",
    uses: [
      { name: "UAV Electronics Integration", use: "Wired and configured the flight controller, receiver, servo, and ESC." },
      { name: "VIBROCAP", use: "Wired the DC solar and AC PLN switch panel, LVD, ATS, and inverter." },
      { name: "3-Axis Gimbal Stabilizer", use: "Integrated the IMU, servos, OLED, and battery supply into one system." },
    ],
  },
  "Embedded Systems (ESP32, Arduino)": {
    icon: "embedded", color: "#0f766e",
    desc: "Firmware and peripheral integration for ESP32 and Arduino platforms.",
    uses: [
      { name: "VIBROCAP", use: "Built the ESP32 and INA219 monitoring node with an offline dashboard." },
      { name: "Smart Hydration Bottle", use: "Built the ESP32-C3 access point, sensor filtering, and LED ring control." },
      { name: "Balancing Birotor", use: "Built the ESP32 500 Hz control loop with failsafe and anti-windup." },
      { name: "3-Axis Gimbal Stabilizer", use: "Built Arduino Nano attitude control and non-blocking OLED refresh." },
    ],
  },
  "Autodesk Inventor": {
    icon: "inventor", color: "#f08c00",
    desc: "Mechanical CAD for reviewing enclosures, frames, and printable hardware.",
    uses: [
      { name: "3-Axis Gimbal Stabilizer", use: "Worked within a 3D-printed frame modelled by a teammate in Autodesk Inventor." },
    ],
  },
  "Mission Planner GCS": {
    icon: "mission", color: "#1d7fb8",
    desc: "Ground control configuration, calibration, and autonomous flight verification for UAVs.",
    uses: [
      { name: "UAV Electronics Integration", use: "Configured autonomous flight functions, calibrated the system, and verified operation." },
    ],
  },
  "KiCad": {
    icon: "kicad", color: "#2e9b50",
    desc: "Open-source EDA suite for schematics, footprints, and manufacturable PCB layouts.",
    uses: [
      { name: "Smart Hydration Bottle", use: "Created the ring-shaped PCB with charger, buzzer, and connectors." },
      { name: "3-Axis Gimbal Stabilizer", use: "Created the single-sided milled PCB with ground pour." },
      { name: "Boost Converter with Digital PID + Anti-Windup", use: "Laid out the hardware pathway and power stage connections." },
    ],
  },
  "Proteus": {
    icon: "proteus", color: "#1e8e6a",
    desc: "Circuit simulation and schematic verification before hardware assembly.",
    uses: [
      { name: "Coursework and prototyping", use: "Simulated mixed-signal circuits and checked schematics before building hardware." },
    ],
  },
};

let skillPopover = null;
let skillPopoverAnchor = null;
let skillCloseTimer = 0;

function cancelSkillClose() {
  if (skillCloseTimer) {
    clearTimeout(skillCloseTimer);
    skillCloseTimer = 0;
  }
}

function scheduleSkillClose() {
  cancelSkillClose();
  skillCloseTimer = setTimeout(() => {
    skillCloseTimer = 0;
    closeSkillPopover();
  }, 160);
}

function closeSkillPopover(restoreFocus) {
  cancelSkillClose();
  if (!skillPopover || skillPopover.hidden) return;
  const anchor = skillPopoverAnchor;
  skillPopover.hidden = true;
  if (anchor) anchor.setAttribute("aria-expanded", "false");
  skillPopoverAnchor = null;
  if (restoreFocus && anchor && anchor.isConnected) anchor.focus();
}

function ensureSkillPopover() {
  if (skillPopover) return skillPopover;
  const pop = el("div", "skill-pop");
  pop.id = "skill-popover";
  pop.hidden = true;
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Skill details");
  pop.innerHTML = `<button type="button" class="skill-pop-close" aria-label="Close skill details"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div class="skill-pop-head">
      <span class="skill-pop-icon" aria-hidden="true"></span>
      <div class="skill-pop-copy">
        <span class="skill-pop-kicker">Skill</span>
        <strong class="skill-pop-title"></strong>
        <p class="skill-pop-desc"></p>
      </div>
    </div>
    <div class="skill-pop-uses">
      <span class="skill-pop-label">Where it shows up</span>
      <ul class="skill-pop-list"></ul>
    </div>`;
  document.body.append(pop);
  pop.querySelector(".skill-pop-close").addEventListener("click", () => closeSkillPopover(true));
  pop.addEventListener("pointerenter", cancelSkillClose);
  pop.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch") scheduleSkillClose();
  });
  document.addEventListener("pointerdown", (e) => {
    if (pop.hidden) return;
    if (pop.contains(e.target) || (e.target.closest && e.target.closest(".tag-btn"))) return;
    closeSkillPopover();
  }, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !pop.hidden) closeSkillPopover(true);
  });
  window.addEventListener("scroll", () => { if (!pop.hidden) positionSkillPopover(); }, { passive: true });
  window.addEventListener("resize", () => { if (!pop.hidden) positionSkillPopover(); });
  skillPopover = pop;
  return pop;
}

function positionSkillPopover() {
  if (!skillPopover || skillPopover.hidden || !skillPopoverAnchor) return;
  const r = skillPopoverAnchor.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) { closeSkillPopover(); return; }
  const pw = skillPopover.offsetWidth, ph = skillPopover.offsetHeight;
  const gap = 10, pad = 12;
  let left = r.left + r.width / 2 - pw / 2;
  left = Math.max(pad, Math.min(left, window.innerWidth - pw - pad));
  let top = r.bottom + gap;
  if (top + ph > window.innerHeight - pad) top = r.top - ph - gap;
  top = Math.max(pad, Math.min(top, window.innerHeight - ph - pad));
  skillPopover.style.left = `${Math.round(left)}px`;
  skillPopover.style.top = `${Math.round(top)}px`;
}

function openSkillPopover(anchor, key) {
  const info = SKILL_INFO[key] || {
    icon: "generic", color: "var(--accent)",
    desc: "Practical skill applied across coursework, prototyping, and project work.",
    uses: [],
  };
  const pop = ensureSkillPopover();
  cancelSkillClose();
  if (skillPopoverAnchor && skillPopoverAnchor !== anchor) {
    skillPopoverAnchor.setAttribute("aria-expanded", "false");
  }
  skillPopoverAnchor = anchor;
  anchor.setAttribute("aria-controls", "skill-popover");
  anchor.setAttribute("aria-expanded", "true");
  pop.setAttribute("aria-label", `Skill details: ${key}`);
  pop.style.setProperty("--skill-color", info.color || "var(--accent)");
  pop.querySelector(".skill-pop-icon").innerHTML = SKILL_ICONS[info.icon] || SKILL_ICONS.generic;
  pop.querySelector(".skill-pop-title").textContent = key;
  pop.querySelector(".skill-pop-desc").textContent = info.desc;
  const list = pop.querySelector(".skill-pop-list");
  list.replaceChildren();
  (info.uses || []).forEach((u) => {
    const li = el("li");
    li.append(el("strong", null, u.name), el("span", null, u.use));
    list.append(li);
  });
  pop.querySelector(".skill-pop-uses").hidden = !(info.uses && info.uses.length);
  pop.hidden = false;
  positionSkillPopover();
}

function projectLinks(links) {
  if (!links || !Object.keys(links).length) return null;
  const wrap = el("div", "project-links");
  const labels = { github: "View on GitHub", demo: "Open demo", report: "Read report", dashboard: "Open dashboard" };
  Object.entries(links).forEach(([key, href]) => {
    if (!href) return;
    const a = el("a", "project-link", labels[key] || key);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    wrap.append(a);
  });
  return wrap;
}

/* ---------- Profile / About ---------- */
function renderProfile(p, projectCount) {
  document.getElementById("hero-title").textContent = p.title;
  document.getElementById("hero-name").textContent = p.name;
  document.getElementById("hero-tagline").textContent = p.tagline || "";
  document.getElementById("about-summary").textContent = p.summary;

  if (p.photo) {
    const fig = document.getElementById("about-photo");

    // Earth-1218 variant ID card: layered 3D card, flip and hologram modes
    const cardImage = { src: "assets/images/ME.jpg", ar: "xMidYMid slice", transform: "translate(-80 -370) scale(1.55)" };
    let flip = 0, rx = 0, ry = 0, dragTarget = 0, held = false;

    const rig = el("div", "earth-rig");
    rig.innerHTML = `
      <div class="earth-stage" role="button" tabindex="0" aria-pressed="false" aria-label="Earth-1218 variant ID card. Click or press Enter to flip.">
        <div class="earth-card">
          <div class="earth-face earth-front">
<svg class="earth-layer" style="--z:0px" viewBox="0 0 600 940"><defs><linearGradient id="earthCardBg" x1="0" y1="0" x2="1" y2="1"><stop class="earth-g1" offset="0" stop-color="#2f4a27"/><stop class="earth-g2" offset=".35" stop-color="#14432c"/><stop class="earth-g3" offset="1" stop-color="#0d2a1c"/></linearGradient></defs>
<path class="earth-body" d="M50 0H550L600 50V890L550 940H50L0 890V50Z" fill="url(#earthCardBg)" stroke="#8fe09b" stroke-width="3"/>
<g class="earth-frame" fill="none" stroke="#8fe09b" stroke-linejoin="round"><path d="M24 24V916M576 24V916" stroke-width="12"/>
<path d="M46 40V250L66 272V300M554 40V250L534 272V300" stroke-width="5"/>
<path d="M62 24V78Q62 108 92 108H508Q538 108 538 78V24" stroke-width="7"/>
<path d="M30 160H108L128 142H178M570 160H492L472 142H422M30 178H112L132 160H178M570 178H488L468 160H422" stroke-width="4"/></g></svg><svg class="earth-layer" style="--z:22px" viewBox="0 0 600 940"><path class="earth-panel" d="M62 255Q62 210 110 206L140 188H460L490 206Q538 210 538 255V790L492 830V916H318V860H282V916H108V830L62 790Z" fill="#0a2015" stroke="#8fe09b" stroke-width="3"/><g class="earth-runelist" fill="none" stroke="#8fe09b" stroke-width="1.6" opacity=".75"><path transform="translate(85 288) rotate(15) scale(0.91)" d="M-5 -5L5 5M5 -5L-5 5M0 -8V-5"/><path transform="translate(85 310) rotate(0) scale(0.76)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(83 333) rotate(-15) scale(0.97)" d="M-5 -6H5L-5 6H5"/><path transform="translate(85 354) rotate(0) scale(1.00)" d="M0 -7V7M0 -3L5 -7M0 1L-5 -3"/><path transform="translate(83 375) rotate(-15) scale(0.81)" d="M-4 7V-7L4 -3L-4 1L5 7"/><path transform="translate(85 397) rotate(0) scale(0.84)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(85 419) rotate(180) scale(0.83)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(83 444) rotate(-15) scale(0.85)" d="M-6 0A6 6 0 1 1 6 0M0 -2V7"/><path transform="translate(83 462) rotate(0) scale(0.71)" d="M-6 4L0 -6L6 4ZM0 0V7"/><path transform="translate(83 488) rotate(0) scale(0.99)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(82 509) rotate(-15) scale(0.81)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(83 532) rotate(-15) scale(0.98)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(84 551) rotate(0) scale(0.91)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(82 573) rotate(0) scale(0.73)" d="M0 -7V7M0 -3L5 -7M0 1L-5 -3"/><path transform="translate(84 596) rotate(-15) scale(0.95)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(85 618) rotate(180) scale(0.78)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(85 639) rotate(-15) scale(0.86)" d="M-6 4L0 -6L6 4ZM0 0V7"/><path transform="translate(83 663) rotate(-15) scale(0.88)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(82 683) rotate(15) scale(0.71)" d="M-6 4L0 -6L6 4ZM0 0V7"/><path transform="translate(85 705) rotate(15) scale(0.83)" d="M-5 -5L5 5M5 -5L-5 5M0 -8V-5"/><path transform="translate(85 727) rotate(0) scale(0.91)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(82 749) rotate(0) scale(0.76)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(86 770) rotate(15) scale(0.79)" d="M-6 4L0 -6L6 4ZM0 0V7"/><path transform="translate(104 276) rotate(-15) scale(0.95)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(107 300) rotate(0) scale(0.82)" d="M-6 0A6 6 0 1 1 6 0M0 -2V7"/><path transform="translate(106 324) rotate(180) scale(0.79)" d="M-5 -5L5 5M5 -5L-5 5M0 -8V-5"/><path transform="translate(106 344) rotate(0) scale(0.70)" d="M0 -7V7M0 -3L5 -7M0 1L-5 -3"/><path transform="translate(107 365) rotate(180) scale(0.75)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(106 389) rotate(15) scale(0.79)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(108 411) rotate(0) scale(0.81)" d="M-5 6L0 -7L5 6M-3 1H3"/><path transform="translate(106 431) rotate(180) scale(0.79)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(107 455) rotate(-15) scale(0.71)" d="M0 -7V7M0 -3L5 -7M0 1L-5 -3"/><path transform="translate(106 474) rotate(15) scale(0.80)" d="M-5 6L0 -7L5 6M-3 1H3"/><path transform="translate(105 497) rotate(180) scale(0.88)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(107 518) rotate(180) scale(0.88)" d="M-5 -5L5 5M5 -5L-5 5M0 -8V-5"/><path transform="translate(106 541) rotate(15) scale(0.83)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(106 565) rotate(0) scale(0.72)" d="M-5 -6H5L-5 6H5"/><path transform="translate(104 584) rotate(0) scale(0.84)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(106 607) rotate(15) scale(0.80)" d="M-5 -6H5L-5 6H5"/><path transform="translate(105 632) rotate(15) scale(0.75)" d="M-4 7V-7L4 -3L-4 1L5 7"/><path transform="translate(107 651) rotate(0) scale(0.78)" d="M-6 4L0 -6L6 4ZM0 0V7"/><path transform="translate(106 674) rotate(15) scale(0.99)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(106 697) rotate(15) scale(0.85)" d="M0 -7V7M0 -3L5 -7M0 1L-5 -3"/><path transform="translate(105 716) rotate(180) scale(0.80)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(108 740) rotate(0) scale(0.96)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(104 762) rotate(180) scale(0.92)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(494 279) rotate(0) scale(0.72)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(492 299) rotate(0) scale(0.87)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(493 323) rotate(180) scale(0.80)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(496 344) rotate(-15) scale(0.79)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(496 364) rotate(0) scale(0.99)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(494 387) rotate(15) scale(0.74)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(494 410) rotate(180) scale(0.87)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(494 434) rotate(15) scale(0.72)" d="M-5 -6H5L-5 6H5"/><path transform="translate(496 453) rotate(0) scale(0.99)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(493 476) rotate(180) scale(0.75)" d="M-4 7V-7L4 -3L-4 1L5 7"/><path transform="translate(495 497) rotate(0) scale(0.75)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(494 519) rotate(-15) scale(0.85)" d="M-6 0A6 6 0 1 1 6 0M0 -2V7"/><path transform="translate(493 540) rotate(180) scale(0.83)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(495 566) rotate(0) scale(0.77)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(495 585) rotate(-15) scale(0.91)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(492 609) rotate(15) scale(0.85)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(496 629) rotate(-15) scale(0.91)" d="M0 -7V7M0 -3L5 -7M0 1L-5 -3"/><path transform="translate(494 653) rotate(0) scale(0.90)" d="M-5 -6H5L-5 6H5"/><path transform="translate(493 673) rotate(15) scale(0.98)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(493 695) rotate(15) scale(0.94)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(492 718) rotate(-15) scale(0.74)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(495 741) rotate(0) scale(0.87)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(495 761) rotate(180) scale(0.98)" d="M-6 4L0 -6L6 4ZM0 0V7"/><path transform="translate(517 286) rotate(15) scale(0.90)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(517 312) rotate(0) scale(0.82)" d="M-4 7V-7L4 -3L-4 1L5 7"/><path transform="translate(515 331) rotate(0) scale(0.74)" d="M-5 6L0 -7L5 6M-3 1H3"/><path transform="translate(517 353) rotate(0) scale(0.80)" d="M0 -7V7M-5 -2L0 3L5 -2"/><path transform="translate(515 377) rotate(0) scale(0.82)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(517 398) rotate(0) scale(0.75)" d="M-6 4L0 -6L6 4ZM0 0V7"/><path transform="translate(517 420) rotate(15) scale(0.71)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(516 442) rotate(-15) scale(0.88)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(517 462) rotate(0) scale(0.97)" d="M-5 6L0 -7L5 6M-3 1H3"/><path transform="translate(515 486) rotate(15) scale(0.83)" d="M-5 6L0 -7L5 6M-3 1H3"/><path transform="translate(514 510) rotate(0) scale(0.93)" d="M-5 6L0 -7L5 6M-3 1H3"/><path transform="translate(517 530) rotate(-15) scale(0.72)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(517 551) rotate(-15) scale(0.95)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(516 574) rotate(180) scale(0.75)" d="M-4 7V-7L4 -3L-4 1L5 7"/><path transform="translate(516 594) rotate(180) scale(0.90)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(516 617) rotate(-15) scale(0.92)" d="M-5 6L0 -7L5 6M-3 1H3"/><path transform="translate(515 641) rotate(15) scale(0.75)" d="M-5 -5L5 5M5 -5L-5 5M0 -8V-5"/><path transform="translate(516 662) rotate(0) scale(0.77)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(516 682) rotate(0) scale(0.94)" d="M-6 0A6 6 0 1 1 6 0M0 -2V7"/><path transform="translate(516 708) rotate(180) scale(0.88)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(515 729) rotate(-15) scale(0.74)" d="M-6 0A6 6 0 1 1 6 0M0 -2V7"/><path transform="translate(517 751) rotate(0) scale(0.84)" d="M-5 -6H5L-5 6H5"/><path transform="translate(516 773) rotate(15) scale(0.98)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(161 225) rotate(15) scale(0.74)" d="M-5 6L0 -7L5 6M-3 1H3"/><path transform="translate(182 224) rotate(180) scale(0.92)" d="M-5 6L0 -7L5 6M-3 1H3"/><path transform="translate(207 226) rotate(0) scale(0.87)" d="M-6 4L0 -6L6 4ZM0 0V7"/><path transform="translate(228 224) rotate(0) scale(0.90)" d="M-5 -6H5L-5 6H5"/><path transform="translate(251 223) rotate(0) scale(0.95)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(274 223) rotate(180) scale(0.78)" d="M-4 -7V7L5 0L-4 -4"/><path transform="translate(298 223) rotate(0) scale(0.90)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(320 224) rotate(-15) scale(0.77)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(344 224) rotate(0) scale(0.88)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(366 223) rotate(-15) scale(0.84)" d="M-5 7V-5L0 0L5 -5V7"/><path transform="translate(392 224) rotate(-15) scale(0.97)" d="M0 -7L6 0L0 7L-6 0ZM0 -2V2"/><path transform="translate(415 223) rotate(0) scale(0.94)" d="M0 7V-7M-5 -7Q0 -1 5 -7"/><path transform="translate(436 222) rotate(15) scale(0.70)" d="M-5 -5L5 5M5 -5L-5 5M0 -8V-5"/></g>
<defs><clipPath id="earthWin"><rect x="130" y="250" width="340" height="550" rx="30"/></clipPath></defs>
<g clip-path="url(#earthWin)"><rect class="earth-win-bg" x="130" y="250" width="340" height="550" fill="#4b5a50"/><text class="earth-hint" x="300" y="535" font-size="28" fill="#e8fff0"></text><image class="earth-photo" x="130" y="250" width="340" height="550" preserveAspectRatio="xMidYMid slice"/></g>
<rect class="earth-win-outline" x="124" y="244" width="352" height="562" rx="35" fill="none" stroke="#8fe09b" stroke-width="3"/></svg><svg class="earth-layer" style="--z:48px" viewBox="0 0 600 940"><rect class="earth-badge" x="150" y="42" width="300" height="50" rx="5" fill="#8fe09b"/><text class="earth-badge-text" x="300" y="79" font-size="34" letter-spacing="4" fill="#10301f">VARIANT ID</text>
<text class="earth-id" x="300" y="161" font-size="23" letter-spacing="1" fill="#f0fff3">1218-2007-001301</text><g class="earth-bars" fill="#8fe09b"><path d="M130 828H262V842H130zM338 828H470V842H338zM294 828H306V916H294z"/></g>
<g class="earth-lines" fill="none" stroke="#8fe09b" stroke-width="3"><path d="M128 868H250L270 888V916M472 868H350L330 888V916"/></g></svg>
          </div>
          <div class="earth-face earth-back">
<svg class="earth-layer" viewBox="0 0 600 940"><path class="earth-back-bg" d="M50 0H550L600 50V890L550 940H50L0 890V50Z" fill="#0d2a1c"/><g class="earth-back-runes" fill="none" stroke="#8fe09b" stroke-width="3"><circle cx="300" cy="420" r="70"/><circle cx="300" cy="420" r="130"/><circle cx="300" cy="420" r="190"/><rect x="210" y="330" width="180" height="180" transform="rotate(0 300 420)"/><rect x="210" y="330" width="180" height="180" transform="rotate(30 300 420)"/><rect x="210" y="330" width="180" height="180" transform="rotate(60 300 420)"/><path d="M58 18H542L582 58V882L542 922H58L18 882V58Z"/></g><text class="earth-back-title" x="300" y="720" font-size="30" letter-spacing="4" fill="#d8ffdf">PROPERTY OF SIR</text><text class="earth-back-sub" x="300" y="765" font-size="19" letter-spacing="3" fill="#9dffb0">IF FOUND, DO NOT PRUNE</text></svg>
          </div>
        </div>
      </div>
    `;
    const stage = rig.querySelector(".earth-stage");
    const card = rig.querySelector(".earth-card");
    const photo = rig.querySelector(".earth-photo");

    photo.setAttribute("href", cardImage.src);
    photo.setAttribute("preserveAspectRatio", cardImage.ar);
    photo.setAttribute("transform", cardImage.transform);

    const draw = () => {
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry + flip}deg)`;
    };

    const look = (e) => {
      const r = stage.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      ry = (x - 0.5) * 34;
      rx = (0.5 - y) * 22;
      card.style.setProperty("--x", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--y", (y * 100).toFixed(1) + "%");
      draw();
      if (held) dragTarget = Math.max(-35, Math.min(35, (window.innerWidth / 2 - e.clientX) / 6));
    };

    let startX = 0, startY = 0, moved = false;
    const toggleFlip = () => {
      flip = flip ? 0 : 180;
      stage.setAttribute("aria-pressed", String(flip === 180));
      card.style.transition = "transform .7s cubic-bezier(.2,.8,.2,1)";
      draw();
      setTimeout(() => { card.style.transition = ""; }, 740);
    };

    stage.addEventListener("pointerdown", (e) => {
      held = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      stage.classList.add("is-grabbing");
      look(e);
    });
    stage.addEventListener("pointermove", (e) => {
      if (held && Math.hypot(e.clientX - startX, e.clientY - startY) > 8) moved = true;
      look(e);
    });
    const release = (e) => {
      if (e && e.type === "pointerup" && held && !moved) toggleFlip();
      held = false;
      dragTarget = 0;
      stage.classList.remove("is-grabbing");
    };
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);
    stage.addEventListener("pointerleave", () => {
      if (!held) { rx = 0; ry = 0; draw(); }
    });
    stage.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      toggleFlip();
    });

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let sway = 14, velocity = 0;
      const tick = () => {
        velocity += (dragTarget - sway) * 0.012;
        velocity *= 0.975;
        sway += velocity;
        rig.style.transform = `rotate(${sway.toFixed(3)}deg)`;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    draw();
    fig.append(rig);
    fig.hidden = false;
  }

  const stats = document.getElementById("stats");
  (p.stats || []).forEach((s) => {
    const box = el("div", "stat-box reveal");
    box.dataset.value = s.value;
    const sheen = el("i", "stat-sheen");
    sheen.setAttribute("aria-hidden", "true");
    box.append(sheen, el("b", null, s.value), el("span", null, s.label));
    box.addEventListener("click", () => {
      box.classList.remove("is-pulse");
      void box.offsetWidth;
      box.classList.add("is-pulse");
    });
    stats.append(box);
  });

  const edu = document.getElementById("education-list");
  p.education.forEach((e) => {
    const card = el("div", "edu-card glass reveal");
    const head = el("div", "edu-head");
    if (e.logo) {
      const frame = el("span", "edu-logo-frame");
      const img = el("img", "edu-logo");
      img.src = e.logo;
      img.alt = `${e.school} logo`;
      img.loading = "lazy";
      frame.append(img);
      head.append(frame);
    }
    const title = el("h4", null, e.school);
    if (e.url) {
      const a = el("a", null, e.school);
      a.href = e.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", `${e.school} website (opens in a new tab)`);
      title.replaceChildren(a);
    }
    head.append(title);
    if (e.gpa) head.append(el("span", "edu-gpa", `GPA ${e.gpa}`));
    card.append(head, el("p", null, e.degree));
    card.append(el("p", "meta", `${e.period} · ${e.location}`));
    edu.append(card);
  });

  const skills = document.getElementById("skills-list");
  p.skills.forEach((s) => {
    const card = el("div", "skill-card glass glass-touch reveal");
    if (getComputedStyle(document.body).position === "static") card.classList.add("glass-touch-rel");
    card.classList.add("glass-touch-ring");
    const head = el("div", "skill-head");
    head.append(el("h4", null, s.category));
    const interactive = s.category !== "Languages";
    const tags = tagList(s.items, interactive);
    if (interactive) {
      tags.querySelectorAll(".tag-btn").forEach((btn) => {
        const key = btn.textContent.trim();
        btn.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "touch") return;
          openSkillPopover(btn, key);
        });
        btn.addEventListener("pointerleave", (e) => {
          if (e.pointerType === "touch") return;
          scheduleSkillClose();
        });
      });
    }
    card.append(head, tags);
    skills.append(card);
  });

  const c = p.contact;
  const links = [
    c.linkedin && { key: "linkedin", label: "LinkedIn", sub: "Mirza Pramiandra", href: c.linkedin },
    c.instagram && { key: "instagram", label: "Instagram", sub: "View profile", href: c.instagram },
    c.github && { key: "github", label: "GitHub", sub: "View profile", href: c.github },
    c.email && { key: "gmail", label: "Gmail", sub: "Send a message", href: `mailto:${c.email}` },
  ].filter(Boolean);

  const socialLink = (l, className) => {
    const a = el("a", className);
    a.href = l.href;
    a.setAttribute("aria-label", l.label);
    a.innerHTML = ICONS[l.key];
    if (!l.href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  };

  const contact = document.getElementById("contact-list");
  links.forEach((l) => {
    const li = el("li", "reveal");
    const a = el("a", "social-btn contact-card");
    a.href = l.href;
    a.setAttribute("aria-label", `${l.label}: ${l.sub}`);
    a.innerHTML = `${CONTACT_DECO[l.key]}<em class="contact-arrow" aria-hidden="true">\u2197</em><span class="contact-icon">${ICONS[l.key]}</span><b class="social-label">${l.label}</b><span class="social-sub">${l.sub}</span>`;
    if (!l.href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
    li.append(a);
    contact.append(li);
  });
  const email = document.getElementById("contact-email");
  if (c.email) {
    email.href = `mailto:${c.email}`;
    const emailText = el("span", "contact-email-text", c.email);
    const badge = el("span", "copy-badge", "Copy");
    badge.setAttribute("aria-live", "polite");
    email.replaceChildren(emailText, badge);
    email.addEventListener("click", async (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      let ok = false;
      try {
        await navigator.clipboard.writeText(c.email);
        ok = true;
      } catch (err) {
        const field = document.createElement("textarea");
        field.value = c.email;
        field.setAttribute("readonly", "");
        field.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(field);
        field.select();
        try { ok = document.execCommand("copy"); } catch (err2) { ok = false; }
        field.remove();
      }
      badge.textContent = ok ? "Copied" : "Copy failed";
      email.classList.toggle("is-copied", ok);
      clearTimeout(email._copyTimer);
      email._copyTimer = setTimeout(() => {
        badge.textContent = "Copy";
        email.classList.remove("is-copied");
      }, 1800);
    });
  } else email.remove();

  const rail = document.getElementById("social-rail");
  links.forEach((l) => rail.append(socialLink(l, "rail-link")));
}

// Line icons (24px grid, stroke = currentColor) so they pick up hover colors
const ICONS = {
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="0.6" fill="currentColor"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
  gmail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h-.5A1.5 1.5 0 0 1 2 18.5V6.8a1.8 1.8 0 0 1 2.9-1.4L12 11l7.1-5.6A1.8 1.8 0 0 1 22 6.8v11.7a1.5 1.5 0 0 1-1.5 1.5H20"/><path d="M4 20V9.4l8 6.1 8-6.1V20"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
};

// Fiberglass contact cards: decorative line-art motifs from the new contact design
const CONTACT_DECO = {
  linkedin: `<svg class="contact-deco" aria-hidden="true"><defs><pattern id="inc" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><g fill="none" stroke="#9fd8ae" stroke-width="1.6"><circle cx="24" cy="32" r="17"/><circle cx="42" cy="32" r="17" stroke="#9fd8ae"/><ellipse cx="24" cy="32" rx="7" ry="17"/><ellipse cx="42" cy="32" rx="7" ry="17" stroke="#9fd8ae"/><path d="M33 20l-3 8l6 4l-5 6l2 7" stroke="#9fd8ae"/></g><g fill="#9fd8ae"><circle cx="0" cy="0" r="3"/><circle cx="64" cy="0" r="3"/><circle cx="0" cy="64" r="3"/><circle cx="64" cy="64" r="3"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#inc)"/></svg>`,
  instagram: `<svg class="contact-deco" aria-hidden="true"><defs><pattern id="tva" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><g fill="none" stroke="#9fd8ae" stroke-width="2"><circle cx="28" cy="28" r="18"/><circle cx="28" cy="28" r="13" stroke-dasharray="2 4.8" stroke-width="5"/><path d="M28 28V18M28 28L35 32M0 12L12 0M44 0L56 12M56 44L44 56M12 56L0 44"/></g><path d="M0 0h8L0 8zM56 0v8L48 0zM56 56h-8l8 -8zM0 56v-8l8 8z" fill="#9fd8ae"/></pattern></defs><rect width="100%" height="100%" fill="url(#tva)"/></svg>`,
  github: `<svg class="contact-deco" aria-hidden="true"><defs><pattern id="dm" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><g fill="none" stroke="#9fd8ae" stroke-width="1.5"><path d="M16 3H44L57 16V44L44 57H16L3 44V16Z"/><path d="M30 14L46 30L30 46L14 30ZM30 14V46M22 34H38M30 22L38 30M30 22L22 30"/></g><g fill="#9fd8ae"><circle cx="10" cy="10" r="2"/><circle cx="50" cy="10" r="2"/><circle cx="10" cy="50" r="2"/><circle cx="50" cy="50" r="2"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#dm)"/></svg>`,
  gmail: `<svg class="contact-deco" aria-hidden="true"><defs><pattern id="mv" width="72" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><g fill="none" stroke="#9fd8ae" stroke-width="1.8" stroke-linecap="round"><path d="M0 22H72M10 22C24 22 22 6 38 6H52M34 22C48 22 46 38 62 38H68M38 6C46 6 46 14 56 14"/></g><g fill="#9fd8ae"><circle cx="10" cy="22" r="3.5"/><circle cx="34" cy="22" r="3.5"/><circle cx="52" cy="6" r="2.5"/><circle cx="56" cy="14" r="2.5"/><circle cx="68" cy="38" r="2.5"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#mv)"/></svg>`,
};


/* ---------- Boot screen ---------- */
// Progress follows real milestones; the bar eases toward the latest target
function setupLoader() {
  const loader = document.getElementById("loader");
  const noop = { step() {}, finish: () => Promise.resolve() };
  if (!loader) return noop;
  const root = document.documentElement;
  root.classList.add("is-loading");
  loader.classList.add("is-scripted"); // cancels the CSS fallback timeout

  const bar = loader.querySelector(".loader-bar span");
  const pct = loader.querySelector(".loader-pct");
  const stepEl = loader.querySelector(".loader-step");
  const seen = sessionStorage.getItem("booted") === "1";
  // Keep the boot screen short. Heavy WebGL work is deliberately allowed to
  // finish after the first paint instead of holding the whole page hostage.
  const minTime = seen ? 180 : 850;
  const start = performance.now();
  // The label follows the bar, so it never says READY at 20%
  const LABELS = [[0, "POWER ON"], [15, "FETCHING DATA"], [35, "LOADING FONTS"], [70, "PREPARING INTERFACE"], [100, "READY"]];
  let target = 0, shown = 0, raf = 0, last = 0, onFull = null;

  const draw = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    // Smooth but responsive progress; never spend several seconds easing a
    // bar that is already ready.
    shown = Math.min(target, shown + Math.max((target - shown) * 7, 90) * dt);
    bar.style.transform = `scaleX(${shown / 100})`;
    pct.textContent = `${Math.floor(shown)}%`;
    stepEl.textContent = LABELS.filter(([v]) => shown >= v).pop()[1];
    if (shown < target) raf = requestAnimationFrame(draw);
    else { last = 0; if (shown >= 100 && onFull) onFull(); }
  };
  const step = (value) => {
    if (value <= target) return;
    target = value;
    if (!raf) raf = requestAnimationFrame(draw);
  };

  const finish = () => new Promise((resolve) => {
    const wait = Math.max(0, minTime - (performance.now() - start));
    setTimeout(() => {
      onFull = () => {
        onFull = null;
        // After bar reaches 100%, show Doom mask reveal animation
        loader.classList.add("show-doom");
        setTimeout(() => {
          loader.classList.add("is-done");
          root.classList.remove("is-loading");
          sessionStorage.setItem("booted", "1");
          setTimeout(() => loader.remove(), 900);
          resolve();
        }, 1900);
      };
      step(100);
      if (shown >= 100) onFull();
    }, wait);
  });

  return { step, finish };
}

/* ---------- Custom cursor (mouse and trackpad only) ---------- */
function setupCursor() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const arrow = el("div", "cursor-arrow");
  arrow.setAttribute("aria-hidden", "true");
  arrow.innerHTML = `<svg viewBox="0 0 24 28" width="24" height="28" aria-hidden="true">
    <path d="M3.2 2.2 L3.2 21.4 L8.6 16.8 L12.1 24.8 L15.3 23.4 L11.9 15.6 L19.2 15.2 Z" />
  </svg>`;
  document.body.append(arrow);
  const root = document.documentElement;
  root.classList.add("has-cursor");

  let x = -100, y = -100;
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    arrow.style.transform = `translate(${x}px, ${y}px)`;
    root.classList.add("cursor-on");
  }, { passive: true });
  document.addEventListener("pointerover", (e) => {
    const t = e.target;
    arrow.classList.toggle("is-link", !!t.closest("a, button, .timeline-photo, .stat-box, .other-card, .mac-stage, summary"));
    arrow.classList.toggle("is-text", !!t.closest("input, textarea, select, [contenteditable='true']"));
    arrow.classList.toggle("is-drag", t.tagName === "CANVAS");
  });
  document.addEventListener("pointerdown", () => arrow.classList.add("is-down"));
  document.addEventListener("pointerup", () => arrow.classList.remove("is-down"));
  document.documentElement.addEventListener("pointerleave", () => root.classList.remove("cursor-on"));
  document.addEventListener("pointerenter", () => root.classList.add("cursor-on"));
}

/* ---------- Interactive glass touch: light follows cursor, edge glints, body springs back ---------- */
function setupGlassTouch() {
  const SELECTOR = ".btn, .mac-arrow, .media-tab, .part-chip, .media-download, .project-link, .biro-preset, .biro-btn, .biro-seg-btn, .vc-mode, .tag-btn, .skill-pop-close, .timeline-toggle, .mac-dot-pc, .lightbox-btn, .contact-email, .social-btn, .rail-link, .scroll-hint, .timeline-photo, .cert-card, .cert-open, .viewer-status a, .theme-toggle, .nav-avatar, .stat-box, .skill-card, .hero-model-caption";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const states = new Map();
  let px = 0, py = 0, active = [], pressed = false, raf = 0, last = 0;

  const release = (node) => {
    states.delete(node);
    node.classList.remove("kx-on");
    ["--kx-g", "--kx-x", "--kx-y", "--kx-r", "translate", "scale"].forEach((p) => node.style.removeProperty(p));
  };

  const prepare = (node, x, y) => {
    node.classList.add("glass-touch");
    if (getComputedStyle(node).position === "static") node.classList.add("glass-touch-rel");
    if (getComputedStyle(node, "::after").content === "none") node.classList.add("glass-touch-ring");
    const r = node.getBoundingClientRect();
    states.set(node, {
      g: 0, x: 0, y: 0, l: 0, vx: 0, vy: 0, vl: 0,
      cx: x - r.left, cy: y - r.top,
      a: reduce.matches ? 0 : Math.min(4, node.offsetHeight * 0.07 + 0.6),
    });
    node.classList.add("kx-on");
  };

  const spring = (s, key, target, dt) => {
    const vk = "v" + key;
    s[vk] += ((target - s[key]) * 300 - s[vk] * 17) * dt;
    s[key] += s[vk] * dt;
    return Math.abs(s[vk]) > 0.05 || Math.abs(target - s[key]) > 0.02;
  };

  const tick = (now) => {
    raf = 0;
    const dt = Math.max(0.004, Math.min(0.03, (now - last) / 1000));
    last = now;
    let alive = false;
    states.forEach((s, node) => {
      const w = node.offsetWidth, h = node.offsetHeight;
      if (!w) { release(node); return; }
      const st = node.style;
      const r = node.getBoundingClientRect();
      const on = active.includes(node) && !node.disabled;
      const nx = (px - r.left) / r.width;
      const ny = (py - r.top) / r.height;
      const norm = (p) => Math.max(-1, Math.min(1, p * 2 - 1));
      let moving = false;
      if (on) {
        const X = nx * w, Y = ny * h, k = Math.min(1, dt * 20);
        s.cx += (X - s.cx) * k;
        s.cy += (Y - s.cy) * k;
        moving = Math.abs(X - s.cx) + Math.abs(Y - s.cy) > 0.3;
      }
      const tg = on ? (pressed ? 1 : 0.78) : 0;
      s.g += (tg - s.g) * Math.min(1, dt * (on ? 14 : 8));
      if (Math.abs(tg - s.g) > 0.004) moving = true; else s.g = tg;
      if (s.a) {
        moving = spring(s, "x", on ? norm(nx) * s.a : 0, dt) || moving;
        moving = spring(s, "y", on ? norm(ny) * s.a * 0.8 : 0, dt) || moving;
        moving = spring(s, "l", on ? s.a * (pressed ? 1 : 0.4) : 0, dt) || moving;
        const ax = Math.abs(s.x), ay = Math.abs(s.y);
        st.translate = s.x.toFixed(2) + "px " + s.y.toFixed(2) + "px";
        const sx = 1 + Math.max(-0.08, Math.min(0.12, 2 * (s.l + ax * 0.6 - ay * 0.3) / w));
        const sy = 1 + Math.max(-0.08, Math.min(0.12, 2 * (s.l + ay * 0.6 - ax * 0.3) / h));
        st.scale = sx.toFixed(4) + " " + sy.toFixed(4);
      }
      st.setProperty("--kx-g", s.g.toFixed(3));
      st.setProperty("--kx-x", s.cx.toFixed(1) + "px");
      st.setProperty("--kx-y", s.cy.toFixed(1) + "px");
      st.setProperty("--kx-r", (Math.max(34, Math.min(300, Math.max(w, h) * 0.85)) * (0.3 + 0.9 * s.g)).toFixed(1) + "px");
      if (moving) alive = true; else if (!on) release(node);
    });
    if (alive && states.size) raf = requestAnimationFrame(tick);
  };

  const send = (e) => {
    const left = e.type === "pointercancel" || e.type === "pointerleave" || (e.type === "pointerup" && e.pointerType !== "mouse");
    px = e.clientX;
    py = e.clientY;
    if (e.type === "pointerdown") pressed = true;
    if (e.type === "pointerup" || left) pressed = false;
    active = [];
    const target = e.target instanceof Element ? e.target : null;
    if (!left && target) {
      let node = target.closest(SELECTOR);
      while (node) {
        if (!node.disabled) {
          active.push(node);
          if (!states.has(node)) prepare(node, px, py);
        }
        const parent = node.parentElement;
        node = parent ? parent.closest(SELECTOR) : null;
      }
    }
    if (!raf && (states.size || active.length)) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  ["pointermove", "pointerdown", "pointerup", "pointercancel"].forEach((type) =>
    window.addEventListener(type, send, { passive: true })
  );
  document.documentElement.addEventListener("pointerleave", send);
  window.addEventListener("blur", () => {
    active = [];
    pressed = false;
    if (!raf && states.size) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  });
}

/* ---------- 3D model viewer (three.js, loaded only when needed) ---------- */
// Keep the first WebGL payload small. The hero does not need STL or orbit
// controls, and the birotor does not need GLTF/RoomEnvironment.
let threeCore;
const loadThreeCore = () => (threeCore ||= import("three"));
const loadHeroThree = () => Promise.all([
  loadThreeCore(),
  import("three/addons/loaders/GLTFLoader.js"),
  import("three/addons/environments/RoomEnvironment.js"),
]);
const loadSTLThree = () => Promise.all([
  loadThreeCore(),
  import("three/addons/loaders/STLLoader.js"),
  import("three/addons/controls/OrbitControls.js"),
]);
const loadSimThree = () => Promise.all([
  loadThreeCore(),
  import("three/addons/loaders/STLLoader.js"),
  import("three/addons/controls/OrbitControls.js"),
  import("three/addons/utils/BufferGeometryUtils.js"),
  import("three/addons/environments/RoomEnvironment.js"),
]);
const loadBirotorThree = () => Promise.all([
  loadThreeCore(),
  import("three/addons/controls/OrbitControls.js"),
]);
const loadBoardThree = () => Promise.all([
  loadThreeCore(),
  import("three/addons/loaders/GLTFLoader.js"),
  import("three/addons/environments/RoomEnvironment.js"),
  import("three/addons/controls/OrbitControls.js"),
]);

// KiCad's GLB leaves metalness unset (glTF default = fully metallic), which washes
// everything out. Make parts matte, keep pins metallic, and make the soldermask solid green.
function tuneKiCadMaterials(model) {
  model.traverse((o) => {
    if (!o.isMesh) return;
    (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
      const { r, g, b } = m.color;
      const isSoldermask = m.transparent && m.opacity < 0.86 && g > r && g > b;
      // FR4 board body (KiCad default tan); coplanar with the mask, so tint it to match
      const isBoardBody = !m.transparent && (
        (Math.abs(r - 0.42) < 0.05 && Math.abs(g - 0.40) < 0.06 && Math.abs(b - 0.32) < 0.06) ||
        (Math.abs(r - 0.08) < 0.02 && Math.abs(g - 0.20) < 0.04 && Math.abs(b - 0.14) < 0.03)
      );
      if (isBoardBody) {
        m.color.setHex(0x0b4026);
        m.metalness = 0.05;
        m.roughness = 0.5;
        return;
      }
      const isGold = (r > 0.6 && g > 0.4 && g < 0.6 && b < 0.3) ||
        (r > 0.65 && g > 0.45 && b < 0.35);
      const isSilver = r > 0.6 && r < 0.95 && Math.abs(r - g) < 0.05 && Math.abs(g - b) < 0.2 && m.opacity === 1;
      if (isSoldermask) {
        m.transparent = false;
        m.opacity = 1;
        m.color.setHex(0x0e5330);
        m.metalness = 0.05;
        m.roughness = 0.4;
        m.polygonOffset = true; // draw just in front of the board body (no z-fighting)
        m.polygonOffsetFactor = -1;
        m.polygonOffsetUnits = -1;
      } else if (isGold) {
        m.metalness = 0.85;
        m.roughness = 0.32;
      } else if (isSilver) {
        m.metalness = 0.8;
        m.roughness = 0.35;
      } else {
        m.metalness = 0.05;
        m.roughness = 0.55;
      }
    });
  });
}

// Hero: restyle the KiCad GLB into a glossy studio product render.
// MeshPhysicalMaterial adds clearcoat to the soldermask, relay housings, and LEDs,
// while the material names come from the exported GLB so each part stays predictable.
function tuneHeroModel(THREE, model) {
  const styles = {
    mat_0: [0xe01c12, { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 }],
    mat_1: [0xd9d2bd, { roughness: 0.48, clearcoat: 0.15 }],
    mat_2: [0x1b1e21, { roughness: 0.34, clearcoat: 0.3 }],
    mat_3: [0x3d2a1a, { roughness: 0.45, clearcoat: 0.15 }],
    mat_4: [0xff4a1a, { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 }],
    mat_5: [0xb6bcc2, { roughness: 0.2, metalness: 0.9, clearcoat: 0.2 }],
    mat_6: [0xe8e4d6, { roughness: 0.4, clearcoat: 0.25 }],
    mat_7: [0x258a52, { roughness: 0.4, clearcoat: 0.25 }],
    mat_8: [0xd9d2bd, { roughness: 0.48, clearcoat: 0.15 }],
    mat_9: [0xe0aa45, { roughness: 0.18, metalness: 0.95, clearcoat: 0.1 }],
    mat_10: [0x17191c, { roughness: 0.28, clearcoat: 0.5 }],
    mat_11: [0x1c64b6, { roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.18 }],
    mat_12: [0x1256a4, { roughness: 0.27, clearcoat: 0.6, clearcoatRoughness: 0.16 }],
    mat_13: [0x1b1e21, { roughness: 0.34, clearcoat: 0.3 }],
    mat_14: [0xb6bcc2, { roughness: 0.2, metalness: 0.9, clearcoat: 0.2 }],
    mat_15: [0x0b3f7d, { roughness: 0.3, clearcoat: 0.5 }],
    mat_16: [0xf2f2ed, { roughness: 0.3, clearcoat: 0.3 }],
    mat_17: [0x1b1e21, { roughness: 0.34, clearcoat: 0.3 }],
    mat_18: [0x1b1e21, { roughness: 0.34, clearcoat: 0.3 }],
    mat_19: [0x0c5a32, { roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.14 }],
    mat_20: [0x0c5a32, { roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.14 }],
    mat_23: [0x0c5a32, { roughness: 0.22, clearcoat: 0.85, clearcoatRoughness: 0.12 }],
    mat_24: [0x0c5a32, { roughness: 0.22, clearcoat: 0.85, clearcoatRoughness: 0.12 }],
    mat_25: [0x0a3a22, { roughness: 0.45, clearcoat: 0.3 }],
  };
  const upgraded = new Map();
  const upgrade = (m) => {
    if (upgraded.has(m)) return upgraded.get(m);
    const p = new THREE.MeshPhysicalMaterial({
      name: m.name,
      color: m.color.clone(),
      roughness: m.roughness,
      metalness: m.metalness,
      emissive: m.emissive.clone(),
      emissiveIntensity: m.emissiveIntensity,
      transparent: m.transparent,
      opacity: m.opacity,
      alphaTest: m.alphaTest,
      side: m.side,
      depthWrite: m.depthWrite,
      vertexColors: m.vertexColors,
      flatShading: m.flatShading,
      polygonOffset: m.polygonOffset,
      polygonOffsetFactor: m.polygonOffsetFactor,
      polygonOffsetUnits: m.polygonOffsetUnits,
      envMapIntensity: 1.15,
    });
    upgraded.set(m, p);
    return p;
  };
  model.traverse((o) => {
    if (!o.isMesh) return;
    const wasArray = Array.isArray(o.material);
    const list = (wasArray ? o.material : [o.material]).map(upgrade);
    list.forEach((p) => {
      const style = styles[p.name];
      if (!style) return;
      p.color.setHex(style[0]);
      Object.assign(p, style[1]);
    });
    o.material = wasArray ? list : list[0];
  });
  upgraded.forEach((p, m) => m.dispose());
}

// Generic KiCad GLB restyle for the Boost and IoT boards: clearcoat soldermask,
// saturated blue relays, metallic pins and connectors, studio plastic finishes.
function restyleStudioModel(THREE, model) {
  const upgrade = (m) => {
    const p = new THREE.MeshPhysicalMaterial({
      name: m.name,
      color: m.color.clone(),
      roughness: m.roughness,
      metalness: m.metalness,
      emissive: m.emissive.clone(),
      emissiveIntensity: m.emissiveIntensity,
      transparent: m.transparent,
      opacity: m.opacity,
      alphaTest: m.alphaTest,
      side: m.side,
      depthWrite: m.depthWrite,
      vertexColors: m.vertexColors,
      flatShading: m.flatShading,
      polygonOffset: m.polygonOffset,
      polygonOffsetFactor: m.polygonOffsetFactor,
      polygonOffsetUnits: m.polygonOffsetUnits,
      envMapIntensity: 1.15,
    });
    // Note: Color stores linear components here (GLTFLoader linearizes base colors,
    // setHex below converts sRGB back to linear), so rules below work in linear light.
    const { r, g, b } = p.color;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const finish = (hex, props) => {
      p.color.setHex(hex);
      Object.assign(p, { roughness: 0.4, metalness: 0.05, clearcoat: 0.2 }, props);
      return p;
    };
    // These two GLBs export the soldermask as a translucent near-white overlay;
    // turn it into the same opaque glossy green mask used by the hero board.
    if (p.transparent && p.opacity < 1 && max - min < 0.12 && max > 0.6) {
      p.transparent = false;
      p.opacity = 1;
      p.depthWrite = true;
      p.polygonOffset = true;
      p.polygonOffsetFactor = -1;
      p.polygonOffsetUnits = -1;
      return finish(0x0c5a32, { roughness: 0.22, clearcoat: 0.85, clearcoatRoughness: 0.12 });
    }
    // FR4 board body already retinted by tuneKiCadMaterials to 0x0b4026 (linear).
    if (!p.transparent && r < 0.01 && g > 0.03 && g < 0.09 && b < 0.035) {
      return finish(0x0a3a22, { roughness: 0.42, metalness: 0.04, clearcoat: 0.3 });
    }
    // Gold / copper: pins, pads, antenna traces, metallic cans.
    if (r > 0.55 && g > 0.3 && g < 0.72 && b < 0.45 && r > g * 1.15 && g > b * 1.5) {
      return finish(0xe0aa45, { roughness: 0.18, metalness: 0.95, clearcoat: 0.1 });
    }
    // Black / charcoal plastics and IC packages.
    if (max < 0.075) {
      if (max > 0.03) return finish(0x262a2e, { roughness: 0.36, metalness: 0.2, clearcoat: 0.25 });
      if (g > r * 1.5 && g > b * 1.3) return finish(0x17402a, { roughness: 0.36, metalness: 0.05, clearcoat: 0.2 });
      return finish(0x17191c, { roughness: 0.33, metalness: 0.08, clearcoat: 0.3 });
    }
    // Neutral greys: whites, silver, mid greys.
    if (max - min < 0.075) {
      if (max > 0.85) return finish(0xf4f4ef, { roughness: 0.32, clearcoat: 0.3 });
      if (max > 0.5) return finish(0xb6bcc2, { roughness: 0.2, metalness: 0.9, clearcoat: 0.2 });
      if (max > 0.28) return finish(0x8f979d, { roughness: 0.26, metalness: 0.75, clearcoat: 0.15 });
      return finish(0x666e75, { roughness: 0.34, metalness: 0.5 });
    }
    // Blue: LEDs, relays, electrolytic sleeves, display modules.
    if (b > r * 1.2 && b > g * 1.1) {
      if (b > 0.7 && r > 0.3) return finish(0x1c64b6, { roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.18 });
      if (b > 0.3) return finish(0x0f54a4, { roughness: 0.28, clearcoat: 0.58, clearcoatRoughness: 0.16 });
      return finish(0x0b3f7d, { roughness: 0.3, clearcoat: 0.5 });
    }
    // Green: screw terminals, connectors, green housings.
    if (g > r * 1.4 && g > b * 1.2) {
      return finish(0x258a52, { roughness: 0.4, clearcoat: 0.25 });
    }
    // Red LEDs / red lenses.
    if (g < 0.06 && r > 0.3 && b < 0.08) {
      return finish(0xe01c12, { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 });
    }
    // Orange / copper windings and brown inductor cores.
    if (r > g * 1.6 && b < g && g < 0.3) {
      if (r > 0.4) return finish(0xd06a1c, { roughness: 0.28, metalness: 0.35, clearcoat: 0.45 });
      if (r > 0.15) return finish(0x8a4a24, { roughness: 0.34, metalness: 0.4, clearcoat: 0.25 });
      return finish(0x5a3a24, { roughness: 0.42, metalness: 0.1, clearcoat: 0.2 });
    }
    // Cream / ceramic capacitors and light plastic bodies.
    if (r > 0.55 && g > 0.5 && b > 0.4 && r - b > 0.035) {
      return finish(0xe8e2d2, { roughness: 0.42, metalness: 0.04, clearcoat: 0.25 });
    }
    // Warm tan: ferrite beads and ceramic parts.
    if (r > 0.3 && g > 0.25 && b > 0.18 && r >= g && g > b && max < 0.5) {
      return finish(0xcdbf9d, { roughness: 0.45, metalness: 0.04, clearcoat: 0.2 });
    }
    return finish(0x8a8f94, { roughness: 0.4, clearcoat: 0.15 });
  };
  const upgraded = new Map();
  model.traverse((o) => {
    if (!o.isMesh) return;
    const wasArray = Array.isArray(o.material);
    const list = (wasArray ? o.material : [o.material]).map((m) => {
      if (!upgraded.has(m)) upgraded.set(m, upgrade(m));
      return upgraded.get(m);
    });
    o.material = wasArray ? list : list[0];
  });
  upgraded.forEach((p, m) => m.dispose());
}

// Silkscreen for the hero board: the UGM crest as a white line sketch.
async function makeHeroDecalTexture(THREE, renderer) {
  const tex = await new THREE.TextureLoader().loadAsync("assets/images/logos/ugm-sketch.webp");
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

// Hero: a floating PCB model (GLB exported from KiCad) that tilts with the cursor,
// rotates on drag, and reveals component functions on hover.
function mountHeroModel(container) {
  const src = container.dataset.src;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hoverFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const label = container.querySelector(".hero-part-label");
  const hero = container.closest(".hero");

  loadHeroThree()
    .then(([THREE, { GLTFLoader }, { RoomEnvironment }]) =>
      new GLTFLoader().loadAsync(src).then((gltf) => ({ THREE, RoomEnvironment, model: gltf.scene }))
    )
    .then(async ({ THREE, RoomEnvironment, model }) => {
      tuneKiCadMaterials(model);
      tuneHeroModel(THREE, model);

      // Center the board and scale its longest side to 2 units
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const rawCenter = box.getCenter(new THREE.Vector3());
      model.position.sub(rawCenter);
      const pivot = new THREE.Group();
      pivot.add(model);
      pivot.scale.setScalar(2 / Math.max(size.x, size.y, size.z));

      // Red LED lenses: matte red materials in the KiCad export.
      const ledMats = [];
      model.traverse((o) => {
        if (!o.isMesh) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
          if (!m || !m.color || ledMats.includes(m)) return;
          const { r, g, b } = m.color;
          if (r > 0.3 && r > g * 2.8 && r > b * 2.8) {
            m.emissive = new THREE.Color(0xff2d00);
            m.emissiveIntensity = 0;
            m.needsUpdate = true;
            ledMats.push(m);
          }
        });
      });

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      const canvas = renderer.domElement;
      container.prepend(canvas);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
      scene.environmentIntensity = 1.3;
      const key = new THREE.DirectionalLight(0xfff6e8, 2.4);
      key.position.set(3, 5, 4);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xbfe4ff, 0.9);
      fill.position.set(-3.5, 2.4, 3);
      scene.add(fill);
      const rim = new THREE.DirectionalLight(0xa8ffb9, 1.35);
      rim.position.set(-3, 2, -3);
      scene.add(rim);
      const bounce = new THREE.DirectionalLight(0xffe6c0, 0.45);
      bounce.position.set(1, -2, 2);
      scene.add(bounce);

      // Silkscreen crest on the empty lower-right corner of the board.
      const decalTex = await makeHeroDecalTexture(THREE, renderer);
      const decal = new THREE.Mesh(
        new THREE.PlaneGeometry(0.0165, 0.0165),
        new THREE.MeshPhysicalMaterial({
          map: decalTex,
          transparent: true,
          roughness: 0.48,
          metalness: 0,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
          envMapIntensity: 0.8,
        })
      );
      decal.rotation.x = -Math.PI / 2;
      decal.position.set(0.1612, 0.00185, 0.0875);
      decal.renderOrder = 2;
      model.add(decal);
      scene.add(pivot);

      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 2.6, 3.4);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld(true);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = canvas;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      new ResizeObserver(resize).observe(container);
      resize();

      // Interaction state: persistent drag rotation + eased cursor tilt.
      const spin = { x: 0, y: 0 };
      const cursor = { x: 0, y: 0, tx: 0, ty: 0 };
      let rotX = 0;
      let rotY = 0;
      let drag = null;
      let hoverClient = null;
      let hovered = null;
      let ledLevel = 0;

      const setCursorTilt = (e) => {
        if (e.pointerType === "touch") return;
        const r = container.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = (e.clientX - (r.left + r.width / 2)) / (r.width * 0.5);
        const ny = (e.clientY - (r.top + r.height / 2)) / (r.height * 0.5);
        cursor.tx = Math.max(-1.3, Math.min(1.3, nx));
        cursor.ty = Math.max(-1.3, Math.min(1.3, ny));
      };
      if (hero && hoverFine) {
        hero.addEventListener("pointermove", (e) => {
          if (e.pointerType !== "mouse") return;
          setCursorTilt(e);
        }, { passive: true });
        hero.addEventListener("pointerleave", () => { cursor.tx = 0; cursor.ty = 0; }, { passive: true });
      }
      container.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        setCursorTilt(e);
        hoverClient = { x: e.clientX, y: e.clientY };
      }, { passive: true });
      container.addEventListener("pointerleave", () => { hoverClient = null; }, { passive: true });

      const kick = () => {
        if (reduceMotion && !raf && visible && !document.hidden) {
          lastFrame = 0;
          raf = requestAnimationFrame(tick);
        }
      };
      const startDrag = (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, rx: spin.x, ry: spin.y };
        container.classList.add("is-dragging");
        hoverClient = null;
        try { canvas.setPointerCapture(e.pointerId); } catch {}
        kick();
      };
      const moveDrag = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.sx;
        const dy = e.clientY - drag.sy;
        spin.y = drag.ry + dx * 0.0085;
        spin.x = Math.max(-1.15, Math.min(1.15, drag.rx + dy * 0.0085));
        kick();
      };
      const endDrag = (e) => {
        if (!drag || (e && e.pointerId !== drag.id)) return;
        drag = null;
        container.classList.remove("is-dragging");
        if (e && e.pointerId !== undefined) {
          try { canvas.releasePointerCapture(e.pointerId); } catch {}
        }
        hoverClient = null;
      };
      canvas.addEventListener("pointerdown", startDrag);
      canvas.addEventListener("pointermove", (e) => {
        if (drag && e.pointerId === drag.id) { moveDrag(e); return; }
        if (e.pointerType === "touch") return;
        hoverClient = { x: e.clientX, y: e.clientY };
        setCursorTilt(e);
      }, { passive: true });
      canvas.addEventListener("pointerup", endDrag);
      canvas.addEventListener("pointercancel", endDrag);
      canvas.addEventListener("lostpointercapture", endDrag);

      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const hitPoint = new THREE.Vector3();
      const corner = new THREE.Vector3();
      const classifyPart = (p) => {
        // Relay bank (four blue cubes) on the left half of the board.
        if (p.x >= -0.036 && p.x <= 0.018 && p.z >= -0.043 && p.z <= 0.043 && p.y > 0.001) {
          return { type: "relay", key: "relay", text: "4-channel relay · switches external loads up to 10 A" };
        }
        // ATmega328P DIP-28 on the right side of the board.
        if (p.x >= 0.004 && p.x <= 0.03 && p.z >= -0.041 && p.z <= 0.025 && p.y > -0.009) {
          return { type: "atmega", key: "atmega", text: "ATmega328P · 8-bit MCU running the control firmware" };
        }
        return null;
      };

      const clock = new THREE.Clock();
      let visible = true;
      let raf = 0;
      let lastFrame = 0;
      function tick() {
        raf = 0;
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        const now = performance.now();
        const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 1 / 60;
        lastFrame = now;
        const smooth = 1 - Math.pow(0.001, dt);
        cursor.x += (cursor.tx - cursor.x) * smooth;
        cursor.y += (cursor.ty - cursor.y) * smooth;

        const tiltY = reduceMotion || !hoverFine ? 0 : cursor.x * 0.55;
        const tiltX = reduceMotion || !hoverFine ? 0 : cursor.y * 0.32;
        const idleY = reduceMotion ? 0 : Math.sin(t / 4.5) * 0.035;
        rotY += (spin.y + tiltY + idleY - rotY) * smooth;
        rotX += (spin.x + tiltX + (reduceMotion ? 0 : Math.sin(t / 6) * 0.02) - rotX) * smooth;
        pivot.rotation.y = rotY;
        pivot.rotation.x = rotX;
        pivot.rotation.z = reduceMotion ? 0 : Math.sin(t / 7) * 0.018;
        pivot.position.y = reduceMotion ? 0 : Math.sin(t * 1.1) * 0.04;
        scene.updateMatrixWorld(true);

        // Zoom out just enough that no corner of the board leaves the canvas
        let reach = 0;
        for (let i = 0; i < 8; i++) {
          corner.set(i & 1 ? 0.5 : -0.5, i & 2 ? 0.5 : -0.5, i & 4 ? 0.5 : -0.5).multiply(size).applyMatrix4(pivot.matrixWorld).project(camera);
          reach = Math.max(reach, Math.abs(corner.x), Math.abs(corner.y));
        }
        camera.zoom = Math.min(1, 0.96 / (reach / camera.zoom));
        camera.updateProjectionMatrix();

        // Hover picking for component labels (mouse/pen hover only, never touch).
        let nextHover = null;
        if (hoverClient && !drag && hoverFine) {
          const rect = canvas.getBoundingClientRect();
          if (
            hoverClient.x >= rect.left && hoverClient.x <= rect.right &&
            hoverClient.y >= rect.top && hoverClient.y <= rect.bottom
          ) {
            ndc.x = ((hoverClient.x - rect.left) / rect.width) * 2 - 1;
            ndc.y = -((hoverClient.y - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(ndc, camera);
            const hits = raycaster.intersectObject(model, true);
            if (hits.length) {
              hitPoint.copy(hits[0].point);
              model.worldToLocal(hitPoint);
              hitPoint.sub(rawCenter);
              nextHover = classifyPart(hitPoint);
            }
          }
        }
        const prevKey = hovered && hovered.key;
        const nextKey = nextHover && nextHover.key;
        if (prevKey !== nextKey) {
          hovered = nextHover;
          if (label) {
            if (hovered) {
              label.textContent = hovered.text;
              label.classList.add("is-visible");
            } else {
              label.classList.remove("is-visible");
            }
          }
        }
        if (hovered && label && hoverClient) {
          const rect = container.getBoundingClientRect();
          const lx = Math.max(82, Math.min(rect.width - 82, hoverClient.x - rect.left));
          const ly = Math.max(60, Math.min(rect.height - 46, hoverClient.y - rect.top - 18));
          label.style.left = lx.toFixed(1) + "px";
          label.style.top = ly.toFixed(1) + "px";
        }

        const ledTarget = hovered && hovered.type === "relay" ? 1.8 : 0;
        ledLevel += (ledTarget - ledLevel) * Math.min(1, dt * 12);
        ledMats.forEach((m) => { m.emissiveIntensity = ledLevel; });

        renderer.render(scene, camera);
        if (!reduceMotion) raf = requestAnimationFrame(tick);
      }
      const startTick = () => {
        if (!raf && visible && !document.hidden) {
          lastFrame = 0;
          raf = requestAnimationFrame(tick);
        }
      };
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) startTick();
      }).observe(container);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && visible) startTick();
      }, { passive: true });
      startTick();
      container.classList.add("is-ready");
    })
    .catch((err) => {
      console.error(err);
      container.classList.add("is-failed");
    });
}

// Renders an STL file into `frame`. Returns a cleanup function.
function mountSTL(frame, src) {
  let disposed = false;
  let stop = () => {};
  const status = el("div", "viewer-status", "Loading 3D model…");
  frame.append(status);

  loadSTLThree()
    .then(([THREE, { STLLoader }, { OrbitControls }]) =>
      new STLLoader().loadAsync(src).then((geo) => ({ THREE, OrbitControls, geo }))
    )
    .then(({ THREE, OrbitControls, geo }) => {
      if (disposed) { geo.dispose(); return; }
      geo.computeVertexNormals();
      geo.center();
      geo.computeBoundingBox();
      const size = geo.boundingBox.getSize(new THREE.Vector3()).length();

      const scene = new THREE.Scene();
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.5, metalness: 0.1 })
      );
      scene.add(mesh);
      scene.add(new THREE.HemisphereLight(0xffffff, 0x0c0e10, 1.4));
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(1, 2, 1.5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xf5a524, 0.8);
      rim.position.set(-2, -1, -1.5);
      scene.add(rim);

      // Back the camera off until the model's bounding sphere fits the vertical field of view
      const fov = 35;
      const fitDistance = (size / 2) / Math.sin((fov / 2) * Math.PI / 180) * 1.05;
      const camera = new THREE.PerspectiveCamera(fov, 4 / 3, size / 100, size * 10);
      camera.position.set(1, 0.75, 1).normalize().multiplyScalar(fitDistance);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      frame.append(renderer.domElement);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.enableZoom = false; // keep the mouse wheel for page scrolling
      controls.enablePan = false;
      controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      controls.autoRotateSpeed = 1.5;
      renderer.domElement.style.touchAction = "pan-y"; // let phones still scroll the page

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = frame;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(frame);
      resize();

      // Only animate while the viewer is on screen
      let visible = true;
      let raf = 0;
      const tick = () => {
        raf = 0;
        if (!visible || disposed) return;
        controls.update();
        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) tick();
      });
      io.observe(frame);
      tick();

      status.textContent = "Drag to rotate";
      status.classList.add("is-hint");

      stop = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        controls.dispose();
        geo.dispose();
        mesh.material.dispose();
        renderer.dispose();
      };
    })
    .catch((err) => {
      console.error(err);
      if (disposed) return;
      status.textContent = "3D preview unavailable. ";
      const a = el("a", null, "Download STL");
      a.href = src;
      a.download = "";
      status.append(a);
    });

  return () => { disposed = true; stop(); };
}

// Interactive single-board KiCad 3D viewer (GLB): one GLB per tab keeps WebGL smooth.
function mountPCBViewer(frame, boards) {
  let disposed = false;
  let stop = () => {};
  const status = el("div", "viewer-status", "Loading PCB 3D…");
  frame.append(status);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const boardNames = boards.map((b) => b.name).join(" + ");
  const statusHint = boards.length === 1
    ? `Drag to rotate · ${boards[0].name} PCB 3D`
    : `Drag to rotate · ${boardNames} PCBs`;

  const disposeObject = (model) => model.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    }
  });

  loadBoardThree()
    .then(async ([THREE, { GLTFLoader }, { RoomEnvironment }, { OrbitControls }]) => {
      const loader = new GLTFLoader();
      const loaded = await Promise.all(boards.map(async (b) => ({
        ...b,
        model: (await loader.loadAsync(b.src)).scene,
      })));
      return { THREE, RoomEnvironment, OrbitControls, loaded };
    })
    .then(({ THREE, RoomEnvironment, OrbitControls, loaded }) => {
      if (disposed) {
        loaded.forEach((b) => disposeObject(b.model));
        return;
      }
      const single = loaded.length === 1;
      const renderer = new THREE.WebGLRenderer({
        antialias: window.devicePixelRatio <= 1.5,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      frame.append(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 1.3;
      pmrem.dispose();

      const key = new THREE.DirectionalLight(0xfff6e8, 2.4);
      key.position.set(2.6, 5, 4);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xa8ffb9, 1.35);
      rim.position.set(-3, 2, -3);
      scene.add(rim);
      const fill = new THREE.DirectionalLight(0xbfe4ff, 0.9);
      fill.position.set(-3, 2.4, 3);
      scene.add(fill);
      const bounce = new THREE.DirectionalLight(0xffe6c0, 0.45);
      bounce.position.set(1, -2, 2);
      scene.add(bounce);

      const root = new THREE.Group();
      scene.add(root);
      const scale = single ? 2.2 : 1.85;
      const gap = 0.14;
      const prepared = loaded.map((b) => {
        const model = b.model;
        tuneKiCadMaterials(model);
        restyleStudioModel(THREE, model);
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        model.position.sub(box.getCenter(new THREE.Vector3()));
        const holder = new THREE.Group();
        holder.add(model);
        holder.scale.setScalar(scale / Math.max(size.x, size.y, size.z));
        if (b.flipX) holder.rotation.x = Math.PI; // Boost KiCad PCB is stored bottom-up
        return holder;
      });
      prepared.forEach((holder, i) => {
        holder.position.x = (i - (prepared.length - 1) / 2) * (scale + gap);
        root.add(holder);
      });
      root.rotation.y = single ? -0.12 : 0.08;

      const camera = new THREE.PerspectiveCamera(32, 4 / 3, 0.1, 100);
      if (single) camera.position.set(0, 2.5, 3.5);
      else camera.position.set(0, 2.9, 5.2);
      camera.lookAt(0, 0, 0);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0, 0);
      controls.enableDamping = true;
      controls.enableZoom = false; // keep the mouse wheel for page scrolling
      controls.enablePan = false;
      controls.rotateSpeed = 0.8;
      controls.minPolarAngle = Math.PI * 0.14;
      controls.maxPolarAngle = Math.PI * 0.86;
      controls.autoRotate = !reduceMotion;
      controls.autoRotateSpeed = single ? 1.0 : 0.85;
      controls.update();
      renderer.domElement.style.touchAction = "pan-y";
      renderer.domElement.setAttribute("aria-label", `Interactive 3D ${single ? `${boards[0].name} PCB` : `${boardNames} PCBs`}. Drag to rotate.`);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = frame;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(frame);
      resize();

      let visible = true;
      let raf = 0;
      const tick = () => {
        raf = 0;
        if (!visible || disposed) return;
        controls.update();
        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) tick();
      });
      io.observe(frame);
      tick();

      status.textContent = statusHint;
      status.classList.add("is-hint");

      stop = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        controls.dispose();
        disposeObject(root);
        envRT.dispose();
        renderer.dispose();
      };
    })
    .catch((err) => {
      console.error(err);
      if (disposed) return;
      status.textContent = "3D preview unavailable.";
    });

  return () => { disposed = true; stop(); };
}

/* ---------- Balancing Birotor interactive lab ---------- */
// Plant + PID law ported from Balancing-Birotor-main/app/sim_backend.py, which
// matches the ESP32 firmware (esp32_pid). Sliders and presets use the gains from
// data/birotor-presets.json (dependent form: Ki = Kp / Ti, Kd = Kp * Td).
const BIRO = {
  L: 0.25, J0: 0.0140, b: 0.033, k: -0.05, kNegExtra: -0.04, c0: 0.013,
  turb: 0.006, tau: 0.16, delay: 0.05, escDt: 0.02, KF: 0.1241, F0: 0.316,
  Fmin: 8.0, Fmax: 15.0, slew: 40.0, izone: 6.0, iout: 0.5,
  stopDeg: 33, dt: 0.005, noise: 0.15,
};

function biroThrust(pct) {
  return pct >= BIRO.Fmin ? Math.max(0, BIRO.KF * pct - BIRO.F0) : 0;
}

// Small seeded PRNG + Box-Muller normal, so every reset replays the same noise
function biroRng(seed) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let spare = null;
  return (std) => {
    if (spare !== null) {
      const z = spare;
      spare = null;
      return z * std;
    }
    let u = 0;
    while (u === 0) u = rand();
    const v = rand();
    const mag = Math.sqrt(-2 * Math.log(u));
    spare = mag * Math.sin(2 * Math.PI * v);
    return mag * Math.cos(2 * Math.PI * v) * std;
  };
}

class BirotorSim {
  constructor() {
    this.kp = 3.0; this.ki = 2.0; this.kd = 1.0;
    this.sp = 0;
    this.loadM = 0; this.loadX = 0.10;
    this.seed = 42;
    this.reset();
  }
  reset() {
    const p = BIRO;
    this.normal = biroRng(this.seed);
    this.t = 0; this.th = 0; this.w = 0;
    this.bias = 0.5 * (p.Fmin + p.Fmax);
    this.thrL = this.thrR = this.bias;
    this.escL = this.escR = this.bias;
    this.F1 = this.F2 = biroThrust(this.bias);
    this.escT = 0; this.td = 0; this.tdT = 0;
    const nd = Math.max(1, Math.round(p.delay / p.dt));
    this.hist = Array.from({ length: nd }, () => [this.bias, this.bias]);
    this.I = 0; this.prevMeas = 0; this.meas = 0; this.u = 0;
    this.pTerm = 0; this.iTerm = 0; this.dTerm = 0;
  }
  setGains(kp, ki, kd) { this.kp = kp; this.ki = ki; this.kd = kd; }
  setSetpoint(deg) { this.sp = deg; }
  applyImpulse(dw = 2.5) { this.w += dw; }
  get thetaDeg() { return (this.th * 180) / Math.PI; }
  step() {
    const p = BIRO, dt = p.dt;
    this.meas = this.thetaDeg + this.normal(p.noise);
    const rate = (this.w * 180) / Math.PI + this.normal(p.noise * 10);
    const err = this.sp - this.meas;
    this.pTerm = this.kp * err;
    this.dTerm = -this.kd * rate;
    const uRaw = this.pTerm + this.I + this.dTerm;
    const u = Math.max(-100, Math.min(100, uRaw));
    if (u === uRaw || uRaw * err < 0) {
      const rateI = Math.abs(err) < p.izone ? 1.0 : p.iout;
      this.I += rateI * this.ki * err * dt;
    }
    this.I = Math.max(-100, Math.min(100, this.I));
    this.iTerm = this.I;
    this.u = u;
    const R = 0.5 * (p.Fmax - p.Fmin);
    const d = (u / 100) * R;
    const stp = p.slew * dt;
    this.thrL += Math.max(-stp, Math.min(stp, this.bias - d - this.thrL));
    this.thrR += Math.max(-stp, Math.min(stp, this.bias + d - this.thrR));
    this.thrL = Math.max(0, Math.min(p.Fmax, this.thrL));
    this.thrR = Math.max(0, Math.min(p.Fmax, this.thrR));
    this.hist.push([this.thrL, this.thrR]);
    const [cmdL, cmdR] = this.hist.shift();
    this.escT += dt;
    if (this.escT >= p.escDt) {
      this.escT = 0;
      this.escL = cmdL; this.escR = cmdR;
    }
    this.F1 += (biroThrust(this.escL) - this.F1) * dt / p.tau;
    this.F2 += (biroThrust(this.escR) - this.F2) * dt / p.tau;
    this.tdT += dt;
    if (this.tdT >= 0.05) {
      this.tdT = 0;
      this.td = this.normal(p.turb);
    }
    const m = this.loadM, x = this.loadX;
    const J = p.J0 + m * x * x;
    const k = p.k + (this.th < 0 ? p.kNegExtra : 0);
    const tauMotor = p.L * (this.F2 - this.F1);
    const tauLoad = m * 9.81 * x * Math.cos(this.th);
    const acc = (tauMotor + tauLoad + p.c0 + this.td - p.b * this.w - k * this.th) / J;
    this.w += acc * dt;
    this.th += this.w * dt;
    const stop = (p.stopDeg * Math.PI) / 180;
    if (Math.abs(this.th) > stop) {
      this.th = Math.sign(this.th) * stop;
      this.w = 0;
    }
    this.prevMeas = this.meas;
    this.t += dt;
  }
}

// Three.js model of the rig, rebuilt from viewer3d/BalancingPropellerIMU/ModelIMU.pde
function mountBirotorScene(stage) {
  return loadBirotorThree().then(([THREE, { OrbitControls }]) => {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x0c0e10, 1.3));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(280, 420, 520);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x2dd4bf, 1.6);
    rim.position.set(-420, 120, -300);
    scene.add(rim);
    const amber = new THREE.DirectionalLight(0xf5a524, 0.9);
    amber.position.set(320, -80, 260);
    scene.add(amber);

    const mats = {
      wood: new THREE.MeshStandardMaterial({ color: 0xa0693a, roughness: 0.85, metalness: 0.02 }),
      tower: new THREE.MeshStandardMaterial({ color: 0x3a3e46, roughness: 0.6, metalness: 0.35 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x34383f, roughness: 0.55, metalness: 0.45 }),
      beam: new THREE.MeshStandardMaterial({ color: 0x2e3239, roughness: 0.5, metalness: 0.4 }),
      hub: new THREE.MeshStandardMaterial({ color: 0x424750, roughness: 0.5, metalness: 0.45 }),
      silver: new THREE.MeshStandardMaterial({ color: 0xd6dbe4, roughness: 0.3, metalness: 0.85 }),
      yellow: new THREE.MeshStandardMaterial({ color: 0xf0c419, roughness: 0.45, metalness: 0.15 }),
      blade: new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.45, metalness: 0.2 }),
      tip: new THREE.MeshStandardMaterial({ color: 0xf5cd1e, roughness: 0.4, metalness: 0.1 }),
      pcb: new THREE.MeshStandardMaterial({ color: 0x1e4fa3, roughness: 0.5, metalness: 0.15 }),
      chip: new THREE.MeshStandardMaterial({ color: 0x16181b, roughness: 0.6 }),
      wire: new THREE.MeshStandardMaterial({ color: 0x2550c8, roughness: 0.5 }),
    };
    const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      return m;
    };
    const cyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z);
      return m;
    };

    // Base + twin tower plates (pivot sits at the origin, y up)
    const world = new THREE.Group();
    scene.add(world);
    world.add(box(480, 20, 130, mats.wood, 0, -175, 0));
    const towerShape = new THREE.Shape();
    const hw = 37.5, hh = 90, ch = 16;
    towerShape.moveTo(-hw, -hh); towerShape.lineTo(hw, -hh);
    towerShape.lineTo(hw, hh - ch); towerShape.lineTo(hw - ch, hh);
    towerShape.lineTo(-hw + ch, hh); towerShape.lineTo(-hw, hh - ch);
    towerShape.closePath();
    const towerGeo = new THREE.ExtrudeGeometry(towerShape, { depth: 8, bevelEnabled: false });
    towerGeo.translate(0, 0, -4);
    for (const z of [-24, 24]) {
      const plate = new THREE.Mesh(towerGeo, mats.tower);
      plate.position.set(0, -80, z);
      world.add(plate);
    }
    world.add(box(65, 12, 40, mats.dark, 0, -115, 0));
    world.add(box(65, 12, 40, mats.dark, 0, -160, 0));

    // Axle along Z
    const axle = cyl(5, 5, 62, 16, mats.silver);
    axle.rotation.x = Math.PI / 2;
    world.add(axle);

    // Protractor arc + setpoint (amber) / actual angle (cyan) needles
    const prot = new THREE.Group();
    prot.position.set(0, 0, 30);
    const arcPts = [];
    for (let d = -33; d <= 33; d += 1) {
      const r = (d * Math.PI) / 180;
      arcPts.push(new THREE.Vector3(Math.sin(r) * 100, Math.cos(r) * 100, 0));
    }
    prot.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(arcPts),
      new THREE.LineBasicMaterial({ color: 0xc8d2e1, transparent: true, opacity: 0.4 })
    ));
    const tickPts = [];
    for (let d = -30; d <= 30; d += 15) {
      const r = (d * Math.PI) / 180;
      tickPts.push(
        new THREE.Vector3(Math.sin(r) * 94, Math.cos(r) * 94, 0),
        new THREE.Vector3(Math.sin(r) * 106, Math.cos(r) * 106, 0)
      );
    }
    prot.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(tickPts),
      new THREE.LineBasicMaterial({ color: 0xdce6f5, transparent: true, opacity: 0.6 })
    ));
    const makeNeedle = (color, width, length, opacity) => {
      const g = new THREE.Group();
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, length, 1.6),
        new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity })
      );
      mesh.position.y = length / 2;
      g.add(mesh);
      return g;
    };
    const spNeedle = makeNeedle(0xf5a524, 2, 108, 0.9);
    const curNeedle = makeNeedle(0x2de2ff, 2.6, 112, 1);
    const hubDot = new THREE.Mesh(new THREE.SphereGeometry(3.4, 12, 12), new THREE.MeshBasicMaterial({ color: 0x2de2ff }));
    prot.add(spNeedle, curNeedle, hubDot);
    world.add(prot);

    // Beam (rotates with theta: positive = right side rises)
    const beamGroup = new THREE.Group();
    world.add(beamGroup);
    beamGroup.add(box(432, 12, 26, mats.beam));
    beamGroup.add(box(36, 16, 32, mats.hub));
    // IMU GY-521 on the hub
    beamGroup.add(box(22, 2, 16, mats.pcb, 0, 11, 0));
    beamGroup.add(box(7, 2.4, 7, mats.chip, 0, 13.2, 0));
    const led = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 10), new THREE.MeshBasicMaterial({ color: 0x3cff78 }));
    led.position.set(8, 14, 5);
    beamGroup.add(led);
    // ESCs + wires
    beamGroup.add(box(36, 8, 18, mats.yellow, -104, 11, 0));
    beamGroup.add(box(36, 8, 18, mats.yellow, 108, 11, 0));
    for (const [x0, x1, dir] of [[-104, -200, -1], [108, 200, 1]]) {
      const startX = x0 + dir * 18, endX = x1 - dir * 16;
      const len = Math.abs(endX - startX), mid = (startX + endX) / 2;
      beamGroup.add(box(len, 1.4, 1.4, mats.wire, mid, 8, 4));
      beamGroup.add(box(len, 1.4, 1.4, mats.wire, mid, 8, -4));
    }

    // Motors + propellers + thrust arrows
    const ARROW_MAX = 2.0; // N mapped to full arrow length
    const makeMotor = (side) => {
      const g = new THREE.Group();
      g.position.set(side * 200, 6, 0);
      g.add(box(30, 4, 30, mats.dark));
      g.add(cyl(13, 13, 22, 20, mats.silver, 0, 14, 0));
      g.add(cyl(4, 5, 8, 14, mats.silver, 0, 28, 0));
      const spinner = new THREE.Mesh(new THREE.SphereGeometry(4.5, 12, 12), mats.silver);
      spinner.position.set(0, 32, 0);
      g.add(spinner);

      const prop = new THREE.Group();
      prop.position.y = 26.5;
      const discOuterMat = new THREE.MeshBasicMaterial({ color: 0xf5cd1e, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
      const discInnerMat = new THREE.MeshBasicMaterial({ color: 0x181a1f, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
      const discOuter = new THREE.Mesh(new THREE.CircleGeometry(101.6, 48), discOuterMat);
      discOuter.rotation.x = -Math.PI / 2;
      discOuter.position.y = 0.2;
      const discInner = new THREE.Mesh(new THREE.CircleGeometry(81.3, 40), discInnerMat);
      discInner.rotation.x = -Math.PI / 2;
      discInner.position.y = 0.4;
      prop.add(discOuter, discInner);

      const blades = new THREE.Group();
      for (let k = 0; k < 2; k++) {
        const b = new THREE.Group();
        b.rotation.y = k ? Math.PI : 0;
        b.add(box(74, 1.8, 10, mats.blade, 42, 0, 0));
        b.add(box(23, 1.6, 6.5, mats.tip, 90.5, 0, 0));
        blades.add(b);
      }
      blades.add(cyl(6, 6, 4, 16, mats.dark));
      prop.add(blades);
      g.add(prop);

      const arrowMat = new THREE.MeshBasicMaterial({ color: 0x2ed0ff, transparent: true, opacity: 0.95 });
      const arrow = new THREE.Group();
      arrow.position.y = 38;
      const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1, 10), arrowMat);
      const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(6, 14, 12), arrowMat);
      arrow.add(arrowShaft, arrowHead);
      g.add(arrow);
      // Motors belong to the moving beam, just like the Processing reference
      // model. Keeping them on world made the beam rotate underneath them.
      beamGroup.add(g);

      const sign = side < 0 ? -1 : 1;
      return {
        group: g,
        update(thrust, propDeg) {
          const f = Math.max(0, thrust);
          const t = Math.min(1, f / ARROW_MAX);
          blades.rotation.y = (sign * propDeg * Math.PI) / 180;
          discOuterMat.opacity = 0.06 + 0.3 * t;
          discInnerMat.opacity = 0.22 + 0.28 * t;
          const h = 14 + t * 105;
          arrowShaft.scale.y = h;
          arrowShaft.position.y = h / 2;
          arrowHead.position.y = h + 7;
          arrowMat.color.setRGB(0.18 + 0.82 * t, 0.84 - 0.29 * t, 1.0 - 0.84 * t, THREE.SRGBColorSpace);
        },
      };
    };
    const motorL = makeMotor(-1);
    const motorR = makeMotor(1);
    const target = { theta: 0, sp: 0, f1: 0, f2: 0, prop1: 0, prop2: 0 };
    const visual = { theta: 0, sp: 0, f1: 0, f2: 0 };

    const renderer = new THREE.WebGLRenderer({
      antialias: window.devicePixelRatio <= 1.5,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.touchAction = "pan-y";
    stage.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(32, 4 / 3, 10, 5000);
    camera.position.set(340, 190, 800);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -35, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = false; // keep page scroll
    controls.enablePan = false;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.rotateSpeed = 0.8;
    controls.update();

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = stage;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(stage);
    resize();

    return {
      update(sim, prop1, prop2) {
        target.theta = sim.th;
        target.sp = (sim.sp * Math.PI) / 180;
        target.f1 = sim.F1;
        target.f2 = sim.F2;
        target.prop1 = prop1;
        target.prop2 = prop2;
      },
      render() {
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - (this.lastRender || now)) / 1000));
        this.lastRender = now;
        const k = 1 - Math.exp(-dt * 18);
        visual.theta += (target.theta - visual.theta) * k;
        visual.sp += (target.sp - visual.sp) * k;
        visual.f1 += (target.f1 - visual.f1) * k;
        visual.f2 += (target.f2 - visual.f2) * k;
        beamGroup.rotation.z = visual.theta;
        curNeedle.rotation.z = -visual.theta;
        spNeedle.rotation.z = -visual.sp;
        motorL.update(visual.f1, target.prop1);
        motorR.update(visual.f2, target.prop2);
        controls.update();
        renderer.render(scene, camera);
      },
      dispose() {
        controls.dispose();
        renderer.dispose();
      },
    };
  });
}

function createBirotorLab(presetsData) {
  const sim = new BirotorSim();
  const fmt = (v, d = 2) => `${v >= 0 ? "+" : ""}${v.toFixed(d)}`;
  const round2 = (v) => Math.round(v * 100) / 100;
  const root = el("div", "biro");

  /* ----- Stage (3D) ----- */
  const stage = el("div", "visual-frame is-3d biro-stage");
  const loading = el("div", "biro-loading", "Loading 3D model…");
  const hud = el("div", "biro-hud");
  hud.innerHTML = "<i></i><span>Live sim · 200 Hz</span>";
  const hint = el("div", "biro-hint", "Drag to rotate 3D");
  stage.append(loading, hud, hint);

  /* ----- Control panel ----- */
  const panel = el("div", "biro-panel");
  const head = el("div", "biro-head");
  const titleWrap = el("div");
  titleWrap.append(el("div", "biro-title", "PID Controller Lab"), el("div", "biro-sub", "Kp · Ki · Kd sliders drive the live rig"));
  const derived = el("div", "biro-derived", "");
  head.append(titleWrap, derived);
  panel.append(head);

  const presets = presetsData && Array.isArray(presetsData.presets) && presetsData.presets.length
    ? presetsData.presets
    : [{ name: "default", kp: 3.0, ti: 1.5, td: 0.3333 }];
  const defaultName = (presetsData && presetsData.default) || presets[0].name;

  const presetWrap = el("div", "biro-presets");
  const presetBtns = [];
  presets.forEach((p) => {
    const btn = el("button", "biro-preset glass-touch glass-touch-rel glass-touch-ring", p.name);
    btn.type = "button";
    btn.title = `${p.name}: Kp ${p.kp} · Ti ${p.ti} s · Td ${p.td} s (Ki ${(p.kp / p.ti).toFixed(2)} · Kd ${(p.kp * p.td).toFixed(2)})`;
    btn.addEventListener("click", () => applyPreset(p));
    presetWrap.append(btn);
    presetBtns.push([btn, p]);
  });
  panel.append(presetWrap);

  // Kp / Ki / Kd sliders (ranges match firmware limits: Kp ≤ 5, Ki ≤ 3, Kd ≤ 1.5)
  const gains = { kp: 3.0, ki: 2.0, kd: 1.0 };
  const makeSlider = (label, min, max, step) => {
    const row = el("div", "biro-slider");
    const lab = el("label", null, label);
    const input = el("input");
    input.type = "range";
    input.min = min; input.max = max; input.step = step; input.value = "0";
    input.setAttribute("aria-label", `${label} gain`);
    const out = el("output", null, "0.00");
    row.append(lab, input, out);
    return { row, input, out };
  };
  const sKp = makeSlider("Kp", 0, 5, 0.01);
  const sKi = makeSlider("Ki", 0, 3, 0.01);
  const sKd = makeSlider("Kd", 0, 1.5, 0.01);
  const sliders = el("div", "biro-sliders");
  sliders.append(sKp.row, sKi.row, sKd.row);
  panel.append(sliders);

  const paintSlider = (s) => {
    const { input, out } = s;
    const v = Number(input.value);
    const pct = ((v - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
    input.style.setProperty("--p", `${pct}%`);
    out.textContent = v.toFixed(2);
  };
  const syncDerived = () => {
    const { kp, ki, kd } = gains;
    const ti = ki > 0.0001 ? kp / ki : Infinity;
    const td = kp > 0.0001 ? kd / kp : 0;
    derived.textContent = `Ti ${ti === Infinity ? "∞" : `${ti.toFixed(2)} s`} · Td ${td.toFixed(3)} s`;
  };
  const setActivePreset = (p) => {
    presetBtns.forEach(([btn, pr]) => btn.setAttribute("aria-pressed", String(pr === p)));
  };
  const setSlider = (s, v) => { s.input.value = String(v); paintSlider(s); };
  function applyPreset(p) {
    const kp = Math.min(5, Math.max(0, p.kp));
    const ki = p.ti ? Math.min(3, Math.max(0, p.kp / p.ti)) : 0;
    const kd = Math.min(1.5, Math.max(0, p.kp * p.td));
    gains.kp = round2(kp); gains.ki = round2(ki); gains.kd = round2(kd);
    setSlider(sKp, gains.kp); setSlider(sKi, gains.ki); setSlider(sKd, gains.kd);
    sim.setGains(gains.kp, gains.ki, gains.kd);
    setActivePreset(p);
    syncDerived();
  }
  const onSliderInput = () => {
    gains.kp = Number(sKp.input.value);
    gains.ki = Number(sKi.input.value);
    gains.kd = Number(sKd.input.value);
    [sKp, sKi, sKd].forEach(paintSlider);
    sim.setGains(gains.kp, gains.ki, gains.kd);
    setActivePreset(null);
    syncDerived();
  };
  [sKp, sKi, sKd].forEach((s) => s.input.addEventListener("input", onSliderInput));

  // Actions: setpoint steps, impulse, reset
  const actions = el("div", "biro-actions");
  const spGroup = el("div", "biro-seg");
  spGroup.append(el("span", "biro-seg-label", "Setpoint"));
  const spButtons = [-10, 0, 10].map((deg) => {
    const btn = el("button", "biro-seg-btn", `${deg > 0 ? "+" : deg < 0 ? "−" : ""}${Math.abs(deg)}°`);
    btn.type = "button";
    btn.setAttribute("aria-pressed", String(deg === 0));
    btn.addEventListener("click", () => setSetpoint(deg));
    spGroup.append(btn);
    return [btn, deg];
  });
  const bImpulse = el("button", "biro-btn is-accent", "Impulse");
  bImpulse.type = "button";
  bImpulse.title = "Apply a disturbance impulse to the beam (+2.5 rad/s)";
  bImpulse.addEventListener("click", () => sim.applyImpulse(2.5));
  const bReset = el("button", "biro-btn", "Reset");
  bReset.type = "button";
  bReset.addEventListener("click", resetAll);
  actions.append(spGroup, bImpulse, bReset);
  panel.append(actions);

  function setSetpoint(deg) {
    sim.setSetpoint(deg);
    spButtons.forEach(([btn, v]) => btn.setAttribute("aria-pressed", String(v === deg)));
  }

  /* ----- Readouts ----- */
  const makeReadout = (label, cls) => {
    const box = el("div", `biro-ro${cls ? ` ${cls}` : ""}`);
    const val = el("strong", null, "");
    box.append(el("span", null, label), val);
    return { box, val };
  };
  const roTheta = makeReadout("θ angle", "is-theta");
  const roErr = makeReadout("Error e");
  const roU = makeReadout("Output u");
  const roF = makeReadout("F1 | F2");
  const readouts = el("div", "biro-readouts");
  readouts.append(roTheta.box, roErr.box, roU.box, roF.box);
  panel.append(readouts);

  /* ----- Response scope ----- */
  const scopeWrap = el("div", "biro-scope");
  const scopeCanvas = el("canvas");
  scopeCanvas.setAttribute("role", "img");
  scopeCanvas.setAttribute("aria-label", "Live graph of beam angle and setpoint");
  const legend = el("div", "biro-scope-legend");
  legend.innerHTML = '<span><i style="background:#2dd4bf"></i>θ angle</span><span><i style="background:#f5a524"></i>setpoint</span>';
  scopeWrap.append(scopeCanvas, legend);
  panel.append(scopeWrap);

  root.append(stage, panel);
  root.append(el("p", "biro-footnote", "The physics model and PID law correspond to the PySide6 GUI and ESP32 firmware: an unstable 1-DOF plant, 50 Hz ESC, and 6° I-zone."));

  let scopeCtx = null;
  let scopeSize = { w: 0, h: 0 };
  const samples = [];
  const WIN = 8;     // seconds shown on scope
  const RANGE = 35;  // degrees ±
  let lastSampleT = -1;

  function pushSample(force) {
    if (!force && sim.t - lastSampleT < 0.02) return;
    lastSampleT = sim.t;
    samples.push({ t: sim.t, th: sim.thetaDeg, sp: sim.sp });
    const cutoff = sim.t - WIN - 0.5;
    while (samples.length && samples[0].t < cutoff) samples.shift();
  }

  function resizeScope() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = scopeCanvas.clientWidth, h = scopeCanvas.clientHeight;
    if (!w || !h) return;
    scopeCanvas.width = Math.round(w * dpr);
    scopeCanvas.height = Math.round(h * dpr);
    scopeCtx = scopeCanvas.getContext("2d");
    scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scopeSize = { w, h };
    drawScope();
  }
  new ResizeObserver(resizeScope).observe(scopeCanvas);

  function drawScope() {
    if (!scopeCtx || !scopeSize.w) return;
    const { w, h } = scopeSize;
    const ctx = scopeCtx;
    const x0 = 8, x1 = w - 8, y0 = 8, y1 = h - 10;
    const yOf = (deg) => y0 + (1 - (deg + RANGE) / (2 * RANGE)) * (y1 - y0);
    const tEnd = Math.max(sim.t, WIN);
    const tStart = tEnd - WIN;
    const xOf = (t) => x0 + ((t - tStart) / WIN) * (x1 - x0);

    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    for (const g of [-30, -15, 0, 15, 30]) {
      const y = Math.round(yOf(g)) + 0.5;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    }
    ctx.font = "9px 'JetBrains Mono', ui-monospace, monospace";
    ctx.fillStyle = "rgba(255,255,255,0.32)";
    ctx.textAlign = "left";
    ctx.fillText("+30°", x0 + 4, yOf(30) + 11);
    ctx.fillText("0°", x0 + 4, yOf(0) - 4);
    ctx.fillText("−30°", x0 + 4, yOf(-30) - 4);

    const path = (key, color, width, dash, glow) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash || []);
      if (glow) { ctx.shadowColor = color; ctx.shadowBlur = 6; }
      let started = false;
      for (const s of samples) {
        if (s.t < tStart) continue;
        const x = xOf(s.t);
        const y = yOf(Math.max(-RANGE, Math.min(RANGE, s[key])));
        if (started) ctx.lineTo(x, y); else { ctx.moveTo(x, y); started = true; }
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.setLineDash([]);
    };
    path("sp", "rgba(245,165,36,0.9)", 1.2, [4, 4], false);
    path("th", "#2dd4bf", 1.6, null, true);
  }

  function updateReadouts() {
    const th = sim.thetaDeg;
    roTheta.val.textContent = `${fmt(th)}°`;
    roErr.val.textContent = `${fmt(sim.sp - th)}°`;
    roU.val.textContent = `${fmt(sim.u, 1)} %`;
    roF.val.textContent = `${sim.F1.toFixed(2)} | ${sim.F2.toFixed(2)} N`;
  }

  function resetAll() {
    sim.reset();
    sim.setGains(gains.kp, gains.ki, gains.kd);
    setSetpoint(0);
    samples.length = 0;
    lastSampleT = -1;
    pushSample(true);
    prop1 = prop2 = 0;
    updateReadouts();
    drawScope();
    if (world) world.update(sim, prop1, prop2);
  }

  /* ----- Animation loop (runs only while the lab is on screen) ----- */
  let visible = false;
  let world = null;
  let worldLoading = false;
  let worldFailed = false;
  let raf = 0;
  let lastTs = 0;
  let acc = 0;
  let uiAcc = 0;
  let prop1 = 0, prop2 = 0;

  function startWorld() {
    worldLoading = true;
    mountBirotorScene(stage)
      .then((w) => {
        world = w;
        loading.remove();
        stage.classList.add("is-ready");
        w.update(sim, prop1, prop2);
      })
      .catch((err) => {
        console.error(err);
        worldFailed = true;
        loading.textContent = "3D preview unavailable";
      });
  }

  function frame(ts) {
    raf = 0;
    if (!visible || document.hidden) return;
    const now = ts || performance.now();
    const elapsed = lastTs ? Math.min(0.1, (now - lastTs) / 1000) : 0.02;
    lastTs = now;
    acc += elapsed;
    let steps = 0;
    while (acc >= BIRO.dt && steps < 20) { sim.step(); acc -= BIRO.dt; steps++; }
    if (steps) {
      const dtg = steps * BIRO.dt;
      prop1 = (prop1 + (900 + 260 * Math.max(0, sim.F1)) * dtg) % 360;
      prop2 = (prop2 + (900 + 260 * Math.max(0, sim.F2)) * dtg) % 360;
      pushSample(false);
      if (world) world.update(sim, prop1, prop2);
    }
    uiAcc += elapsed;
    if (uiAcc >= 0.08) {
      uiAcc = 0;
      updateReadouts();
      drawScope();
    }
    if (world) world.render();
    raf = requestAnimationFrame(frame);
  }

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !document.hidden) {
      if (!world && !worldLoading && !worldFailed) startWorld();
      if (!raf) { lastTs = 0; acc = 0; raf = requestAnimationFrame(frame); }
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }, { rootMargin: "200px 0px", threshold: 0.01 });
  io.observe(root);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible && !raf) {
      lastTs = 0;
      acc = 0;
      raf = requestAnimationFrame(frame);
    }
  }, { passive: true });

  // Initial state
  const initial = presets.find((p) => p.name === defaultName) || presets[0];
  applyPreset(initial);
  setSetpoint(0);
  pushSample(true);
  updateReadouts();
  resizeScope();
  return root;
}

/* ---------- Interactive Birotor wiring schematic ---------- */
const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs, text) {
  const node = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    Object.entries(attrs).forEach(([k, v]) => {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    });
  }
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function birotorSchematicIcon(key) {
  const g = svgEl("g", { class: "sch-icon" });
  const add = (tag, attrs) => g.append(svgEl(tag, attrs));
  if (key === "esp32") {
    add("rect", { x: -8, y: -8, width: 16, height: 16, rx: 2 });
    add("rect", { x: -3.2, y: -3.2, width: 6.4, height: 6.4, rx: 1 });
    [-5, 0, 5].forEach((v) => {
      add("path", { d: `M${v} -11 V -8` });
      add("path", { d: `M${v} 8 V 11` });
      add("path", { d: `M-11 ${v} H -8` });
      add("path", { d: `M8 ${v} H 11` });
    });
  } else if (key === "mpu") {
    add("rect", { x: -10, y: -10, width: 20, height: 20, rx: 3 });
    add("circle", { cx: 0, cy: 0, r: 4 });
    add("path", { d: "M0 -14 V -10 M0 10 V 14 M-14 0 H -10 M10 0 H 14" });
  } else if (key === "escL" || key === "escR") {
    add("path", { d: "M2 -12 L-8 2 H-1 L-3 12 L8 -2 H1 Z" });
  } else if (key === "motorL" || key === "motorR") {
    add("circle", { cx: 0, cy: 0, r: 2.2 });
    add("path", { d: "M0 0 C -4 -11 -15 -11 -13 -4 C -11 2 -3 2 0 0" });
    add("path", { d: "M0 0 C 4 11 15 11 13 4 C 11 -2 3 -2 0 0" });
  } else if (key === "limL" || key === "limR") {
    add("path", { d: "M-11 7 H11" });
    add("circle", { cx: -5, cy: 4, r: 1.8 });
    add("path", { d: "M-5 4 L8 -8" });
    add("circle", { cx: 8, cy: 6, r: 1.4 });
  } else if (key === "gui") {
    add("rect", { x: -11, y: -9, width: 22, height: 14, rx: 2 });
    add("path", { d: "M-5 5 V9 M5 5 V9 M-9 9 H9" });
    add("path", { d: "M-7 1 L-3 -3 L1 0 L6 -5" });
  }
  return g;
}

function buildBirotorSchematic() {
  const signals = { i2c: "#a1dcdb", pwm: "#78cf6e", gpio: "#e8c468", serial: "#8fb3ff" };
  const modules = [
    {
      key: "mpu", tag: "IMU SENSOR", name: "MPU6050", sub: "Gyro + accel",
      x: 414, y: 22, w: 172, h: 76, signal: "i2c",
      detail: "A 6-axis inertial sensor that gauges beam tilt and angular rate. Its I2C readings furnish the complementary filter and the PID loop within the ESP32.",
      meta: [["Bus", "I2C (SDA / SCL)"], ["Output", "Tilt angle + rate"]]
    },
    {
      key: "esp32", tag: "CENTRAL CONTROLLER", name: "ESP32", sub: "Microcontroller",
      x: 395, y: 190, w: 210, h: 102, signal: "pwm",
      detail: "Executes the PID angle loop. It reads the MPU6050 over I2C, dispatches 50 Hz PWM to both ESCs, polls both limit switches, and streams telemetry to the GUI over USB serial.",
      meta: [["Links", "I2C · 2× PWM · 2× GPIO · UART"], ["Job", "PID loop + telemetry"]]
    },
    {
      key: "escL", tag: "LEFT DRIVE", name: "ESC 30A", sub: "30 A driver",
      x: 218, y: 206, w: 144, h: 78, signal: "pwm",
      detail: "Electronic speed controller for the left rotor. It converts the low-current PWM command from the ESP32 into three-phase power for the left A2212 motor.",
      meta: [["Input", "PWM from ESP32"], ["Output", "3-phase, 30 A"]]
    },
    {
      key: "escR", tag: "RIGHT DRIVE", name: "ESC 30A", sub: "30 A driver",
      x: 638, y: 206, w: 144, h: 78, signal: "pwm",
      detail: "Electronic speed controller for the right rotor. It converts the low-current PWM command from the ESP32 into three-phase power for the right A2212 motor.",
      meta: [["Input", "PWM from ESP32"], ["Output", "3-phase, 30 A"]]
    },
    {
      key: "motorL", tag: "LEFT ACTUATOR", name: "Motor A2212", sub: "CW · 1045R",
      x: 36, y: 198, w: 148, h: 92, signal: "pwm",
      detail: "Brushless outrunner mounted on the left arm with a 1045R propeller, rotating clockwise (CW). Paired with the right CCW rotor so that reaction torque cancels out.",
      meta: [["Motor", "A2212 brushless"], ["Rotor", "CW + 1045R prop"]]
    },
    {
      key: "motorR", tag: "RIGHT ACTUATOR", name: "Motor A2212", sub: "CCW · 1045",
      x: 816, y: 198, w: 148, h: 92, signal: "pwm",
      detail: "Brushless outrunner mounted on the right arm with a 1045 propeller, rotating counter-clockwise (CCW). Differential thrust tilts the beam.",
      meta: [["Motor", "A2212 brushless"], ["Rotor", "CCW + 1045 prop"]]
    },
    {
      key: "limL", tag: "LEFT END-STOP", name: "Limit switch", sub: "Left travel guard",
      x: 160, y: 388, w: 172, h: 74, signal: "gpio",
      detail: "Lever switch positioned at the left end of travel. It pulls a GPIO input on the ESP32 whenever the beam tilts excessively, enabling the controller to cut thrust and safeguard the rig.",
      meta: [["Signal", "Digital GPIO input"], ["Type", "Lever end-stop"]]
    },
    {
      key: "limR", tag: "RIGHT END-STOP", name: "Limit switch", sub: "Right travel guard",
      x: 668, y: 388, w: 172, h: 74, signal: "gpio",
      detail: "Lever switch positioned at the right end of travel. It pulls a GPIO input on the ESP32 whenever the beam tilts excessively, enabling the controller to cut thrust and safeguard the rig.",
      meta: [["Signal", "Digital GPIO input"], ["Type", "Lever end-stop"]]
    },
    {
      key: "gui", tag: "HOST MONITOR", name: "GUI laptop", sub: "Serial telemetry",
      x: 400, y: 500, w: 200, h: 82, signal: "serial",
      detail: "Laptop dashboard linked over USB serial. It transmits setpoints and PID gains to the ESP32 while plotting live angle, PWM, and response curves as the rig operates.",
      meta: [["Link", "USB serial"], ["View", "Live plot + PID controls"]]
    }
  ];
  // Orthogonal bus layout: every signal has its own lane, so wires never cut through a card.
  const wires = [
    { signal: "i2c", from: "mpu", to: "esp32", d: "M500 98 V150 H470 V190", label: "I2C", lx: 508, ly: 145 },
    { signal: "pwm", from: "esp32", to: "escL", d: "M395 224 H374 V260 H362", label: "PWM", lx: 374, ly: 253, anchor: "middle" },
    { signal: "pwm", from: "esp32", to: "escR", d: "M605 224 H626 V260 H638", label: "PWM", lx: 626, ly: 253, anchor: "middle" },
    { signal: "pwm", from: "escL", to: "motorL", d: "M218 245 H184" },
    { signal: "pwm", from: "escR", to: "motorR", d: "M782 245 H816" },
    { signal: "gpio", from: "limL", to: "esp32", d: "M246 388 V352 H430 V292", label: "GPIO", lx: 336, ly: 344, anchor: "middle" },
    { signal: "gpio", from: "limR", to: "esp32", d: "M754 388 V352 H570 V292", label: "GPIO", lx: 664, ly: 344, anchor: "middle" },
    { signal: "serial", from: "esp32", to: "gui", d: "M500 292 V500", label: "USB SERIAL", lx: 516, ly: 412 }
  ];

  const root = el("div", "schematic");

  const head = el("div", "sch-head");
  const title = el("div", "sch-title");
  title.append(el("span", "sch-live-dot"), document.createTextNode("System wiring"), el("em", null, "· select a module"));
  const legend = el("div", "sch-legend");
  [["i2c", "I2C"], ["pwm", "PWM"], ["gpio", "GPIO"], ["serial", "Serial"]].forEach(([key, label]) => {
    const item = el("span");
    item.append(el("i", `sig-${key}`), document.createTextNode(label));
    legend.append(item);
  });
  head.append(title, legend);

  const svg = svgEl("svg", { viewBox: "0 0 1000 610", "aria-label": "Interactive wiring schematic of the 1-DOF twin-rotor rig" });
  const defs = svgEl("defs");
  const cardGrad = svgEl("linearGradient", { id: "schCard", x1: "0", y1: "0", x2: "0", y2: "1" });
  cardGrad.append(
    svgEl("stop", { offset: "0%", "stop-color": "#0f2017" }),
    svgEl("stop", { offset: "100%", "stop-color": "#07110b" })
  );
  defs.append(cardGrad);
  Object.entries(signals).forEach(([key, color]) => {
    const marker = svgEl("marker", {
      id: `sch-arrow-${key}`, viewBox: "0 0 10 10", refX: "8.2", refY: "5",
      markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse"
    });
    marker.append(svgEl("path", { d: "M0 0 L10 5 L0 10 Z", fill: color }));
    defs.append(marker);
  });
  svg.append(defs);

  const wireEls = wires.map((w) => {
    const g = svgEl("g", {
      class: "sch-wire", "data-signal": w.signal, "data-from": w.from, "data-to": w.to
    });
    g.append(svgEl("path", { class: "wire-base", d: w.d }));
    g.append(svgEl("path", {
      class: "wire-pulse", d: w.d, "marker-end": `url(#sch-arrow-${w.signal})`
    }));
    if (w.label) {
      g.append(svgEl("text", {
        class: "sch-sig", x: w.lx, y: w.ly, "text-anchor": w.anchor || "start"
      }, w.label));
    }
    svg.append(g);
    return g;
  });

  const nodeEls = modules.map((m) => {
    const g = svgEl("g", {
      class: "sch-node", "data-key": m.key, "data-signal": m.signal,
      tabindex: "0", role: "button", "aria-pressed": "false",
      "aria-label": `${m.name}, ${m.tag}`,
      transform: `translate(${m.x} ${m.y})`
    });
    g.append(svgEl("rect", { class: "sch-card", x: 0, y: 0, width: m.w, height: m.h, rx: 14 }));
    const icon = birotorSchematicIcon(m.key);
    icon.setAttribute("transform", `translate(30 ${m.h / 2}) scale(1.12)`);
    g.append(icon);
    g.append(svgEl("text", { class: "sch-tag", x: 52, y: m.h / 2 - 25 }, m.tag));
    g.append(svgEl("text", { class: "sch-name", x: 52, y: m.h / 2 + 1 }, m.name));
    g.append(svgEl("text", { class: "sch-sub", x: 52, y: m.h / 2 + 20 }, m.sub));
    svg.append(g);
    return g;
  });

  const canvas = el("div", "sch-canvas");
  canvas.append(svg);
  const info = el("div", "sch-info");
  info.setAttribute("aria-live", "polite");

  const renderInfo = (key) => {
    const m = modules.find((item) => item.key === key) || modules[1];
    info.style.setProperty("--sch-accent", signals[m.signal]);
    const main = el("div", "sch-info-main");
    main.append(
      el("span", "sch-info-tag", m.tag),
      el("strong", null, m.name),
      el("p", null, m.detail)
    );
    const meta = el("dl", "sch-info-meta");
    m.meta.forEach(([label, value]) => {
      const row = el("div", "sch-meta-row");
      row.append(el("dt", null, label), el("dd", null, value));
      meta.append(row);
    });
    info.replaceChildren(main, meta);
  };

  let selected = "esp32";
  const paint = (key) => {
    nodeEls.forEach((g) => {
      const on = g.dataset.key === key;
      g.classList.toggle("is-active", on);
      g.setAttribute("aria-pressed", String(on));
    });
    wireEls.forEach((w) => {
      const hot = w.dataset.from === key || w.dataset.to === key;
      w.classList.toggle("is-hot", hot);
      w.classList.toggle("is-dim", !hot);
    });
    renderInfo(key);
  };

  nodeEls.forEach((g) => {
    const key = g.dataset.key;
    g.addEventListener("click", () => { selected = key; paint(key); });
    g.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        selected = key;
        paint(key);
      }
    });
    g.addEventListener("mouseenter", () => paint(key));
    g.addEventListener("mouseleave", () => paint(selected));
    g.addEventListener("focus", () => paint(key));
    g.addEventListener("blur", () => paint(selected));
  });
  paint(selected);

  root.append(head, canvas, info);
  return root;
}

/* ---------- VIBROCAP plain-language interactive system flow ---------- */
/* ---------- VIBROCAP 3D component preview (low-poly, low-res, lazy) ---------- */
function createVibrocapModelFactories(T) {
  const M = (color, { rough = 0.55, metal = 0.1, ...rest } = {}) =>
    new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...rest });

  const C = {
    pcbBlue: M(0x1a5fb0, { rough: 0.48, metal: 0.14 }),
    pcbGreen: M(0x1d8a4a, { rough: 0.5, metal: 0.1 }),
    pcbDark: M(0x15191e, { rough: 0.55, metal: 0.12 }),
    black: M(0x121417, { rough: 0.62, metal: 0.05 }),
    charcoal: M(0x2a2f35, { rough: 0.55, metal: 0.1 }),
    dark: M(0x1c2228, { rough: 0.52, metal: 0.12 }),
    silver: M(0xd4dae0, { rough: 0.26, metal: 0.85 }),
    alu: M(0xbcc4cc, { rough: 0.34, metal: 0.78 }),
    white: M(0xf1efe8, { rough: 0.56, metal: 0.04 }),
    cream: M(0xe9e3d2, { rough: 0.58, metal: 0.04 }),
    gray: M(0x8d949b, { rough: 0.5, metal: 0.25 }),
    greenTerm: M(0x2e9b50, { rough: 0.52, metal: 0.08 }),
    blueTerm: M(0x2563b8, { rough: 0.52, metal: 0.08 }),
    blueCap: M(0x214ca8, { rough: 0.38, metal: 0.18 }),
    blueRelay: M(0x1d50ae, { rough: 0.42, metal: 0.14 }),
    capLabel: M(0x9fc4ee, { rough: 0.42, metal: 0.08 }),
    yellow: M(0xe7b21f, { rough: 0.48, metal: 0.12 }),
    gold: M(0xd6a43c, { rough: 0.34, metal: 0.72 }),
    copper: M(0xb4692a, { rough: 0.38, metal: 0.62 }),
    red: M(0xd8372c, { rough: 0.45, metal: 0.1 }),
    wireRed: M(0xc9302a, { rough: 0.55, metal: 0.05 }),
    wireBlack: M(0x16181b, { rough: 0.6, metal: 0.05 }),
    panelBlue: M(0x162b52, { rough: 0.28, metal: 0.22 }),
    cellLine: M(0xc9d6e6, { rough: 0.35, metal: 0.5 }),
    displayFace: M(0x101412, { rough: 0.28, metal: 0.15 }),
    segment: M(0xdde5df, { rough: 0.35, metal: 0.1, emissive: 0x1c2a20 }),
    acrylic: M(0xd8edf1, { rough: 0.12, metal: 0.05, transparent: true, opacity: 0.24, depthWrite: false }),
    water: M(0x2d5b70, { rough: 0.18, metal: 0.2, transparent: true, opacity: 0.72 }),
    labelBlue: M(0x2c79c9, { rough: 0.5, metal: 0.08 }),
    panelDeep: M(0x1e4c94, { rough: 0.46, metal: 0.12 }),
    beige: M(0xcbb78e, { rough: 0.55, metal: 0.08 }),
    clear: M(0xe8f2f4, { rough: 0.16, metal: 0.05, transparent: true, opacity: 0.62 }),
  };

  const addBox = (g, w, h, d, m, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };
  const addCyl = (g, rt, rb, h, seg, m, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), m);
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };
  const addTorus = (g, r, tube, m, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(new T.TorusGeometry(r, tube, 6, 16), m);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };
  const addWire = (g, pts, radius, m) => {
    const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], p[1], p[2])));
    const mesh = new T.Mesh(new T.TubeGeometry(curve, 10, radius, 5, false), m);
    g.add(mesh);
    return mesh;
  };
  const addDigit = (g, x, y, z, w, h, t, m) => {
    addBox(g, w, t, t * 1.4, m, x, y, z - h / 2);
    addBox(g, w, t, t * 1.4, m, x, y, z);
    addBox(g, w, t, t * 1.4, m, x, y, z + h / 2);
    addBox(g, t * 1.4, t, h * 0.46, m, x - w / 2, y, z - h * 0.25);
    addBox(g, t * 1.4, t, h * 0.46, m, x + w / 2, y, z - h * 0.25);
    addBox(g, t * 1.4, t, h * 0.46, m, x - w / 2, y, z + h * 0.25);
    addBox(g, t * 1.4, t, h * 0.46, m, x + w / 2, y, z + h * 0.25);
  };
  const addDisplay = (g, cx, y, cz, w, d, count) => {
    addBox(g, w, 0.11, d, C.dark, cx, y + 0.055, cz);
    addBox(g, w * 0.9, 0.015, d * 0.82, C.displayFace, cx, y + 0.116, cz);
    const dw = Math.min(w * 0.17, 0.13);
    const dh = d * 0.56;
    const span = w * 0.68;
    const step = count > 1 ? span / (count - 1) : 0;
    for (let i = 0; i < count; i++) {
      const x = cx - span / 2 + i * step;
      addDigit(g, x, y + 0.13, cz, dw, dh, 0.018, C.segment);
      if (i < count - 1) addBox(g, 0.02, 0.018, 0.02, C.segment, x + step / 2, y + 0.13, cz + dh / 2);
    }
  };
  const addMountHole = (g, x, z, r = 0.075, y = 0.056) => addTorus(g, r, 0.022, C.silver, x, y, z);
  const addScrew = (g, x, y, z, r = 0.09, m = C.silver) => {
    addCyl(g, r, r, 0.025, 12, m, x, y, z);
    addBox(g, r * 1.1, 0.012, 0.02, C.black, x, y + 0.016, z);
  };

  return {
    solar() {
      const g = new T.Group();
      const r = new T.Group();
      g.add(r);
      addBox(r, 2.04, 0.09, 1.34, C.silver);
      addBox(r, 1.94, 0.026, 1.24, C.panelBlue, 0, 0.06, 0);
      for (let i = 1; i < 4; i++) addBox(r, 0.014, 0.012, 1.22, C.cellLine, -0.97 + i * (1.94 / 4), 0.078, 0);
      for (let i = 1; i < 6; i++) addBox(r, 1.92, 0.012, 0.014, C.cellLine, 0, 0.078, -0.62 + i * (1.24 / 6));
      addBox(r, 0.035, 0.014, 1.22, C.silver, -0.28, 0.081, 0);
      addBox(r, 0.035, 0.014, 1.22, C.silver, 0.28, 0.081, 0);
      addBox(r, 0.16, 0.05, 0.28, C.white, 0, -0.065, 0);
      r.rotation.x = 0.3;
      r.rotation.y = -0.16;
      return g;
    },

    mppt() {
      const g = new T.Group();
      addBox(g, 1.95, 0.08, 1.35, C.pcbBlue);
      addMountHole(g, -0.86, -0.56);
      addMountHole(g, 0.86, -0.56);
      addMountHole(g, -0.86, 0.56);
      addMountHole(g, 0.86, 0.56);
      addBox(g, 0.34, 0.28, 0.5, C.blueTerm, -0.78, 0.18, 0.32);
      addBox(g, 0.34, 0.28, 0.5, C.blueTerm, -0.78, 0.18, -0.28);
      for (const z of [0.2, 0.42, -0.4, -0.16]) addScrew(g, -0.78, 0.33, z, 0.065, C.silver);
      addBox(g, 0.86, 0.2, 0.56, C.white, 0.02, 0.14, -0.26);
      addDisplay(g, 0.02, 0.24, -0.26, 0.74, 0.46, 3);
      addCyl(g, 0.13, 0.13, 0.3, 14, C.clear, -0.5, 0.19, 0.1);
      addCyl(g, 0.13, 0.13, 0.3, 14, C.clear, -0.25, 0.19, 0.32);
      addBox(g, 0.22, 0.28, 0.34, C.blueRelay, 0.12, 0.18, 0.34);
      addBox(g, 0.22, 0.28, 0.34, C.blueRelay, 0.4, 0.18, 0.34);
      addBox(g, 0.22, 0.28, 0.34, C.blueRelay, 0.68, 0.18, 0.34);
      addBox(g, 0.22, 0.28, 0.34, C.blueTerm, 0.55, 0.18, 0.02);
      addTorus(g, 0.17, 0.06, C.copper, 0.48, 0.14, -0.38);
      addTorus(g, 0.13, 0.05, C.copper, 0.76, 0.13, -0.3);
      addCyl(g, 0.055, 0.055, 0.14, 10, C.red, 0.82, 0.11, -0.5);
      addCyl(g, 0.055, 0.055, 0.14, 10, C.red, 0.68, 0.11, -0.52);
      addBox(g, 0.2, 0.22, 0.26, C.yellow, 0.3, 0.15, -0.52);
      addBox(g, 0.12, 0.05, 0.1, C.beige, -0.44, 0.09, -0.48);
      addBox(g, 0.1, 0.1, 0.16, C.black, -0.22, 0.09, 0.42);
      return g;
    },

    cap() {
      const g = new T.Group();
      addBox(g, 2.15, 0.08, 1.35, C.pcbGreen);
      addMountHole(g, -0.96, -0.57);
      addMountHole(g, 0.96, -0.57);
      addMountHole(g, -0.96, 0.57);
      addMountHole(g, 0.96, 0.57);
      for (const x of [-0.68, 0, 0.68]) {
        for (const z of [-0.28, 0.36]) {
          addCyl(g, 0.24, 0.24, 0.82, 18, C.blueCap, x, 0.45, z);
          addCyl(g, 0.243, 0.243, 0.2, 18, C.capLabel, x, 0.56, z);
          addCyl(g, 0.2, 0.2, 0.035, 18, C.silver, x, 0.88, z);
          addCyl(g, 0.035, 0.035, 0.04, 8, C.gray, x, 0.91, z);
        }
      }
      const walls = [
        addBox(g, 2.22, 1.02, 0.025, C.acrylic, 0, 0.5, 0.73),
        addBox(g, 2.22, 1.02, 0.025, C.acrylic, 0, 0.5, -0.73),
        addBox(g, 0.025, 1.02, 1.48, C.acrylic, 1.09, 0.5, 0),
        addBox(g, 0.025, 1.02, 1.48, C.acrylic, -1.09, 0.5, 0),
      ];
      walls.forEach((w) => { w.renderOrder = 2; });
      addBox(g, 1.16, 0.25, 0.028, C.white, 0.18, 0.17, 0.755);
      addBox(g, 0.78, 0.035, 0.012, C.black, 0.18, 0.22, 0.772);
      addBox(g, 0.52, 0.03, 0.012, C.blueTerm, 0.18, 0.13, 0.772);
      addWire(g, [[1.08, 0.24, 0.3], [1.32, 0.18, 0.52], [1.32, 0.1, 0.95], [1.1, 0.07, 1.2]], 0.024, C.wireRed);
      addWire(g, [[1.04, 0.14, 0.36], [1.2, 0.12, 0.66], [1.18, 0.07, 0.98], [0.96, 0.06, 1.2]], 0.024, C.wireBlack);
      addBox(g, 0.28, 0.12, 0.16, C.black, 1.05, 0.12, 0.33);
      return g;
    },

    lvd() {
      const g = new T.Group();
      addBox(g, 1.95, 0.08, 1.35, C.pcbBlue);
      addMountHole(g, -0.86, -0.57);
      addMountHole(g, 0.86, -0.57);
      addMountHole(g, -0.86, 0.57);
      addMountHole(g, 0.86, 0.57);
      addBox(g, 0.5, 0.4, 0.46, C.greenTerm, -0.36, 0.25, -0.44);
      addBox(g, 0.46, 0.4, 0.44, C.greenTerm, 0.72, 0.25, -0.1);
      addScrew(g, -0.51, 0.46, -0.44, 0.085);
      addScrew(g, -0.21, 0.46, -0.44, 0.085);
      addScrew(g, 0.62, 0.46, -0.1, 0.08);
      addScrew(g, 0.82, 0.46, -0.1, 0.08);
      addBox(g, 0.62, 0.5, 0.55, C.black, 0.16, 0.32, -0.32);
      addBox(g, 0.36, 0.04, 0.26, C.charcoal, 0.16, 0.59, -0.32);
      addCyl(g, 0.16, 0.16, 0.42, 16, C.black, -0.6, 0.24, -0.14);
      addCyl(g, 0.14, 0.14, 0.035, 16, C.silver, -0.6, 0.47, -0.14);
      addTorus(g, 0.21, 0.075, C.copper, -0.48, 0.16, 0.14);
      addTorus(g, 0.21, 0.075, C.copper, -0.48, 0.25, 0.14);
      addDisplay(g, 0.08, 0.04, 0.26, 0.62, 0.48, 4);
      addBox(g, 0.16, 0.12, 0.14, C.black, -0.55, 0.1, 0.5);
      addBox(g, 0.16, 0.12, 0.14, C.black, -0.3, 0.1, 0.54);
      addCyl(g, 0.04, 0.04, 0.03, 8, C.silver, -0.55, 0.17, 0.5);
      addCyl(g, 0.04, 0.04, 0.03, 8, C.silver, -0.3, 0.17, 0.54);
      addCyl(g, 0.045, 0.045, 0.11, 10, C.red, 0.45, 0.1, 0.42);
      addBox(g, 0.16, 0.1, 0.2, C.black, -0.2, 0.09, -0.12);
      addBox(g, 0.12, 0.05, 0.1, C.beige, 0.42, 0.09, 0.02);
      addBox(g, 0.12, 0.05, 0.1, C.beige, 0.34, 0.09, 0.15);
      return g;
    },

    inverter() {
      const g = new T.Group();
      addBox(g, 1.86, 0.72, 1.25, C.alu, 0, 0.44, 0);
      for (let i = 0; i < 9; i++) addBox(g, 0.055, 0.13, 1.2, C.alu, -0.72 + i * 0.18, 0.86, 0);
      addBox(g, 1.86, 0.7, 0.08, C.black, 0, 0.44, 0.65);
      addBox(g, 0.52, 0.4, 0.08, C.charcoal, -0.34, 0.44, 0.69);
      addBox(g, 0.42, 0.3, 0.03, C.black, -0.34, 0.44, 0.735);
      const hole = (x, y, r) => {
        const m = addCyl(g, r, r, 0.025, 10, C.charcoal, x, y, 0.755);
        m.rotation.x = Math.PI / 2;
      };
      hole(-0.44, 0.47, 0.045);
      hole(-0.24, 0.47, 0.045);
      hole(-0.34, 0.35, 0.035);
      addBox(g, 0.2, 0.1, 0.06, C.silver, 0.24, 0.55, 0.71);
      addBox(g, 0.14, 0.05, 0.02, C.black, 0.24, 0.55, 0.745);
      addBox(g, 0.16, 0.22, 0.06, C.black, 0.46, 0.35, 0.71);
      addBox(g, 0.05, 0.08, 0.015, C.gray, 0.46, 0.35, 0.748);
      addCyl(g, 0.025, 0.025, 0.03, 8, C.red, 0.68, 0.58, 0.71).rotation.x = Math.PI / 2;
      addCyl(g, 0.025, 0.025, 0.03, 8, C.greenTerm, 0.6, 0.58, 0.71).rotation.x = Math.PI / 2;
      addBox(g, 0.98, 0.035, 0.42, C.yellow, 0.15, 0.94, 0.05);
      addBox(g, 0.7, 0.012, 0.06, M(0x56308a), 0.05, 0.965, 0.12);
      addBox(g, 0.5, 0.012, 0.05, C.white, 0.22, 0.965, -0.02);
      addBox(g, 0.28, 0.012, 0.05, C.white, 0.1, 0.965, -0.12);
      for (const x of [-0.74, 0.74]) {
        for (const z of [-0.46, 0.46]) addBox(g, 0.18, 0.06, 0.18, C.black, x, 0.05, z);
      }
      return g;
    },

    ats() {
      const g = new T.Group();
      addBox(g, 2.0, 0.08, 1.35, C.pcbBlue);
      addMountHole(g, -0.9, -0.57);
      addMountHole(g, 0.9, -0.57);
      addMountHole(g, -0.9, 0.57);
      addMountHole(g, 0.9, 0.57);
      addBox(g, 0.26, 0.4, 0.52, C.greenTerm, -0.83, 0.27, -0.27);
      addBox(g, 0.26, 0.4, 0.52, C.greenTerm, -0.83, 0.27, 0.3);
      addBox(g, 0.24, 0.36, 0.44, C.greenTerm, 0.84, 0.25, -0.22);
      addBox(g, 0.24, 0.36, 0.44, C.greenTerm, 0.84, 0.25, 0.34);
      for (const z of [-0.39, -0.15, 0.18, 0.42]) addScrew(g, -0.83, 0.48, z, 0.07);
      for (const z of [-0.3, -0.14, 0.26, 0.42]) addScrew(g, 0.84, 0.44, z, 0.065);
      addBox(g, 0.55, 0.46, 0.52, C.black, -0.06, 0.3, -0.19);
      addBox(g, 0.46, 0.44, 0.52, C.blueRelay, 0.27, 0.29, 0.11);
      addCyl(g, 0.14, 0.14, 0.34, 14, C.charcoal, 0.55, 0.24, -0.4);
      addCyl(g, 0.14, 0.14, 0.34, 14, C.charcoal, 0.56, 0.24, 0.32);
      addCyl(g, 0.12, 0.12, 0.03, 14, C.silver, 0.55, 0.42, -0.4);
      addCyl(g, 0.12, 0.12, 0.03, 14, C.silver, 0.56, 0.42, 0.32);
      addBox(g, 0.18, 0.12, 0.24, C.black, -0.38, 0.1, -0.36);
      addBox(g, 0.16, 0.08, 0.2, C.charcoal, 0.0, 0.08, -0.48);
      addBox(g, 0.12, 0.06, 0.1, C.beige, -0.44, 0.09, 0.16);
      addBox(g, 0.12, 0.06, 0.1, C.beige, -0.28, 0.09, 0.32);
      addBox(g, 0.18, 0.14, 0.18, C.labelBlue, 0.0, 0.1, 0.46);
      addCyl(g, 0.03, 0.03, 0.06, 8, C.red, -0.34, 0.1, -0.16);
      addCyl(g, 0.03, 0.03, 0.06, 8, C.red, 0.05, 0.1, -0.28);
      return g;
    },

    cleaner() {
      const g = new T.Group();
      addBox(g, 1.9, 1.0, 1.35, C.silver, 0, 0.58, 0);
      addBox(g, 2.02, 0.1, 0.09, C.silver, 0, 1.09, 0.685);
      addBox(g, 2.02, 0.1, 0.09, C.silver, 0, 1.09, -0.685);
      addBox(g, 0.09, 0.1, 1.28, C.silver, 0.965, 1.09, 0);
      addBox(g, 0.09, 0.1, 1.28, C.silver, -0.965, 1.09, 0);
      addBox(g, 1.84, 0.012, 1.28, C.gray, 0, 1.083, 0);
      addBox(g, 1.74, 0.022, 1.18, C.water, 0, 1.092, 0);
      addBox(g, 1.5, 0.022, 0.022, C.silver, 0, 1.12, -0.5);
      addBox(g, 1.5, 0.022, 0.022, C.silver, 0, 1.12, 0.5);
      addBox(g, 0.022, 0.022, 0.86, C.silver, -0.72, 1.12, 0);
      addBox(g, 0.022, 0.022, 0.86, C.silver, 0.72, 1.12, 0);
      for (let i = 1; i < 5; i++) addBox(g, 0.014, 0.018, 1.0, C.silver, -0.72 + i * 0.36, 1.12, 0);
      for (let i = 1; i < 4; i++) addBox(g, 1.44, 0.018, 0.014, C.silver, 0, 1.12, -0.5 + i * 0.33);
      addBox(g, 1.68, 0.44, 0.028, C.panelDeep, 0, 0.32, 0.69);
      addBox(g, 1.68, 0.26, 0.02, C.white, 0, 0.73, 0.686);
      addBox(g, 0.5, 0.045, 0.015, C.red, -0.44, 0.77, 0.699);
      addBox(g, 0.42, 0.035, 0.015, C.gray, -0.08, 0.77, 0.699);
      addBox(g, 0.82, 0.02, 0.018, C.labelBlue, 0, 0.6, 0.699);
      addBox(g, 0.2, 0.1, 0.025, C.displayFace, 0.22, 0.44, 0.708);
      for (const dx of [-0.05, 0, 0.05]) addBox(g, 0.03, 0.055, 0.012, C.segment, 0.22 + dx, 0.44, 0.723);
      addBox(g, 0.14, 0.14, 0.03, C.black, -0.46, 0.36, 0.708);
      addBox(g, 0.06, 0.09, 0.02, C.gray, -0.46, 0.36, 0.728);
      for (const bx of [0.02, 0.2, 0.38]) addBox(g, 0.09, 0.09, 0.022, C.gray, bx, 0.27, 0.708);
      addBox(g, 0.02, 0.3, 0.34, C.yellow, 0.958, 0.72, 0.1);
      addBox(g, 0.012, 0.2, 0.26, C.black, 0.972, 0.74, 0.1);
      for (const x of [-0.75, 0.75]) {
        for (const z of [-0.48, 0.48]) addCyl(g, 0.07, 0.07, 0.08, 10, C.black, x, 0.04, z);
      }
      return g;
    },

    grid() {
      const g = new T.Group();
      addBox(g, 1.12, 1.34, 0.16, C.cream, 0, 0.67, 0);
      addBox(g, 1.0, 1.22, 0.025, C.white, 0, 0.67, 0.085);
      const ring = addCyl(g, 0.26, 0.26, 0.04, 20, C.gray, 0, 0.85, 0.1);
      ring.rotation.x = Math.PI / 2;
      const recess = addCyl(g, 0.215, 0.215, 0.045, 20, C.charcoal, 0, 0.85, 0.108);
      recess.rotation.x = Math.PI / 2;
      for (const x of [-0.09, 0.09]) {
        const h = addCyl(g, 0.052, 0.052, 0.04, 10, C.black, x, 0.85, 0.132);
        h.rotation.x = Math.PI / 2;
      }
      addBox(g, 0.28, 0.1, 0.03, C.silver, 0, 1.02, 0.128);
      addBox(g, 0.32, 0.24, 0.035, C.white, 0, 0.35, 0.1);
      addBox(g, 0.22, 0.12, 0.02, M(0xf9f8f2), 0, 0.35, 0.123);
      addBox(g, 0.03, 0.08, 0.015, C.gray, 0, 0.35, 0.137);
      addCyl(g, 0.04, 0.04, 0.03, 10, C.silver, 0, 1.25, 0.095).rotation.x = Math.PI / 2;
      addCyl(g, 0.04, 0.04, 0.03, 10, C.silver, 0, 0.09, 0.095).rotation.x = Math.PI / 2;
      return g;
    },

    terminal() {
      const g = new T.Group();
      addBox(g, 2.0, 0.3, 0.6, C.black, 0, 0.18, 0);
      for (let i = 0; i < 4; i++) {
        const x = -0.69 + i * 0.46;
        addBox(g, 0.36, 0.06, 0.44, C.charcoal, x, 0.36, 0);
        addBox(g, 0.18, 0.04, 0.3, C.silver, x, 0.4, 0);
        addCyl(g, 0.115, 0.115, 0.07, 12, C.gold, x, 0.45, 0);
        addBox(g, 0.13, 0.014, 0.022, C.black, x, 0.49, 0);
      }
      for (let i = 0; i < 5; i++) addBox(g, 0.04, 0.42, 0.6, C.black, -0.92 + i * 0.46, 0.25, 0);
      addBox(g, 0.14, 0.24, 0.64, C.black, -1.02, 0.16, 0);
      addBox(g, 0.14, 0.24, 0.64, C.black, 1.02, 0.16, 0);
      addBox(g, 0.1, 0.1, 0.14, C.red, -1.0, 0.32, 0.1);
      addBox(g, 0.1, 0.1, 0.14, C.black, -1.0, 0.32, -0.1);
      return g;
    },

    ina219() {
      const g = new T.Group();
      addBox(g, 1.6, 0.08, 1.2, C.pcbBlue);
      addMountHole(g, -0.68, -0.48);
      addMountHole(g, 0.68, -0.48);
      addMountHole(g, -0.68, 0.48);
      addMountHole(g, 0.68, 0.48);
      addBox(g, 0.46, 0.4, 0.38, C.greenTerm, 0.36, 0.25, -0.38);
      addScrew(g, 0.25, 0.46, -0.38, 0.085);
      addScrew(g, 0.47, 0.46, -0.38, 0.085);
      addBox(g, 0.34, 0.09, 0.3, C.black, -0.04, 0.1, 0.12);
      for (let i = 0; i < 4; i++) {
        addBox(g, 0.06, 0.025, 0.025, C.silver, -0.24, 0.09, 0.01 + i * 0.07);
        addBox(g, 0.06, 0.025, 0.025, C.silver, 0.16, 0.09, 0.01 + i * 0.07);
      }
      addBox(g, 0.4, 0.1, 0.17, C.gray, 0.2, 0.1, -0.08);
      addBox(g, 0.26, 0.012, 0.1, C.charcoal, 0.2, 0.156, -0.08);
      addBox(g, 0.62, 0.07, 0.1, C.black, -0.34, 0.02, 0.5);
      for (let i = 0; i < 6; i++) addBox(g, 0.045, 0.24, 0.045, C.silver, -0.58 + i * 0.096, -0.06, 0.5);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) addBox(g, 0.08, 0.014, 0.07, C.gold, 0.3 + c * 0.11, 0.054, 0.18 + r * 0.11);
      }
      addBox(g, 0.12, 0.05, 0.08, C.beige, -0.46, 0.08, 0.2);
      addBox(g, 0.1, 0.05, 0.08, C.black, -0.48, 0.08, 0.02);
      return g;
    },

    esp32() {
      const g = new T.Group();
      addBox(g, 1.9, 0.08, 1.0, C.pcbDark);
      addBox(g, 0.85, 0.2, 0.6, C.silver, -0.18, 0.14, 0);
      addBox(g, 0.66, 0.015, 0.025, C.gray, -0.18, 0.248, -0.16);
      addBox(g, 0.52, 0.015, 0.025, C.gray, -0.24, 0.248, -0.06);
      addBox(g, 0.58, 0.015, 0.025, C.gray, -0.2, 0.248, 0.05);
      for (let i = 0; i < 3; i++) addBox(g, 0.035, 0.02, 0.48, C.gold, -0.82 + i * 0.09, 0.055, -0.08);
      addBox(g, 0.22, 0.02, 0.035, C.gold, -0.73, 0.055, -0.31);
      addBox(g, 0.22, 0.02, 0.035, C.gold, -0.73, 0.055, 0.15);
      addBox(g, 0.27, 0.2, 0.34, C.silver, 0.82, 0.13, 0);
      addBox(g, 0.03, 0.1, 0.23, C.black, 0.96, 0.13, 0);
      addBox(g, 0.16, 0.1, 0.12, C.black, 0.48, 0.09, 0.33);
      addBox(g, 0.16, 0.1, 0.12, C.black, 0.48, 0.09, -0.33);
      addCyl(g, 0.048, 0.048, 0.045, 10, C.silver, 0.48, 0.16, 0.33);
      addCyl(g, 0.048, 0.048, 0.045, 10, C.silver, 0.48, 0.16, -0.33);
      addBox(g, 0.16, 0.1, 0.24, C.black, 0.3, 0.09, -0.2);
      addCyl(g, 0.045, 0.045, 0.14, 10, C.silver, 0.52, 0.12, 0.12);
      addCyl(g, 0.045, 0.045, 0.14, 10, C.silver, 0.64, 0.12, 0.12);
      addBox(g, 1.65, 0.07, 0.12, C.black, 0, 0.03, 0.46);
      addBox(g, 1.65, 0.07, 0.12, C.black, 0, 0.03, -0.46);
      for (let i = 0; i < 12; i++) {
        const x = -0.77 + i * 0.14;
        addBox(g, 0.05, 0.24, 0.05, C.silver, x, -0.07, 0.46);
        addBox(g, 0.05, 0.24, 0.05, C.silver, x, -0.07, -0.46);
      }
      addMountHole(g, -0.87, -0.37, 0.06);
      addMountHole(g, 0.87, -0.37, 0.06);
      addMountHole(g, 0.87, 0.37, 0.06);
      return g;
    },

    dashboard() {
      const g = new T.Group();
      addBox(g, 0.96, 0.09, 1.82, C.pcbDark, 0, 0.06, 0);
      addBox(g, 0.9, 0.012, 1.72, M(0x050807), 0, 0.114, 0);
      const cv = document.createElement("canvas");
      cv.width = 128;
      cv.height = 240;
      const c = cv.getContext("2d");
      c.fillStyle = "#07110c";
      c.fillRect(0, 0, 128, 240);
      c.fillStyle = "#183324";
      c.fillRect(0, 0, 128, 22);
      c.fillStyle = "#6fe07a";
      c.fillRect(10, 8, 42, 4);
      c.fillStyle = "#496257";
      c.fillRect(84, 8, 34, 4);
      c.fillStyle = "#10231a";
      c.fillRect(10, 32, 108, 86);
      c.strokeStyle = "#1d3b2c";
      c.lineWidth = 9;
      c.beginPath();
      c.arc(64, 75, 30, Math.PI * 0.75, Math.PI * 2.25);
      c.stroke();
      c.strokeStyle = "#6fe07a";
      c.beginPath();
      c.arc(64, 75, 30, Math.PI * 0.75, Math.PI * 1.85);
      c.stroke();
      c.fillStyle = "#c9ffd4";
      c.font = "bold 16px monospace";
      c.textAlign = "center";
      c.fillText("75%", 64, 80);
      c.fillStyle = "#7e9789";
      c.fillRect(38, 100, 52, 4);
      for (let i = 0; i < 3; i++) {
        const x = 10 + i * 38;
        c.fillStyle = "#10231a";
        c.fillRect(x, 128, 32, 40);
        c.fillStyle = i === 0 ? "#ffcf4a" : i === 1 ? "#6fa8ff" : "#6fe07a";
        c.fillRect(x + 5, 136, 18, 5);
        c.fillStyle = "#cfe3d6";
        c.fillRect(x + 5, 150, 22, 7);
      }
      for (let i = 0; i < 4; i++) {
        c.fillStyle = i % 2 ? "#0e1d16" : "#10231a";
        c.fillRect(10, 178 + i * 14, 108, 10);
        c.fillStyle = "#5f7e6c";
        c.fillRect(15, 181 + i * 14, 34, 4);
        c.fillStyle = "#9fd8ae";
        c.fillRect(92, 181 + i * 14, 20, 4);
      }
      const tex = new T.CanvasTexture(cv);
      tex.colorSpace = T.SRGBColorSpace;
      tex.generateMipmaps = false;
      tex.minFilter = T.LinearFilter;
      tex.magFilter = T.LinearFilter;
      const screen = new T.Mesh(
        new T.PlaneGeometry(0.8, 1.56),
        new T.MeshBasicMaterial({ map: tex })
      );
      screen.rotation.x = -Math.PI / 2;
      screen.position.set(0, 0.124, 0);
      g.add(screen);
      addBox(g, 0.028, 0.045, 0.24, C.charcoal, 0.494, 0.08, -0.38);
      addBox(g, 0.028, 0.045, 0.16, C.charcoal, 0.494, 0.08, -0.08);
      return g;
    },

    adapter() {
      const g = new T.Group();
      addBox(g, 0.9, 0.5, 0.72, C.white, 0, 0.38, 0);
      addBox(g, 0.86, 0.03, 0.68, M(0xe4e1d8), 0, 0.635, 0);
      for (const x of [-0.22, 0.22]) addBox(g, 0.09, 0.18, 0.28, C.silver, x, 0.38, -0.48);
      addBox(g, 0.44, 0.18, 0.035, C.gray, 0, 0.38, 0.365);
      addBox(g, 0.38, 0.12, 0.025, C.black, 0, 0.38, 0.386);
      addBox(g, 0.32, 0.035, 0.02, C.blueRelay, 0, 0.39, 0.4);
      addBox(g, 0.42, 0.015, 0.28, C.gray, 0, 0.655, 0);
      addBox(g, 0.28, 0.018, 0.035, C.charcoal, 0, 0.665, -0.06);
      addBox(g, 0.2, 0.018, 0.035, C.charcoal, 0, 0.665, 0.03);
      addCyl(g, 0.025, 0.025, 0.02, 8, C.red, 0.34, 0.38, 0.386).rotation.x = Math.PI / 2;
      return g;
    },
  };
}

function createVibrocapViewer(root) {
  const canvas = document.createElement("canvas");
  canvas.className = "vc-3d-canvas";
  canvas.setAttribute("aria-label", "3D component preview");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let THREE = null, renderer = null, scene = null, camera = null, holder = null, controls = null;
  let factories = null;
  const models = {};
  let ready = false, failed = false, loading = false, disposed = false;
  let currentFig = null, currentKey = null, fallbackHtml = "";
  let visible = false, raf = 0, currentRadius = 1.6;
  const viewDir = { x: 1.05, y: 0.82, z: 1.35 };

  const showFallback = () => {
    if (!currentFig) return;
    currentFig.classList.add("is-illus");
    currentFig.classList.remove("is-ready");
    currentFig.innerHTML = fallbackHtml;
  };

  const renderOnce = () => {
    if (!ready || !holder || disposed) return;
    renderer.render(scene, camera);
  };

  const fitCamera = (resetDir) => {
    if (!ready || !camera || !controls || !currentFig) return;
    const w = currentFig.clientWidth || 1, h = currentFig.clientHeight || 1;
    const aspect = w / Math.max(1, h);
    camera.aspect = aspect;
    const vHalf = (camera.fov * Math.PI) / 360;
    const hHalf = Math.atan(Math.tan(vHalf) * aspect);
    const half = Math.min(vHalf, hHalf);
    const dist = (currentRadius / Math.sin(half)) * 1.08;
    const dir = new THREE.Vector3(viewDir.x, viewDir.y, viewDir.z).normalize();
    if (!resetDir) {
      const cur = camera.position.clone().sub(controls.target);
      if (cur.lengthSq() > 1e-6) dir.copy(cur.normalize());
    }
    controls.target.set(0, 0, 0);
    camera.position.copy(dir.multiplyScalar(dist));
    camera.near = Math.max(0.01, dist / 100);
    camera.far = dist * 12;
    camera.updateProjectionMatrix();
    controls.update();
  };

  const resize = (resetDir) => {
    if (!ready || !currentFig) return;
    const w = currentFig.clientWidth, h = currentFig.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    fitCamera(resetDir);
    if (calm) renderOnce();
  };

  function tick() {
    raf = 0;
    if (disposed || !ready || !visible || document.hidden) return;
    if (controls) controls.update();
    renderOnce();
    raf = requestAnimationFrame(tick);
  }

  const start = () => {
    if (disposed || !ready || !visible || document.hidden) return;
    if (calm) { renderOnce(); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  };

  const show = (key) => {
    if (!ready) return;
    const factory = factories[key];
    if (!factory) { failed = true; showFallback(); return; }
    let model = models[key];
    if (!model) {
      model = factory();
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      model.position.set(-center.x, -center.y, -center.z);
      model.userData.vcScale = 2.45 / Math.max(size.x, size.y, size.z);
      model.userData.vcRadius = (size.length() / 2) * model.userData.vcScale;
      models[key] = model;
    }
    holder.clear();
    holder.add(model);
    holder.scale.setScalar(model.userData.vcScale);
    currentRadius = model.userData.vcRadius || 1.6;
    if (controls) controls.reset();
    if (currentFig) currentFig.classList.add("is-ready");
    resize(true);
    renderOnce();
    start();
  };

  const init = () => {
    if (loading || failed || disposed) return;
    if (ready) { if (currentKey) show(currentKey); return; }
    loading = true;
    loadBirotorThree()
      .then(([T, { OrbitControls }]) => {
        loading = false;
        if (disposed) return;
        THREE = T;
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
        });
        renderer.setPixelRatio(1);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.04;
        scene = new THREE.Scene();
        scene.add(new THREE.HemisphereLight(0xffffff, 0x181d22, 1.7));
        const key = new THREE.DirectionalLight(0xffffff, 2.35);
        key.position.set(2.5, 4, 3.5);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xa8dcff, 0.55);
        fill.position.set(-2.5, 1.2, 2.8);
        scene.add(fill);
        const rim = new THREE.DirectionalLight(0x78cf6e, 0.95);
        rim.position.set(-3, 1.5, -2);
        scene.add(rim);
        camera = new THREE.PerspectiveCamera(32, 1.45, 0.1, 100);
        camera.position.set(2.6, 2.1, 3.4);
        holder = new THREE.Group();
        scene.add(holder);
        controls = new OrbitControls(camera, canvas);
        controls.enableDamping = !calm;
        controls.dampingFactor = 0.08;
        controls.rotateSpeed = 0.85;
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.autoRotate = !calm;
        controls.autoRotateSpeed = 1.5;
        canvas.style.touchAction = "pan-y";
        controls.addEventListener("change", () => { if (calm) renderOnce(); });
        factories = createVibrocapModelFactories(THREE);
        ready = true;
        if (currentKey) show(currentKey);
      })
      .catch((err) => {
        loading = false;
        failed = true;
        console.warn("VIBROCAP 3D preview unavailable:", err);
        showFallback();
      });
  };

  let ro = null;
  if (window.ResizeObserver) {
    ro = new ResizeObserver(() => {
      resize();
      start();
    });
    ro.observe(root);
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      init();
      start();
    }
  });
  io.observe(root);

  return {
    attach(fig, key, label, fallback) {
      currentFig = fig;
      currentKey = key;
      fallbackHtml = fallback;
      fig.classList.remove("is-illus", "is-ready");
      if (failed) { showFallback(); return; }
      fig.append(canvas);
      canvas.setAttribute("aria-label", `${label} 3D orbit preview`);
      canvas.title = "Drag to orbit";
      if (THREE) show(key);
      else if (visible) init();
    },
    refresh() {
      if (!ready) return;
      if (currentFig && canvas.parentNode !== currentFig) currentFig.append(canvas);
      resize();
      start();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      if (ro) ro.disconnect();
      if (controls) controls.dispose();
      Object.values(models).forEach((model) => {
        model.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            if (o.material.map) o.material.map.dispose();
            o.material.dispose();
          }
        });
      });
      if (renderer) {
        renderer.dispose();
        if (renderer.forceContextLoss) renderer.forceContextLoss();
      }
    },
  };
}

function buildVibrocapSchematic() {
  const ill = (body) => body;
  const ILLUS = {
    solar: ill('<rect x="8" y="16" width="40" height="34" rx="3" fill="#16233a" stroke="#3a5a86" stroke-width="1.5"/><path d="M8 26h40M8 36h40M18 16v34M28 16v34M38 16v34" stroke="#4d74a8" stroke-width="1"/><circle cx="48" cy="13" r="6" fill="#ffcf4a"/><path d="M48 3v2M56 5l-1.5 1.5M60 13h-2M40 5l1.5 1.5" stroke="#ffcf4a" stroke-width="1.6" stroke-linecap="round"/>'),
    mppt: ill('<rect x="10" y="12" width="44" height="40" rx="4" fill="#1d5fbf" stroke="#3f84e0" stroke-width="1.5"/><rect x="24" y="22" width="16" height="14" rx="2" fill="#22282f"/><path d="M27 29h10M32 25v8" stroke="#9fb4cc" stroke-width="1.4"/><rect x="14" y="42" width="8" height="7" rx="1" fill="#e0a83c"/><rect x="28" y="42" width="8" height="7" rx="1" fill="#e0a83c"/><rect x="42" y="42" width="8" height="7" rx="1" fill="#e0a83c"/><rect x="14" y="16" width="8" height="4" rx="1" fill="#f2d24b"/><circle cx="46" cy="18" r="2" fill="#ff5a4a"/>'),
    cap: ill('<rect x="12" y="30" width="14" height="26" rx="3" fill="#2a63c9"/><ellipse cx="19" cy="31" rx="7" ry="3.5" fill="#c9d2dd"/><rect x="16" y="22" width="6" height="8" fill="#9aa5b1"/><rect x="33" y="30" width="14" height="26" rx="3" fill="#2f6fd6"/><ellipse cx="40" cy="31" rx="7" ry="3.5" fill="#c9d2dd"/><rect x="37" y="22" width="6" height="8" fill="#9aa5b1"/><path d="M52 20c3 0 5 2 5 5M14 14h12" stroke="#6fd38a" stroke-width="1.8" stroke-linecap="round"/><path d="M52 10l4 4-4 4" stroke="#6fd38a" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    lvd: ill('<rect x="12" y="7" width="40" height="50" rx="5" fill="#145a6e" stroke="#2b93ad" stroke-width="1.5"/><path d="M32 14l11 5v8c0 7-4.5 12-11 15-6.5-3-11-8-11-15v-8l11-5z" fill="#0c3340" stroke="#5ed0e8" stroke-width="1.5"/><path d="M32 21v9l5 3" stroke="#5ed0e8" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="18" cy="50" r="1.6" fill="#ffcf4a"/><line x1="32" y1="1" x2="32" y2="7" stroke="#2b93ad" stroke-width="2"/>'),
    inverter: ill('<rect x="8" y="14" width="48" height="38" rx="5" fill="#5b6470" stroke="#8f9aa8" stroke-width="1.5"/><rect x="8" y="14" width="48" height="7" rx="3" fill="#8f9aa8"/><path d="M14 38c3-11 6-11 9 0s6 11 9 0 5-9 7-5" stroke="#7be07b" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="47" cy="26" r="2.2" fill="#ffca3a"/><circle cx="40" cy="26" r="2.2" fill="#6fe07a"/><path d="M22 52v7M42 52v7" stroke="#3a4149" stroke-width="3" stroke-linecap="round"/>'),
    ats: ill('<rect x="8" y="12" width="20" height="18" rx="3" fill="#3d4a5c" stroke="#7387a1" stroke-width="1.5"/><rect x="36" y="12" width="20" height="18" rx="3" fill="#7a4b16" stroke="#c98b3a" stroke-width="1.5"/><path d="M18 30v15M46 30v15M18 45h28" stroke="#aab4c0" stroke-width="2" fill="none"/><circle cx="32" cy="45" r="5" fill="#e0a83c"/><path d="M29 45l2 2 4-4" stroke="#1b2230" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="21" r="2" fill="#6fe07a"/>'),
    cleaner: ill('<rect x="10" y="20" width="44" height="32" rx="5" fill="#8a949e" stroke="#c2ccd6" stroke-width="1.5"/><rect x="14" y="28" width="36" height="16" rx="3" fill="#1e5f8f"/><path d="M18 35c3-2.5 6-2.5 9 0s6 2.5 9 0 6-2.5 9 0" stroke="#7fd4ff" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="26" cy="49" r="1.8" fill="#2b3540"/><circle cx="38" cy="49" r="1.8" fill="#2b3540"/><path d="M24 12c2-3 5-4 8-4s6 1 8 4" stroke="#c2ccd6" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="32" cy="6" r="1.6" fill="#7fd4ff"/>'),
    grid: ill('<rect x="14" y="10" width="36" height="44" rx="6" fill="#e8e2d2" stroke="#b8b09a" stroke-width="1.5"/><circle cx="24" cy="22" r="3" fill="#5a5140"/><circle cx="40" cy="22" r="3" fill="#5a5140"/><circle cx="32" cy="32" r="5" fill="#5a5140"/><rect x="25" y="43" width="14" height="4" rx="2" fill="#5a5140"/><path d="M32 54v5" stroke="#7d7460" stroke-width="2.4"/>'),
    terminal: ill('<rect x="6" y="20" width="52" height="24" rx="4" fill="#22272e" stroke="#4b5563" stroke-width="1.5"/><circle cx="15" cy="32" r="4" fill="#d2a13f"/><circle cx="27" cy="32" r="4" fill="#d2a13f"/><circle cx="39" cy="32" r="4" fill="#d2a13f"/><circle cx="51" cy="32" r="4" fill="#d2a13f"/><path d="M15 27v-5M27 27v-5M39 27v-5M51 27v-5" stroke="#8e99a6" stroke-width="1.6"/><path d="M15 37v6M27 37v6M39 37v6M51 37v6" stroke="#c0453a" stroke-width="1.6"/>'),
    ina219: ill('<rect x="10" y="18" width="44" height="28" rx="3" fill="#6a2f8f" stroke="#a05fd0" stroke-width="1.5"/><rect x="16" y="25" width="14" height="14" rx="1.5" fill="#1d2128"/><rect x="36" y="24" width="12" height="5" rx="1" fill="#d7a13c"/><rect x="36" y="34" width="12" height="5" rx="1" fill="#d7a13c"/><path d="M14 12v6M22 12v6M42 12v6M50 12v6" stroke="#c9d2dd" stroke-width="1.6"/><path d="M26 46v6M40 46v6" stroke="#8a5bb5" stroke-width="1.6"/>'),
    esp32: ill('<rect x="14" y="8" width="36" height="48" rx="4" fill="#1c2126" stroke="#4a5560" stroke-width="1.5"/><rect x="16" y="7" width="32" height="9" rx="2" fill="#0d1013"/><path d="M21 12h4M28 12h4M35 12h4M42 12h3" stroke="#7d8791" stroke-width="1.6"/><rect x="22" y="24" width="20" height="16" rx="2" fill="#9aa4ae"/><path d="M26 29h12M26 34h8" stroke="#4c5560" stroke-width="1.4"/><circle cx="20" cy="48" r="1.8" fill="#7be07b"/><path d="M44 22h6M44 30h6M44 38h6" stroke="#d2a13f" stroke-width="1.6"/>'),
    dashboard: ill('<rect x="18" y="4" width="28" height="56" rx="6" fill="#1b2027" stroke="#4c5763" stroke-width="1.5"/><rect x="22" y="12" width="20" height="34" rx="3" fill="#0a0f0d"/><path d="M32 40a14 14 0 0 1 0-22" stroke="#4a5560" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M32 40a14 14 0 0 1-9-24" stroke="#6fe07a" stroke-width="3" fill="none" stroke-linecap="round"/><text x="32" y="33" text-anchor="middle" font-size="7" font-family="monospace" fill="#6fe07a">75%</text><rect x="27" y="52" width="10" height="2.4" rx="1.2" fill="#4c5763"/>'),
    adapter: ill('<rect x="16" y="14" width="32" height="34" rx="5" fill="#e6e9ee" stroke="#aab3bf" stroke-width="1.5"/><rect x="24" y="24" width="16" height="7" rx="1.5" fill="#2b3440"/><rect x="24" y="34" width="16" height="4" rx="1.5" fill="#9aa5b1"/><path d="M32 48v8" stroke="#6b7480" stroke-width="3" stroke-linecap="round"/><path d="M10 22h6M10 30h6M48 22h6M48 30h6" stroke="#ffca3a" stroke-width="1.8" stroke-linecap="round"/>')
  };

  const NODES = {
    solar: {
      name: "Solar panel", sub: "20 Wp · up to 22.2 V", tag: "Source · sunlight", tone: "#ffcf4a", img: "assets/images/vibrocap/photo-solar.png",
      detail: "A 20 Wp solar panel turns sunlight into DC electricity. At peak sun it produces roughly 22.2 V and 1.1 A.",
      facts: ["Peak: 22.2 V / 1.1 A", "Rated 20 Wp"]
    },
    mppt: {
      name: "MPPT controller", sub: "Output set to 14 V / 0.5 A", tag: "Regulator", tone: "#5fa8ff",
      detail: "The MPPT controller harvests as much energy as it can from the panel and steadies the output at 14 V and 0.5 A, the level the supercapacitors need.",
      facts: ["Output: 14 V · 0.5 A", "Needs 12 V+ to charge"]
    },
    cap: {
      name: "Supercapacitor bank", sub: "310 F / 6 = 51.6 F", tag: "Energy storage", tone: "#6fa8ff", img: "assets/images/vibrocap/photo-cap.png",
      detail: "Six 310 F supercapacitors in series store 51.6 F of charge. They fill far faster than a battery: 6 V to 14 V in only 28 minutes at peak sun.",
      facts: ["Bank: 51.6 F", "Charge time: 28 min"]
    },
    lvd: {
      name: "LVD module", sub: "Low Voltage Disconnect at 9.5 V", tag: "Protection", tone: "#5ed0e8",
      detail: "The inverter needs at least 9.5 V to run. The LVD switches the load off at that limit, so the inverter does not flicker on and off as the capacitors drain.",
      facts: ["Cut-off: 9.5 V", "Protects the inverter"]
    },
    inverter: {
      name: "Inverter", sub: "DC → AC for the cleaner", tag: "Converter", tone: "#b48cff",
      detail: "The inverter converts the stored DC power into AC power, which is what the ultrasonic cleaner's heating and transducer circuits expect.",
      facts: ["Input: 9.5 V+ DC", "Output: AC"]
    },
    ats: {
      name: "ATS (auto switch)", sub: "Inverter ↔ PLN wall power", tag: "Automatic transfer", tone: "#ffb45e",
      detail: "The Automatic Transfer Switch watches both power sources. When the inverter shuts down, it moves the cleaner over to the PLN wall supply automatically.",
      facts: ["Sources: inverter + PLN", "Switches without hand input"]
    },
    cleaner: {
      name: "Ultrasonic cleaner", sub: "The end load", tag: "Load", tone: "#7fd4ff", img: "assets/images/vibrocap/photo-cleaner.png",
      detail: "This is the device being powered. Its 40 kHz ultrasonic transducer agitates water hard enough to eliminate mosquito larvae in the tank, which is the exact purpose this VIBROCAP build was specified to serve.",
      facts: ["40 kHz ultrasonic", "Target: mosquito larvae"]
    },
    grid: {
      name: "PLN wall socket", sub: "AC grid backup", tag: "Source · grid", tone: "#e8e2d2",
      detail: "The PLN wall socket supplies AC power whenever the supercapacitors are depleted or sunlight is unavailable.",
      facts: ["AC supply", "Backup source"]
    },
    terminal: {
      name: "Terminal block", sub: "AC inlet and 5 V adapter feed", tag: "Distribution", tone: "#d2a13f",
      detail: "A simple terminal block connects the wall plug to the ATS and feeds a 5 V 2 A adapter that powers the ESP32 monitoring circuit.",
      facts: ["Input: PLN AC", "Feeds: ATS + 5 V adapter"]
    },
    ina219: {
      name: "INA219 sensor", sub: "Measures V · A · W", tag: "Sensing", tone: "#c08cff",
      detail: "The INA219 sits on the charging line between the MPPT controller and the supercapacitors. It measures voltage, current, and power, producing a new reading every 2 seconds.",
      facts: ["Bus: I2C", "Log interval: 2 s"]
    },
    esp32: {
      name: "ESP32", sub: "Local WiFi AP + logger", tag: "Controller", tone: "#6fe07a",
      detail: "The ESP32 reads the INA219, serves the dashboard from its own WiFi hotspot, and saves readings as a CSV file in flash memory (LittleFS).",
      facts: ["Hotspot: VIBROCAP", "Storage: LittleFS CSV"]
    },
    dashboard: {
      name: "Web dashboard", sub: "Phone browser · no internet", tag: "Interface", tone: "#6fe07a", img: "assets/images/vibrocap/dashboard.png",
      detail: "Join the ESP32's WiFi network and open the dashboard in a phone browser. It shows charging time, a live fill gauge, voltage, current, power, a history list, and a CSV download.",
      facts: ["Offline AP mode", "Live gauge + CSV export"]
    },
    adapter: {
      name: "5 V adapter", sub: "Powers the ESP32", tag: "Low-voltage supply", tone: "#e6e9ee",
      detail: "A small 5 V 2 A adapter fed from the PLN terminal keeps the ESP32 running whenever grid power is present, independent of the solar side.",
      facts: ["Output: 5 V · 2 A", "Supplies ESP32"]
    }
  };

  // Simulation constants. Charge rate follows the measured run (6 V to 14 V in 28 min);
  // the drain rate and the 14 V reconnect point are illustrative.
  const V_MIN = 6, V_MAX = 14, V_CUT = 9.5;
  const CHARGE_PER_MIN = (V_MAX - V_MIN) / 28;
  const DRAIN_PER_MIN = 0.6;
  const MIN_SUN = 0.25;

  // Floor plan of the 3D scene: [x, z, label]
  const PLAN = {
    solar: [-3.6, -5, "Solar panel"], mppt: [0, -5, "MPPT"], cap: [3.6, -5, "Supercaps"],
    ats: [-3.6, 0, "Auto switch"], inverter: [0, 0, "Inverter"], lvd: [3.6, 0, "LVD guard"],
    cleaner: [-3.6, 5, "Cleaner"], grid: [0, 5, "PLN wall"], dashboard: [3.6, 5, "Phone view"]
  };
  const CABLES = [
    { id: "charge", tone: 0xffcf4a, path: [[-2.25, -5], [-1.35, -5]] },
    { id: "charge", tone: 0xffcf4a, path: [[1.35, -5], [2.25, -5]] },
    { id: "solar", tone: 0x6fa8ff, path: [[4.95, -5], [5.3, -5], [5.3, 0], [4.95, 0]] },
    { id: "solar", tone: 0x6fa8ff, path: [[2.25, 0], [1.35, 0]] },
    { id: "solar", tone: 0x6fa8ff, path: [[-1.35, -0.4], [-2.25, -0.4]] },
    { id: "grid", tone: 0xffb45e, path: [[-1.35, 5], [-1.8, 5], [-1.8, 0.6], [-2.25, 0.6]] },
    { id: "load", tone: 0x7fd4ff, path: [[-4.95, 0], [-5.3, 0], [-5.3, 5], [-4.95, 5]] }
  ];

  const root = el("div", "vibro-sch vibro-sim");
  const head = el("div", "vc-head");
  head.append(el("div", "vc-title", "Follow the energy"), el("span", "vc-note", "1 second = 1 minute"));
  const status = el("p", "vc-status");
  status.setAttribute("aria-live", "polite");
  const flow = el("div", "gimbal-stage vibro-stage");
  const labels = el("div", "vc-labels");
  const labelNodes = {}, values = {};
  Object.entries(PLAN).forEach(([key, [, , name]]) => {
    const btn = el("button", "vc-node");
    btn.type = "button";
    btn.dataset.key = key;
    btn.style.setProperty("--vc-tone", NODES[key].tone);
    values[key] = el("span");
    values[key].dataset.value = key;
    btn.append(el("strong", null, name), values[key]);
    labelNodes[key] = btn;
    labels.append(btn);
  });
  const tank = el("i", "vc-level");
  const fill = el("i");
  tank.append(fill);
  labelNodes.cap.append(tank);
  flow.append(labels);

  const controls = el("div", "sim-controls");
  const sunLabel = el("label", "sim-slider");
  const sunOut = el("output", null, "80%");
  const sunInput = el("input");
  Object.assign(sunInput, { type: "range", min: "0", max: "100", value: "80" });
  sunLabel.append(el("span", null, "Sunlight"), sunInput, sunOut);
  const loadBtn = el("button", "vc-mode", "Cleaner on");
  loadBtn.type = "button";
  controls.append(sunLabel, loadBtn);

  const parts = el("div", "vc-parts");
  parts.append(el("span", null, "Also inside"));
  ["ina219", "esp32", "terminal", "adapter"].forEach((key) => {
    const btn = el("button", "vc-mode", NODES[key].name);
    btn.type = "button";
    btn.dataset.key = key;
    parts.append(btn);
  });
  const info = el("div", "vc-info");
  root.append(head, status, flow, controls, parts, info, el("p", "vc-note", "Charging follows the measured run. Drain speed and the 14 V reconnect point are illustrative."));

  const viewer = createVibrocapViewer(root);
  let selected = null;
  const select = (key) => {
    const n = NODES[key];
    selected = key;
    root.querySelectorAll("[data-key]").forEach((node) => {
      const on = node.dataset.key === key;
      node.classList.toggle("is-active", on);
      node.setAttribute("aria-pressed", String(on));
    });
    info.style.setProperty("--vc-tone", n.tone);
    const fig = el("div", "vc-figure");
    const main = el("div", "vc-info-main");
    main.append(el("span", "vc-info-tag", n.tag), el("strong", null, n.name), el("p", null, n.detail));
    const facts = el("div", "vc-facts");
    n.facts.forEach((f) => facts.append(el("span", "vc-fact", f)));
    info.replaceChildren(fig, main, facts);
    viewer.attach(fig, key, n.name, `<svg viewBox="0 0 64 64" aria-hidden="true">${ILLUS[key]}</svg>`);
  };
  root.querySelectorAll("[data-key]").forEach((node) => {
    node.addEventListener("click", () => select(node.dataset.key));
  });

  let volts = 11.5, connected = true, cleanerOn = true, raf = 0, last = 0, visible = false;
  let flows = {};
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };

  const paint = () => {
    const sun = Number(sunInput.value) / 100;
    const charging = sun >= MIN_SUN && volts < V_MAX;
    flows = {
      charge: charging,
      solar: cleanerOn && connected,
      grid: cleanerOn && !connected,
      load: cleanerOn
    };
    fill.style.width = `${(100 * (volts - V_MIN) / (V_MAX - V_MIN)).toFixed(1)}%`;
    fill.classList.toggle("is-low", !connected);
    setText(values.solar, sun ? `${Math.round(sun * 100)}% sun` : "Dark");
    setText(values.mppt, charging ? "Charging" : volts >= V_MAX ? "Full" : "Waiting");
    setText(values.cap, `${volts.toFixed(1)} V`);
    setText(values.lvd, connected ? "Connected" : "Cut off");
    setText(values.inverter, flows.solar ? "DC to AC" : "Idle");
    setText(values.ats, connected ? "On stored" : "On PLN");
    setText(values.cleaner, cleanerOn ? "Running" : "Off");
    setText(values.grid, flows.grid ? "Supplying" : "Standby");
    setText(values.dashboard, `${volts.toFixed(1)} V live`);
    setText(sunOut, `${sunInput.value}%`);
    loadBtn.setAttribute("aria-pressed", String(cleanerOn));
    setText(loadBtn, cleanerOn ? "Cleaner on" : "Cleaner off");
    setText(status, !cleanerOn
      ? (charging ? "The cleaner is off, so sunlight is filling the supercapacitors." : "The cleaner is off and nothing is flowing.")
      : connected
        ? "The cleaner is running on stored solar energy."
        : charging
          ? "The store ran low, so wall power took over while the sun refills it."
          : "The store ran low, so wall power is keeping the cleaner running.");
  };

  const tick = (now) => {
    raf = 0;
    if (!visible) return;
    const minutes = Math.min(0.1, (now - last) / 1000);
    last = now;
    const sun = Number(sunInput.value) / 100;
    if (sun >= MIN_SUN) volts += CHARGE_PER_MIN * sun * minutes;
    if (cleanerOn && connected) volts -= DRAIN_PER_MIN * minutes;
    volts = Math.max(V_MIN, Math.min(V_MAX, volts));
    if (connected && volts <= V_CUT) connected = false;
    else if (!connected && volts >= V_MAX) connected = true;
    paint();
    raf = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  });
  io.observe(root);
  sunInput.addEventListener("input", paint);
  loadBtn.addEventListener("click", () => { cleanerOn = !cleanerOn; paint(); });

  const isLight = () => (document.documentElement.dataset.theme || document.body.dataset.theme) === "light";
  let themeObserver = null;
  const dispose3D = mountSim3D(root, flow, "3D view of the VIBROCAP energy path. Drag to orbit, click a part for details.", async ({ T, scene, camera, controls: orbit }) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 700px), (pointer: coarse)").matches;
    const FLOOR = -0.3;
    const factories = createVibrocapModelFactories(T);
    const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
      const mesh = new T.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };
    const rng = (() => { let s = 1218; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

    // Materials that change between Doomsday (dark) and God Emperor (light)
    const stone = new T.MeshStandardMaterial({ roughness: 0.62, metalness: 0.25, flatShading: true });
    const obsidian = new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.45, flatShading: true });
    const trim = new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.85 });
    const glows = [];
    const glowMat = (params, Type = T.MeshBasicMaterial) => {
      const m = new Type({ transparent: true, depthWrite: false, ...params });
      glows.push(m);
      return m;
    };

    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = haloCanvas.height = 64;
    const hc = haloCanvas.getContext("2d");
    const fade = hc.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, "rgba(255,255,255,1)");
    fade.addColorStop(0.3, "rgba(255,255,255,0.42)");
    fade.addColorStop(1, "rgba(255,255,255,0)");
    hc.fillStyle = fade;
    hc.fillRect(0, 0, 64, 64);
    const haloMap = new T.CanvasTexture(haloCanvas);
    const halo = (parent, color, size, x = 0, y = 0, z = 0) => {
      const s = new T.Sprite(glowMat({ map: haloMap, color }, T.SpriteMaterial));
      s.scale.setScalar(size);
      s.position.set(x, y, z);
      parent.add(s);
      return s;
    };

    // Floor: cracked slabs that dissolve at the rim, with two rune circles turning above them
    const texSize = small ? 512 : 1024;
    const disc = (radius, y) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = texSize;
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      const geometry = new T.CircleGeometry(radius, 64);
      geometry.rotateX(-Math.PI / 2);
      return { canvas, map, geometry, y };
    };
    const slab = disc(11, FLOOR);
    const floor = add(scene, slab.geometry, new T.MeshStandardMaterial({ map: slab.map, transparent: true, roughness: 0.7, metalness: 0.2 }), 0, FLOOR, 0);
    floor.renderOrder = -2;
    const runeDiscs = [[8.6, 0.96, 46], [5.6, 0.95, 30]].map(([radius, edge, count], i) => {
      const d = disc(radius, 0);
      const mesh = add(scene, d.geometry, glowMat({ map: d.map, opacity: 0.6 }), 0, FLOOR + 0.02 + i * 0.01, 0);
      mesh.renderOrder = -1;
      return { ...d, mesh, edge, count };
    });
    const drawFloor = (light) => {
      const S = texSize, c = S / 2, g = slab.canvas.getContext("2d");
      let seed = 77;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      g.clearRect(0, 0, S, S);
      const rings = [0, 0.16, 0.34, 0.54, 0.76, 1];
      for (let r = 0; r < 5; r++) {
        const n = [6, 10, 16, 22, 28][r], off = rand();
        for (let k = 0; k < n; k++) {
          const a0 = (k + off) / n * Math.PI * 2, a1 = (k + 1 + off) / n * Math.PI * 2, v = rand();
          g.beginPath();
          g.arc(c, c, rings[r + 1] * c, a0, a1);
          g.arc(c, c, rings[r] * c, a1, a0, true);
          g.closePath();
          g.fillStyle = light ? `hsl(40 ${34 + v * 14}% ${74 + v * 12}%)` : `hsl(150 ${18 + v * 12}% ${7 + v * 7}%)`;
          g.fill();
          g.strokeStyle = light ? "rgba(120,86,26,0.5)" : "rgba(0,0,0,0.9)";
          g.lineWidth = S / 300;
          g.stroke();
        }
      }
      g.strokeStyle = light ? "rgba(196,140,34,0.75)" : "rgba(84,255,140,0.5)";
      g.lineWidth = S / 620;
      for (let k = 0; k < 15; k++) {
        let a = rand() * Math.PI * 2, r = (0.12 + rand() * 0.5) * c;
        g.beginPath();
        g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
        for (let j = 0; j < 7; j++) {
          a += (rand() - 0.5) * 0.22;
          r += rand() * 0.07 * c;
          g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
        }
        g.stroke();
      }
      const rim = g.createRadialGradient(c, c, c * 0.55, c, c, c);
      rim.addColorStop(0, "rgba(0,0,0,1)");
      rim.addColorStop(1, "rgba(0,0,0,0)");
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = rim;
      g.fillRect(0, 0, S, S);
      g.globalCompositeOperation = "source-over";
      slab.map.needsUpdate = true;

      runeDiscs.forEach(({ canvas, map, edge, count }, i) => {
        const q = canvas.getContext("2d");
        q.clearRect(0, 0, S, S);
        q.strokeStyle = light ? "#a8741a" : "#63ff98";
        q.lineCap = "round";
        const ring = (r, w) => { q.lineWidth = w * S / 1024; q.beginPath(); q.arc(c, c, r * c, 0, Math.PI * 2); q.stroke(); };
        ring(edge, 4);
        ring(edge - 0.12, 2);
        ring(edge - 0.15, 1.5);
        for (let k = 0; k < count; k++) {
          q.save();
          q.translate(c, c);
          q.rotate(k / count * Math.PI * 2);
          q.translate(0, -(edge - 0.06) * c);
          const h = 0.034 * c;
          q.lineWidth = 3.4 * S / 1024;
          q.beginPath();
          q.moveTo(0, -h);
          q.lineTo(0, h);
          for (let b = 0; b < 2; b++) {
            const y = (rand() * 1.6 - 1) * h, side = rand() > 0.5 ? 1 : -1;
            q.moveTo(0, y);
            q.lineTo(side * h * 0.75, y + h * (rand() > 0.5 ? 0.6 : -0.6));
          }
          q.stroke();
          q.restore();
        }
        // Interlocking polygons inside each circle
        const sides = i ? 4 : 3, r = (edge - 0.15) * c;
        q.lineWidth = 2 * S / 1024;
        for (let p = 0; p < 2; p++) {
          q.beginPath();
          for (let k = 0; k <= sides; k++) {
            const a = (k + p / 2) / sides * Math.PI * 2;
            q[k ? "lineTo" : "moveTo"](c + Math.cos(a) * r, c + Math.sin(a) * r);
          }
          q.stroke();
        }
        map.needsUpdate = true;
      });
    };

    const rimLight = new T.PointLight(0x54ff90, 60, 22, 1.7);
    rimLight.position.set(0, 4.5, -6.5);
    scene.add(rimLight);

    // Each part stands on its own plinth
    const nodes = {}, seals = {};
    const baseGeo = new T.CylinderGeometry(1.36, 1.46, 0.16, 8), capGeo = new T.CylinderGeometry(1.24, 1.32, 0.14, 8), bandGeo = new T.CylinderGeometry(1.33, 1.33, 0.035, 8);
    const sealGeo = new T.RingGeometry(1.09, 1.17, 8);
    sealGeo.rotateX(-Math.PI / 2);
    sealGeo.rotateY(Math.PI / 8);
    Object.entries(PLAN).forEach(([key, [x, z]]) => {
      const g = new T.Group();
      g.position.set(x, 0, z);
      g.userData.key = key;
      for (const [geo, m, y] of [[baseGeo, stone, FLOOR + 0.08], [bandGeo, trim, FLOOR + 0.165], [capGeo, stone, -0.07]]) add(g, geo, m, 0, y).rotation.y = Math.PI / 8;
      seals[key] = add(g, sealGeo, glowMat({ color: NODES[key].tone }), 0, 0.012);
      seals[key].rotation.y = Math.PI / 8;
      const model = factories[key]();
      const box = new T.Box3().setFromObject(model);
      const size = box.getSize(new T.Vector3()), center = box.getCenter(new T.Vector3());
      const k = 1.85 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(k);
      model.position.set(-center.x * k, -box.min.y * k, -center.z * k);
      const holder = new T.Group();
      holder.add(model);
      g.add(holder);
      scene.add(g);
      nodes[key] = { group: g, holder, height: size.y * k };
    });
    const capMats = new Set();
    nodes.cap.holder.traverse((o) => { if (o.material && o.material.color && o.material.color.getHex() === 0x214ca8) capMats.add(o.material); });
    const capHalo = halo(nodes.cap.group, 0x4f9dff, 3.4, 0, nodes.cap.height * 0.55, 0);

    // Sparks that jump across the supercapacitors while they charge
    const ARC = 9;
    const arcs = Array.from({ length: 3 }, () => {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.BufferAttribute(new Float32Array(ARC * 3), 3));
      const line = new T.Line(geometry, glowMat({ color: 0xa9d4ff }, T.LineBasicMaterial));
      line.frustumCulled = false;
      nodes.cap.group.add(line);
      return line;
    });
    const strike = (line) => {
      const p = line.geometry.attributes.position, y = nodes.cap.height;
      const ax = Math.random() * 1.6 - 0.8, bx = Math.random() * 1.6 - 0.8, az = Math.random() * 0.8 - 0.4, bz = Math.random() * 0.8 - 0.4;
      for (let i = 0; i < ARC; i++) {
        const t = i / (ARC - 1), j = Math.sin(t * Math.PI);
        p.setXYZ(i, ax + (bx - ax) * t + (Math.random() - 0.5) * 0.22 * j, y + 0.05 + j * 0.42 + (Math.random() - 0.5) * 0.16 * j, az + (bz - az) * t + (Math.random() - 0.5) * 0.22 * j);
      }
      p.needsUpdate = true;
    };

    // Armoured conduits with a lit core
    const UP = new T.Vector3(0, 1, 0), CONDUIT = FLOOR + 0.1;
    const cables = CABLES.map(({ id, tone, path }) => {
      const pts = path.map(([x, z]) => new T.Vector3(x, CONDUIT, z));
      const lengths = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
      const total = lengths.reduce((a, b) => a + b, 0);
      const core = glowMat({ color: tone });
      pts.slice(1).forEach((p, i) => {
        const mid = p.clone().add(pts[i]).multiplyScalar(0.5), turn = new T.Quaternion().setFromUnitVectors(UP, p.clone().sub(pts[i]).normalize());
        add(scene, new T.CylinderGeometry(0.1, 0.1, lengths[i], 8), obsidian).position.copy(mid);
        scene.children[scene.children.length - 1].quaternion.copy(turn);
        const lit = add(scene, new T.CylinderGeometry(0.035, 0.035, lengths[i], 6), core, mid.x, mid.y + 0.09, mid.z);
        lit.quaternion.copy(turn);
        add(scene, new T.SphereGeometry(0.13, 10, 8), trim).position.copy(p);
        for (let d = 0.35; d < lengths[i]; d += 0.75) {
          const clamp = add(scene, new T.CylinderGeometry(0.13, 0.13, 0.09, 8), trim);
          clamp.position.lerpVectors(pts[i], p, d / lengths[i]);
          clamp.quaternion.copy(turn);
        }
      });
      const count = Math.max(2, Math.round(total / 0.8));
      const pulses = Array.from({ length: count }, () => halo(scene, tone, 0.62));
      return { id, pts, lengths, total, pulses, core };
    });
    const along = (cable, distance, out) => {
      let d = distance % cable.total, i = 0;
      while (i < cable.lengths.length - 1 && d > cable.lengths[i]) d -= cable.lengths[i++];
      out.lerpVectors(cable.pts[i], cable.pts[i + 1], Math.min(1, d / cable.lengths[i]));
      out.y += 0.12;
    };

    const sunAt = new T.Vector3(-4.9, 2.6, -6.1), panelAt = new T.Vector3(-3.6, 0.35, -5);
    const sunBall = add(scene, new T.IcosahedronGeometry(0.34, 2), glowMat({ color: 0xffdf86 }));
    sunBall.position.copy(sunAt);
    const sunHalo = halo(scene, 0xffb52e, 2.6, ...sunAt.toArray());
    const ray = add(scene, new T.CylinderGeometry(0.26, 0.95, sunAt.distanceTo(panelAt), 24, 1, true), glowMat({ color: 0xffd76a, side: T.DoubleSide }));
    ray.position.copy(sunAt).add(panelAt).multiplyScalar(0.5);
    ray.quaternion.setFromUnitVectors(UP, sunAt.clone().sub(panelAt).normalize());

    const lamp = (key) => {
      const ball = add(nodes[key].group, new T.SphereGeometry(0.1, 14, 10), new T.MeshBasicMaterial(), 0.95, 0.12, -0.55);
      return { ball, glow: halo(nodes[key].group, 0xffffff, 0.8, 0.95, 0.12, -0.55) };
    };
    const lvdLamp = lamp("lvd"), atsLamp = lamp("ats");
    const setLamp = (l, hex) => { l.ball.material.color.setHex(hex); l.glow.material.color.setHex(hex); };
    const bubbleMat = glowMat({ color: 0xbfeaff, opacity: 0.75 });
    const bubbles = Array.from({ length: 10 }, (_, i) => add(nodes.cleaner.group, new T.SphereGeometry(0.05 + (i % 3) * 0.02, 8, 6), bubbleMat, Math.sin(i * 2.4) * 0.6, 0, Math.cos(i * 3.7) * 0.36));

    const EMBERS = small ? 45 : 110;
    const emberPos = new Float32Array(EMBERS * 3), emberSpeed = [];
    for (let i = 0; i < EMBERS; i++) {
      emberPos.set([(rng() - 0.5) * 15, rng() * 5, (rng() - 0.5) * 14 - 1], i * 3);
      emberSpeed.push(0.12 + rng() * 0.35);
    }
    const emberGeo = new T.BufferGeometry();
    emberGeo.setAttribute("position", new T.BufferAttribute(emberPos, 3));
    const embers = new T.Points(emberGeo, glowMat({ map: haloMap, color: 0x7dffab, size: 0.15, opacity: 0.8 }, T.PointsMaterial));
    embers.frustumCulled = false;
    scene.add(embers);

    let light = false;
    const applyTheme = () => {
      light = isLight();
      stone.color.setHex(light ? 0xe6d6b2 : 0x26362d);
      obsidian.color.setHex(light ? 0xa98b56 : 0x17231c);
      trim.color.setHex(light ? 0xc8962e : 0x5f9c76);
      rimLight.color.setHex(light ? 0xffd27a : 0x54ff90);
      rimLight.intensity = light ? 24 : 60;
      embers.material.color.setHex(light ? 0xb8801f : 0x7dffab);
      glows.forEach((m) => { m.blending = light ? T.NormalBlending : T.AdditiveBlending; m.needsUpdate = true; });
      drawFloor(light);
    };
    applyTheme();
    if (themeObserver) themeObserver.disconnect();
    themeObserver = new MutationObserver(() => { if (isLight() !== light) applyTheme(); });
    [document.documentElement, document.body].forEach((n) => themeObserver.observe(n, { attributes: true, attributeFilter: ["data-theme"] }));

    const canvas = flow.querySelector("canvas");
    const raycaster = new T.Raycaster(), pointer = new T.Vector2();
    let down = null;
    canvas.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
    canvas.addEventListener("click", (e) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const r = canvas.getBoundingClientRect();
      pointer.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(Object.values(nodes).map((n) => n.group), true).find((h) => !h.object.isSprite && !h.object.isLine);
      let node = hit && hit.object;
      while (node && !node.userData.key) node = node.parent;
      if (node) select(node.userData.key);
    });

    orbit.minPolarAngle = 0.45;
    orbit.maxPolarAngle = 1.1;
    orbit.minAzimuthAngle = -0.5;
    orbit.maxAzimuthAngle = 0.5;
    orbit.target.set(0, 0.2, 0.5);
    camera.position.set(1.2, 11, 12);
    const corners = [];
    for (const x of [-5.5, 5.5]) for (const [y, z] of [[FLOOR, 7.7], [FLOOR, -6.2], [3.2, -6.2]]) corners.push(new T.Vector3(x, y, z));
    const dir = new T.Vector3(), right = new T.Vector3(), up = new T.Vector3(), v = new T.Vector3();
    let time = 0, nextStrike = 0;

    return (dt) => {
      if (!calm) time += dt;
      const sun = Number(sunInput.value) / 100, stored = (volts - V_MIN) / (V_MAX - V_MIN);
      const breathe = 0.85 + 0.15 * Math.sin(time * 2.2);
      cables.forEach((cable) => {
        const live = Boolean(flows[cable.id]);
        cable.core.opacity = live ? 0.9 : 0.14;
        cable.pulses.forEach((p, i) => {
          p.visible = live;
          if (live) along(cable, time * 1.3 + i * cable.total / cable.pulses.length, p.position);
        });
      });
      runeDiscs[0].mesh.rotation.y = time * 0.045;
      runeDiscs[1].mesh.rotation.y = -time * 0.07;
      runeDiscs.forEach(({ mesh }) => { mesh.material.opacity = (light ? 0.6 : 0.42) * breathe; });
      sunBall.scale.setScalar(0.5 + sun * 0.6);
      sunBall.material.opacity = 0.2 + sun * 0.8;
      sunHalo.material.opacity = sun * 0.85;
      sunHalo.scale.setScalar(1.4 + sun * 1.8 * breathe);
      ray.material.opacity = sun * 0.2;
      ray.visible = sun > 0;

      capMats.forEach((m) => { m.emissive.setHex(0x3b82ff); m.emissiveIntensity = stored * 1.1; });
      capHalo.material.opacity = stored * 0.5 * breathe;
      nextStrike -= dt;
      if (nextStrike <= 0) { arcs.forEach(strike); nextStrike = 0.09; }
      arcs.forEach((a, i) => { a.visible = !calm && Boolean(flows.charge) && Math.sin(time * 7 + i * 2.1) > 0.1; });

      setLamp(lvdLamp, connected ? 0x35e06f : 0xff3326);
      setLamp(atsLamp, connected ? 0x6fa8ff : 0xffb45e);
      nodes.cleaner.holder.position.x = cleanerOn && !calm ? Math.sin(time * 60) * 0.012 : 0;
      bubbles.forEach((b, i) => {
        const t = (time * 0.7 + i * 0.37) % 1;
        b.visible = cleanerOn;
        b.position.y = nodes.cleaner.height + t * 0.5;
        b.scale.setScalar(1 - t * 0.7);
      });
      const live = { solar: sun > 0, mppt: flows.charge, cap: stored > 0.02, lvd: connected, inverter: flows.solar, ats: cleanerOn, cleaner: cleanerOn, grid: flows.grid, dashboard: true };
      Object.entries(seals).forEach(([key, seal]) => {
        const on = key === selected;
        seal.material.opacity = on ? 1 : live[key] ? 0.6 * breathe : 0.12;
        seal.scale.setScalar(on ? 1.03 : 1);
      });
      if (!calm) {
        for (let i = 0; i < EMBERS; i++) {
          const n = i * 3 + 1;
          emberPos[n] += emberSpeed[i] * dt;
          if (emberPos[n] > 5) emberPos[n] = FLOOR;
        }
        emberGeo.attributes.position.needsUpdate = true;
      }

      // Fit the whole floor plan, labels included, at any aspect ratio and orbit angle
      dir.copy(camera.position).sub(orbit.target).normalize();
      right.set(0, 1, 0).cross(dir).normalize();
      up.copy(dir).cross(right);
      const tan = Math.tan(camera.fov * Math.PI / 360);
      let distance = 0;
      corners.forEach((c) => {
        v.copy(c).sub(orbit.target);
        distance = Math.max(distance, v.dot(dir) + Math.max(Math.abs(v.dot(right)) / (tan * camera.aspect), Math.abs(v.dot(up)) / tan));
      });
      camera.position.copy(orbit.target).addScaledVector(dir, distance * 1.02);
      camera.lookAt(orbit.target);
      camera.updateMatrixWorld();
      const w = flow.clientWidth, h = flow.clientHeight;
      Object.entries(PLAN).forEach(([key, [x, z]]) => {
        v.set(x, FLOOR, z + 1.3).project(camera);
        labelNodes[key].style.transform = `translate(-50%, 0) translate(${((v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px)`;
      });
    };
  });

  select("solar");
  paint();
  root._cleanup = () => {
    visible = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    viewer.dispose();
    if (themeObserver) themeObserver.disconnect();
    dispose3D();
  };
  return root;
}

/* ---------- Shared 3D stage for the interactive demos ---------- */
// build(ctx) returns update(dt); loading, visibility, sizing and disposal live here
function mountSim3D(root, stage, label, build) {
  const phone = window.matchMedia("(pointer: coarse)").matches;
  const makeCanvas = () => {
    const c = el("canvas");
    c.setAttribute("aria-label", label);
    c.addEventListener("webglcontextlost", () => {
      if (disposed || c !== canvas || !update) return;
      unload();
      if (visible) load();
    });
    return c;
  };
  let canvas = makeCanvas();
  const message = el("span", "gimbal-message", "Loading 3D");
  stage.append(canvas, message);
  let ctx = null, update = null, loading = false, disposed = false, visible = false, far = false, raf = 0, last = 0;

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!ctx || !w || !h) return;
    ctx.renderer.setSize(w, h, false);
    ctx.camera.aspect = w / h;
    ctx.camera.updateProjectionMatrix();
  };
  const tick = (now) => {
    raf = 0;
    if (disposed || !visible || !update) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    update(dt);
    ctx.controls.update();
    ctx.renderer.render(ctx.scene, ctx.camera);
    if (ctx.afterRender) ctx.afterRender();
    raf = requestAnimationFrame(tick);
  };
  const start = () => {
    if (disposed || !visible || !update || raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const release = () => {
    if (!ctx) return;
    ctx.controls.dispose();
    [ctx.scene, ...(ctx.extraScenes || [])].forEach((s) => s.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      [].concat(o.material || []).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    }));
    ctx.envTarget.dispose();
    ctx.renderer.dispose();
    ctx.renderer.forceContextLoss();
    ctx = null;
  };
  // Phones only keep a few WebGL contexts alive, so scenes far off screen are dropped and rebuilt on return
  const unload = () => {
    if (!update) return;
    cancelAnimationFrame(raf);
    raf = 0;
    update = null;
    release();
    const fresh = makeCanvas();
    canvas.replaceWith(fresh);
    canvas = fresh;
    loading = false;
    message.hidden = false;
    root.classList.remove("is-ready");
  };
  const load = async () => {
    if (loading || disposed) return;
    loading = true;
    try {
      const [T, { STLLoader }, { OrbitControls }, { toCreasedNormals }, { RoomEnvironment }] = await loadSimThree();
      if (disposed) return;
      const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1.25 : 1.5));
      renderer.toneMapping = T.ACESFilmicToneMapping;
      const scene = new T.Scene();
      const pmrem = new T.PMREMGenerator(renderer);
      const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
      pmrem.dispose();
      scene.environment = envTarget.texture;
      scene.environmentIntensity = 0.55;
      const key = new T.DirectionalLight(0xffffff, 2);
      key.position.set(3, 5, 4);
      scene.add(key);
      const camera = new T.PerspectiveCamera(30, 1.5, 0.1, 100);
      const controls = new OrbitControls(camera, canvas);
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.enableDamping = true;
      canvas.style.touchAction = "pan-y";
      ctx = { T, renderer, scene, camera, controls, envTarget };
      const loader = new STLLoader();
      ctx.loadSTL = async (src) => {
        const raw = await loader.loadAsync(src);
        const geometry = toCreasedNormals(raw, 0.6);
        if (geometry !== raw) raw.dispose();
        return geometry;
      };
      const ready = await build(ctx);
      if (disposed) { release(); return; }
      update = ready;
      message.hidden = true;
      root.classList.add("is-ready");
      resize();
      start();
      if (phone && far) unload();
    } catch (err) {
      if (disposed) { release(); return; }
      console.warn(`${label} unavailable:`, err);
      message.textContent = "3D is not available in this browser";
    }
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) { load(); start(); }
  });
  io.observe(stage);
  const farIo = new IntersectionObserver(([entry]) => {
    far = !entry.isIntersecting;
    if (phone && far) unload();
  }, { rootMargin: "150% 0px" });
  farIo.observe(stage);
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  return () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    farIo.disconnect();
    ro.disconnect();
    // While build() is still loading, load() releases the scene itself
    if (update) release();
  };
}

/* ---------- Smart Hydration Bottle: interactive demo ---------- */
function buildBottleSimulator() {
  // Calibration values from the firmware, in millimetres and millilitres
  const EMPTY_MM = 272, FULL_MM = 70, CAPACITY = 700;
  const PARTS = {
    tof: ["Distance sensor", "The VL53L0X sits inside the cap, fires invisible laser light at the water and times its return."],
    esp: ["ESP32-C3", "The small computer that turns distance into millilitres and hosts the phone dashboard over its own WiFi. It sits in the base, clear of the steel bottle."],
    leds: ["LED ring", "Twelve lights in two grooves around the case: red below half, amber above it, green when full."],
    buzzer: ["Buzzer", "Beeps when you ask the bottle where it is."],
    battery: ["Battery", "A rechargeable LiPo cell keeps the electronics running away from a socket."]
  };
  const root = el("div", "vibro-sch bottle-sim");
  const head = el("div", "vc-head");
  const buttons = el("div", "vc-modes");
  const button = (parent, label, pressed) => {
    const b = el("button", "vc-mode", label);
    b.type = "button";
    if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
    parent.append(b);
    return b;
  };
  const insideBtn = button(buttons, "See inside", true);
  const apartBtn = button(buttons, "Take apart", false);
  const findBtn = button(buttons, "Find my bottle");
  head.append(el("div", "vc-title", "How does a bottle know you are thirsty?"), buttons);
  const status = el("p", "vc-status");
  status.setAttribute("aria-live", "polite");
  const stage = el("div", "gimbal-stage bottle-stage");

  const controls = el("div", "sim-controls");
  const slider = el("label", "sim-slider");
  const input = el("input");
  Object.assign(input, { type: "range", min: "0", max: String(CAPACITY), step: "10", value: "520" });
  const inputOut = el("output");
  slider.append(el("span", null, "Water"), input, inputOut);
  controls.append(slider);
  const drinkBtn = button(controls, "Drink 150 mL");
  const refillBtn = button(controls, "Refill");

  const readout = el("div", "gimbal-readout");
  const cell = (label) => {
    const box = el("div"), value = el("strong");
    box.append(el("span", null, label), value);
    readout.append(box);
    return value;
  };
  const distanceOut = cell("Sensor to water"), volumeOut = cell("Water left"), levelOut = cell("Level"), statusOut = cell("Status");

  const parts = el("div", "vc-parts");
  parts.append(el("span", null, "Find a part"));
  const partInfo = el("p", "vc-note bottle-part", "Pick a part to see where it sits.");
  let selected = null, water = 520, shown = 520, apart = false, inside = true, findStart = -Infinity;
  const partButtons = Object.entries(PARTS).map(([key, [name, text]]) => {
    const b = button(parts, name, false);
    b.addEventListener("click", () => {
      selected = selected === key ? null : key;
      if (selected) apart = true;
      partInfo.textContent = selected ? text : "Pick a part to see where it sits.";
      partButtons.forEach(([k, node]) => node.setAttribute("aria-pressed", String(k === selected)));
      sync();
    });
    return [key, b];
  });

  const steps = el("ol", "gimbal-steps");
  [["Measure", "Light from the cap bounces off the water surface."], ["Work out", "A longer trip means less water, so distance becomes millilitres."], ["Tell you", "The ring changes colour and the phone dashboard updates."]]
    .forEach(([title, text]) => {
      const li = el("li");
      li.append(el("strong", null, title), el("span", null, text));
      steps.append(li);
    });
  root.append(head, status, stage, controls, readout, parts, partInfo, steps,
    el("p", "vc-note", "The case and screw lid are the real printed parts. The steel bottle, cap and electronics are drawn to fit them."));

  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const findAge = () => (performance.now() - findStart) / 1000;
  const level = () => {
    const pct = water / CAPACITY * 100;
    const name = pct > 60 ? "Optimal" : pct > 20 ? "Time to drink" : "Dehydrated";
    return pct >= 100 ? { name, color: 0x35e06f, text: "The bottle is full, so the ring glows green." }
      : pct >= 50 ? { name, color: 0xffa51f, text: "At least half is left. The ring is amber." }
        : { name, color: 0xff3326, text: "Less than half is left. The ring turns red as a nudge to drink." };
  };
  const sync = () => {
    const now = level();
    input.value = String(water);
    setText(inputOut, `${water} mL`);
    setText(distanceOut, `${Math.round(EMPTY_MM - (EMPTY_MM - FULL_MM) * water / CAPACITY)} mm`);
    setText(volumeOut, `${water} mL`);
    setText(levelOut, `${Math.round(water / CAPACITY * 100)}%`);
    setText(statusOut, now.name);
    setText(status, findAge() < 3 ? "Beep, beep. The ring cycles through every colour so you can spot the bottle." : now.text);
    insideBtn.setAttribute("aria-pressed", String(inside));
    apartBtn.setAttribute("aria-pressed", String(apart));
    setText(apartBtn, apart ? "Put together" : "Take apart");
    drinkBtn.disabled = water === 0;
  };
  const setWater = (v) => { water = Math.max(0, Math.min(CAPACITY, v)); sync(); };
  input.addEventListener("input", () => setWater(Number(input.value)));
  drinkBtn.addEventListener("click", () => setWater(water - 150));
  refillBtn.addEventListener("click", () => setWater(CAPACITY));
  insideBtn.addEventListener("click", () => { inside = !inside; sync(); });
  apartBtn.addEventListener("click", () => { apart = !apart; sync(); });
  findBtn.addEventListener("click", () => { findStart = performance.now(); sync(); setTimeout(sync, 3050); });

  const dispose = mountSim3D(root, stage, "3D smart bottle. Drag to orbit.", async ({ T, scene, camera, controls: orbit, loadSTL }) => {
    const [caseGeo, lidGeo] = await Promise.all([loadSTL("assets/models/h2o-halo-bottle.stl"), loadSTL("assets/models/h2o-halo-lid.stl")]);
    // Everything inside `world` is in millimetres, with y = 0 at the floor the steel bottle rests on
    const world = new T.Group();
    world.scale.setScalar(0.01);
    scene.add(world);
    const mat = (color, roughness = 0.5, metalness = 0, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
      const mesh = new T.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };
    const group = (parent) => { const g = new T.Group(); parent.add(g); return g; };

    const shellMat = mat(0xf2f4f2, 0.5, 0.05, { transparent: true, side: T.DoubleSide });
    const lidMat = mat(0xe4e9e5, 0.46, 0.05, { transparent: true, side: T.DoubleSide });
    const steelMat = mat(0xd5dde0, 0.24, 0.9, { transparent: true, side: T.DoubleSide });
    const capMat = mat(0x1f2a24, 0.5, 0.2, { transparent: true, side: T.DoubleSide });
    add(world, caseGeo, shellMat).renderOrder = 4;
    // The lid screws in from below, thread upwards
    const lid = add(world, lidGeo, lidMat, 0, -53);
    lid.rotation.z = Math.PI;
    lid.renderOrder = 4;

    const BOTTOM = 3, SENSOR_Y = BOTTOM + EMPTY_MM;
    const inner = group(world);
    const profile = [[0, 0.6], [33, 0.6], [36.4, 4], [36.4, 208], [34.5, 222], [28, 235], [24.5, 241], [24.5, 272]].map(([x, y]) => new T.Vector2(x, y));
    add(inner, new T.LatheGeometry(profile, 72), steelMat).renderOrder = 3;
    const waterGeo = new T.CylinderGeometry(35.4, 35.4, 1, 64, 1, true);
    waterGeo.translate(0, 0.5, 0);
    const waterBody = add(inner, waterGeo, mat(0x2f9be0, 0.12, 0, { transparent: true, opacity: 0.6, depthWrite: false }), 0, BOTTOM);
    waterBody.renderOrder = 1;
    const surfaceGeo = new T.CircleGeometry(35.4, 64);
    surfaceGeo.rotateX(-Math.PI / 2);
    const surface = add(inner, surfaceGeo, mat(0x8fd6ff, 0.08, 0.1, { transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }));
    surface.renderOrder = 2;

    const beamGeo = new T.CylinderGeometry(1.4, 7, 1, 32, 1, true);
    beamGeo.translate(0, -0.5, 0);
    const beam = add(world, beamGeo, new T.MeshBasicMaterial({ color: 0xff5a7a, transparent: true, opacity: 0.4, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
    const pulseGeo = new T.TorusGeometry(6, 1.1, 8, 32);
    pulseGeo.rotateX(Math.PI / 2);
    const pulse = add(world, pulseGeo, new T.MeshBasicMaterial({ color: 0xff8aa0, transparent: true }));
    beam.renderOrder = pulse.renderOrder = 2;

    const groups = {};
    Object.keys(PARTS).forEach((key) => { groups[key] = group(world); });
    const black = () => mat(0x15181b, 0.5), metal = () => mat(0xc9d0d6, 0.28, 0.85);

    // Cap, with the sensor looking down through the neck
    const top = group(world);
    const capProfile = [[24, 262], [29, 262], [30, 264], [30, 290], [26, 295], [0, 295]].map(([x, y]) => new T.Vector2(x, y));
    add(top, new T.LatheGeometry(capProfile, 56), capMat).renderOrder = 3;
    top.add(groups.tof);
    add(groups.tof, new T.BoxGeometry(25, 1.8, 13), mat(0x4b2c86, 0.5), 0, SENSOR_Y + 3);
    add(groups.tof, new T.BoxGeometry(6, 2.2, 3.4), black(), 0, SENSOR_Y + 1.1);
    for (const x of [-9, 9]) add(groups.tof, new T.CylinderGeometry(1.6, 1.6, 3, 16), metal(), x, SENSOR_Y + 4.4);

    // Round board in the base: connectors face the bottle, the ESP32 faces the lid
    const board = group(world);
    const boardGeo = new T.CylinderGeometry(40, 40, 1.6, 56);
    add(board, boardGeo, mat(0x126b3c, 0.5), 0, -18);
    add(board, new T.BoxGeometry(9, 3.4, 7.5), metal(), 0, -20.6, -37);
    for (const x of [-16, 0, 16]) add(board, new T.BoxGeometry(8, 5, 6), mat(0xe8e4d6, 0.6), x, -14.8, 22);
    board.add(groups.esp, groups.buzzer);
    add(groups.esp, new T.BoxGeometry(18, 0.9, 20), black(), -18, -19.3, 8);
    add(groups.esp, new T.BoxGeometry(16, 2.6, 13), metal(), -18, -21, 11);
    add(groups.buzzer, new T.CylinderGeometry(6, 6, 7, 32), black(), 22, -22.3, 14);
    add(groups.buzzer, new T.CylinderGeometry(1.4, 1.4, 0.4, 16), metal(), 22, -26, 14);
    add(groups.battery, new T.BoxGeometry(50, 7, 34), mat(0xb9c3cb, 0.35, 0.5), 0, -32, -6);
    add(groups.battery, new T.BoxGeometry(5, 7.2, 34.2), mat(0xe0a63b, 0.5), -23, -32, -6);

    // Six lights in each of the two grooves around the case
    const leds = Array.from({ length: 12 }, (_, i) => {
      const a = ((i < 6 ? -60 : 120) + (i % 6) * 24) * Math.PI / 180;
      const led = add(groups.leds, new T.BoxGeometry(2.4, 6, 6), new T.MeshBasicMaterial({ toneMapped: false }), Math.cos(a) * 42.4, 26, Math.sin(a) * 42.4);
      led.rotation.y = -a;
      return led;
    });
    const halos = [1, -1].map((side) => {
      const light = new T.PointLight(0xffffff, 1, 2.2, 1.6);
      light.position.set(side * 75, 26, 0);
      groups.leds.add(light);
      return light;
    });

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    orbit.autoRotate = !calm;
    orbit.autoRotateSpeed = 0.9;
    orbit.minPolarAngle = 0.6;
    orbit.maxPolarAngle = 1.9;
    camera.position.set(4.4, 1, 2.2);
    const dir = new T.Vector3(), color = new T.Color(), target = new T.Color();
    let explode = 0, opacity = 0.24, time = 0;

    return (dt) => {
      time += dt;
      const ease = 1 - Math.exp(-dt * 5);
      explode += ((apart ? 1 : 0) - explode) * ease;
      opacity += ((inside ? 0.24 : 1) - opacity) * ease;
      shown += (water - shown) * ease;
      [shellMat, lidMat, steelMat, capMat].forEach((m) => { m.opacity = opacity; m.depthWrite = opacity > 0.9; });
      inner.position.y = 120 * explode;
      top.position.y = 175 * explode;
      board.position.y = -55 * explode;
      groups.battery.position.y = -80 * explode;
      lid.position.y = -53 - 105 * explode;

      const height = Math.max(0.5, (EMPTY_MM - FULL_MM) * shown / CAPACITY);
      waterBody.scale.y = height;
      waterBody.visible = surface.visible = shown > 2;
      surface.position.y = BOTTOM + height;
      const slosh = calm ? 0 : Math.min(0.08, 0.008 + Math.abs(water - shown) * 0.0006);
      surface.rotation.set(Math.sin(time * 5) * slosh, 0, Math.cos(time * 4.3) * slosh);

      const from = SENSOR_Y + top.position.y;
      const reach = from - (BOTTOM + height + inner.position.y);
      beam.position.y = from;
      beam.scale.y = reach;
      const trip = calm ? 0.5 : time * 0.8 % 1;
      pulse.position.y = from - reach * (1 - Math.abs(1 - trip * 2));
      beam.visible = pulse.visible = inside && explode < 0.25;

      const age = findAge(), finding = age < 3;
      const glow = finding ? 0.6 + 0.4 * Math.sin(time * 6) : 1;
      target.setHex(level().color);
      leds.forEach((led, i) => {
        if (finding) color.setHSL((i / 12 + time * 0.5) % 1, 1, 0.55).multiplyScalar(glow);
        else color.copy(target);
        led.material.color.lerp(color, finding ? 1 : ease);
      });
      halos.forEach((light, i) => {
        light.color.copy(leds[i * 6 + 2].material.color);
        light.intensity = 1.6 * glow;
      });
      const beeping = finding && Math.floor(age / 0.25) % 2 === 0;
      groups.buzzer.scale.setScalar(beeping ? 1.06 : 1);
      Object.entries(groups).forEach(([key, g]) => g.children.forEach((mesh) => {
        if (mesh.material && mesh.material.emissive) mesh.material.emissive.setHex(key === selected ? 0x2f9a58 : 0);
      }));

      // Keep the whole assembly framed while it opens and closes, whatever the orbit angle
      const high = (297 + 175 * explode) / 100, low = (-55 - 105 * explode) / 100;
      dir.copy(camera.position).sub(orbit.target).normalize();
      orbit.target.set(0, (high + low) / 2, 0);
      const tan = Math.tan(camera.fov * Math.PI / 360);
      const distance = Math.max((high - low) / 2 / tan, 0.85 / (tan * camera.aspect)) * 1.08 + 0.5;
      camera.position.copy(orbit.target).addScaledVector(dir, distance);
    };
  });

  sync();
  root._cleanup = dispose;
  return root;
}

/* ---------- 3-axis gimbal: interactive stabilisation demo ---------- */
function buildGimbalSimulator() {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = el("div", "vibro-sch gimbal-sim");
  const head = el("div", "vc-head");
  const buttons = el("div", "vc-modes");
  const button = (label, pressed) => {
    const b = el("button", "vc-mode", label);
    b.type = "button";
    if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
    buttons.append(b);
    return b;
  };
  const stabBtn = button("Stabiliser on", true);
  const shakeBtn = button("Shaky hand", !calm);
  const apartBtn = button("Take apart", false);
  const resetBtn = button("Reset");
  head.append(el("div", "vc-title", "Can you spoil the shot?"), buttons);

  const status = el("p", "vc-status");
  status.setAttribute("aria-live", "polite");
  const stage = el("div", "gimbal-stage gimbal-rig-stage");
  const feed = el("div", "gimbal-feed");
  feed.append(el("span", null, "Camera view"));

  const AXES = [["roll", "Roll", "side to side"], ["pitch", "Pitch", "forward and back"], ["yaw", "Yaw", "turn left and right"]];
  const hand = { roll: 0, pitch: 0, yaw: 0 };
  const sliders = {}, servoOut = {};
  const controls = el("div", "sim-controls gimbal-controls");
  AXES.forEach(([key, label, hint]) => {
    const row = el("label", "sim-slider");
    const name = el("span", null, label);
    name.append(el("small", null, hint));
    const input = el("input");
    Object.assign(input, { type: "range", min: "-40", max: "40", step: "1", value: "0" });
    const out = el("output", null, "0\u00b0");
    row.append(name, input, out);
    controls.append(row);
    sliders[key] = { input, out };
  });
  const readout = el("div", "gimbal-readout");
  const cell = (label, value) => {
    const box = el("div"), out = el("strong", null, value);
    box.append(el("span", null, label), out);
    readout.append(box);
    return out;
  };
  AXES.forEach(([key, label]) => { servoOut[key] = cell(`${label} servo`, "90\u00b0"); });
  const tiltOut = cell("Camera tilt", "0\u00b0");

  const steps = el("ol", "gimbal-steps");
  [["Feel", "The MPU6050 senses how the handle is tilted."], ["Think", "The Arduino Nano works out the opposite angle."], ["Correct", "Three servos turn the camera back to level."]]
    .forEach(([title, text]) => {
      const li = el("li");
      li.append(el("strong", null, title), el("span", null, text));
      steps.append(li);
    });
  root.append(head, status, stage, controls, readout, steps, el("p", "vc-note", "The frame is built from the real printed parts, with MG90S servos drawn to scale and the OLED, MPU6050 and power switch in their cut-outs; the adapter plates and camera are illustrative. This is an ideal model: on the real prototype, roll tracked well while pitch still drifted."));

  let stabilised = true, shaking = !calm, apart = false, time = 0;
  const setText = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const sync = () => {
    stabBtn.setAttribute("aria-pressed", String(stabilised));
    setText(stabBtn, stabilised ? "Stabiliser on" : "Stabiliser off");
    shakeBtn.setAttribute("aria-pressed", String(shaking));
    apartBtn.setAttribute("aria-pressed", String(apart));
    setText(apartBtn, apart ? "Put together" : "Take apart");
    setText(status, stabilised
      ? "The hand moves, the servos turn the other way, and the camera view stays level."
      : "The servos are locked. The camera now copies every hand movement.");
  };
  stabBtn.addEventListener("click", () => { stabilised = !stabilised; sync(); });
  shakeBtn.addEventListener("click", () => { shaking = !shaking; sync(); });
  apartBtn.addEventListener("click", () => { apart = !apart; sync(); });
  resetBtn.addEventListener("click", () => {
    Object.assign(hand, { roll: 0, pitch: 0, yaw: 0 });
    stabilised = true;
    shaking = apart = false;
    sync();
  });
  AXES.forEach(([key]) => sliders[key].input.addEventListener("input", (e) => {
    shaking = false;
    hand[key] = Number(e.target.value);
    sync();
  }));

  const dispose = mountSim3D(root, stage, "3D gimbal with a camera on top. Drag to orbit, use the sliders to tilt the handle.", async (ctx) => {
    const { T, renderer, scene, camera, controls: orbit, loadSTL } = ctx;
    const [boxGeo, coverGeo, rollGeo, pitchGeo, topGeo] = await Promise.all(
      ["yaw-servo-mount", "bottom-cover", "roll-servo-base", "pitch-servo-base", "top-platform"].map((n) => loadSTL(`assets/models/gimbal/${n}.stl`))
    );
    const mat = (color, roughness = 0.5, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
    const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
      const mesh = new T.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };
    const group = (parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
    // Each matrix takes a part from its CAD axes to its joint, in millimetres, with the joint at the origin
    const place = (geometry, ...m) => geometry.applyMatrix4(new T.Matrix4().set(...m, 0, 0, 0, 1));
    place(boxGeo, 0, 1, 0, -48.5, 0, 0, -1, -16, -1, 0, 0, 39.5);
    place(coverGeo, 1, 0, 0, -42.4, 0, 0, -1, -146, 0, 1, 0, 46.4);
    place(rollGeo, 0, -1, 0, 15, 0, 0, -1, 80.61, 1, 0, 0, -65.61);
    place(pitchGeo, 1, 0, 0, -43.49, 0, -1, 0, 15, 0, 0, -1, 73.49);
    place(topGeo, 0, 1, 0, 0, 0, 0, 1, -23, 1, 0, 0, -36);

    const world = group(scene);
    world.scale.setScalar(0.01);
    const handle = group(world);
    const base = group(handle, -5, 81, -14.5);
    const yaw = group(base), roll = group(yaw), pitch = group(roll);
    const shell = mat(0x1a1d20, 0.6), frame = mat(0x1e2220, 0.5), accent = mat(0x1a1d20, 0.5);
    add(base, boxGeo, shell);
    const cover = add(base, coverGeo, accent);
    add(yaw, rollGeo, frame);
    add(roll, pitchGeo, accent);
    add(pitch, topGeo, frame);

    // MG90S to scale: shaft along `shaft`, long side of the body along `body`, horn face at the origin.
    // The frame cut-outs are larger than the servo, so each one sits on an adapter plate.
    const servo = (parent, body, shaft, x = 0, y = 0, z = 0) => {
      const g = group(parent, x, y, z);
      const bx = new T.Vector3(...body), by = new T.Vector3(...shaft);
      g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(bx, by, new T.Vector3().crossVectors(bx, by)));
      const black = mat(0x202429, 0.42), gold = mat(0xd3a547, 0.3, 0.7);
      add(g, new T.BoxGeometry(54, 2.5, 20), mat(0x8fa398, 0.6), 10, -14.75);
      add(g, new T.BoxGeometry(22.8, 22.5, 12.2), black, 5.9, -17.95);
      add(g, new T.BoxGeometry(32.3, 2.5, 12.2), black, 5.9, -12.25);
      add(g, new T.CylinderGeometry(5.9, 5.9, 3.6, 28), black, 0, -4.9);
      add(g, new T.CylinderGeometry(2.4, 2.4, 2, 20), gold, 0, -2.6);
      add(g, new T.CylinderGeometry(7, 7, 1.8, 32), mat(0xf1f1ec, 0.5), 0, -1);
      for (const sx of [-14, 34]) for (const sz of [-5, 5]) add(g, new T.CylinderGeometry(2, 2, 1.4, 16), gold, sx, -12.9, sz);
      for (const sx of [-8, 19.8]) add(g, new T.CylinderGeometry(1.5, 1.5, 1.2, 16), gold, sx, -10.5);
      return g;
    };
    servo(base, [1, 0, 0], [0, 1, 0]);
    const ROLL_AT = [0, 62.1, -44.6], PITCH_AT = [-22.5, 0, 55];
    servo(yaw, [0, -1, 0], [0, 0, 1], ...ROLL_AT);
    servo(roll, [0, 0, -1], [1, 0, 0], ...PITCH_AT);

    // OLED, power switch and IMU sit in the cut-outs of the printed box
    const oled = group(base, 5, -38.5, 43.4);
    const screen = document.createElement("canvas");
    screen.width = 256;
    screen.height = 128;
    const ink = screen.getContext("2d");
    const screenMap = new T.CanvasTexture(screen);
    screenMap.colorSpace = T.SRGBColorSpace;
    add(oled, new T.BoxGeometry(27.3, 27.8, 1.2), mat(0x17467e, 0.55), 0, -1, -2.2);
    add(oled, new T.BoxGeometry(26.7, 16, 1.5), mat(0x050607, 0.15), 0, 0, -0.8);
    add(oled, new T.PlaneGeometry(21.7, 10.9), new T.MeshBasicMaterial({ map: screenMap, toneMapped: false }), 0, 0, 0.1);
    const drawScreen = () => {
      ink.fillStyle = "#020406";
      ink.fillRect(0, 0, 256, 128);
      ink.fillStyle = "#9fe8ff";
      ink.font = "700 34px monospace";
      AXES.forEach(([key, label], i) => {
        ink.textAlign = "left";
        ink.fillText(label, 8, 36 + i * 40);
        ink.textAlign = "right";
        ink.fillText(hand[key].toFixed(1), 248, 36 + i * 40);
      });
      screenMap.needsUpdate = true;
    };
    drawScreen();

    const power = group(base, 5, -110.5, 45.5);
    add(power, new T.BoxGeometry(24, 15.5, 1.8), mat(0x0d0f11, 0.4), 0, 0, 0.9);
    add(power, new T.BoxGeometry(18.5, 11.5, 12), mat(0x0d0f11, 0.5), 0, 0, -6);
    const rocker = add(power, new T.BoxGeometry(16.5, 10, 4), mat(0xc22a24, 0.35), 0, 0, 1.6);
    rocker.rotation.y = 0.2;
    add(rocker, new T.BoxGeometry(0.9, 5, 0.2), mat(0xf4f4f0, 0.5), -4.6, 0, 2.05);
    add(rocker, new T.TorusGeometry(2, 0.4, 8, 24), mat(0xf4f4f0, 0.5), 4.4, 0, 2.05);

    const imu = group(base, 8.4, -14, 29.7);
    add(imu, new T.BoxGeometry(21.2, 1.6, 16.4), mat(0x1f4fa3, 0.5));
    add(imu, new T.BoxGeometry(4, 1, 4), mat(0x101214, 0.35), 0, 1.3, -0.5);
    for (const [x, z] of [[-7, 0], [-6, 3], [6, 1], [7, -2]]) add(imu, new T.BoxGeometry(2, 0.8, 1.2), mat(0xb9a27a, 0.5), x, 1.2, z);
    for (const x of [-7.5, 7.5]) {
      add(imu, new T.CylinderGeometry(1.4, 1.4, 4, 16), mat(0xc5cbd0, 0.3, 0.8), x, -0.6, -5.7);
      add(imu, new T.CylinderGeometry(2.6, 2.6, 1, 20), mat(0xc5cbd0, 0.3, 0.8), x, 1.3, -5.7);
    }
    add(imu, new T.BoxGeometry(20.3, 2.4, 2.5), mat(0x101214, 0.5), 0, 2, 6.6);
    [0xd9452f, 0x2b2f33, 0xe0b93a, 0x3f8f5a].forEach((color, i) => {
      const x = -8.9 + i * 2.54;
      // Each lead runs from the header into the cable slot beside the board
      const lead = new T.CatmullRomCurve3([[x, 3, 6.6], [x - 1, 7, 5], [-15 - i, 6, -1 - i], [-18 - i, -2, -5 - i], [-18 - i, -30, -5 - i]].map((p) => new T.Vector3(...p)));
      add(imu, new T.TubeGeometry(lead, 32, 0.6, 8), mat(color, 0.55));
    });
    let screenAge = 0;

    const cam = group(pitch, 38, -18, -1);
    const body = mat(0x1a1d20, 0.55), chrome = mat(0xc5cbd0, 0.25, 0.85);
    add(cam, new T.BoxGeometry(62, 34, 24), body, 0, 17);
    add(cam, new T.BoxGeometry(62.4, 7, 24.4), chrome, 0, 35);
    add(cam, new T.BoxGeometry(20, 9, 18), body, 0, 42);
    add(cam, new T.BoxGeometry(11, 26, 8), body, -25, 16, 14);
    add(cam, new T.CylinderGeometry(3.4, 3.4, 4, 24), mat(0xd9452f, 0.35), -23, 40);
    add(cam, new T.CylinderGeometry(5, 5, 4, 24), chrome, 22, 40);
    const barrel = (r, depth, z, material) => { add(cam, new T.CylinderGeometry(r, r, depth, 48), material, 4, 18, z).rotation.x = Math.PI / 2; };
    barrel(15.5, 4, 14, chrome);
    barrel(14, 20, 25, body);
    barrel(14.6, 5, 28, mat(0x33383c, 0.8));
    barrel(11.5, 0.6, 35.2, new T.MeshPhysicalMaterial({ color: 0x23406e, roughness: 0.05, metalness: 0.3, clearcoat: 1 }));

    // What the camera films: Loki holding the world tree, seen through the window of a TVA control room
    const view = new T.Scene();
    view.background = new T.Color(0x2a1a0e);
    const VIEW_H = 72, VIEW_W = 168.03;
    const room = new T.MeshBasicMaterial({ toneMapped: false });
    const wall = add(view, new T.PlaneGeometry(VIEW_W * 7, VIEW_H * 7), room, 0, 0, -60);
    wall.visible = false;
    new T.TextureLoader().load("assets/images/section-bg/tva-view.webp", (map) => {
      map.colorSpace = T.SRGBColorSpace;
      // The room continues, mirrored on every side, so a shaking camera never films an empty edge
      map.wrapS = map.wrapT = T.MirroredRepeatWrapping;
      map.repeat.set(7, 7);
      map.offset.set(-3, -3);
      room.map = map;
      room.needsUpdate = true;
      wall.visible = true;
    });
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = haloCanvas.height = 128;
    const haloPen = haloCanvas.getContext("2d");
    const haloFill = haloPen.createRadialGradient(64, 64, 0, 64, 64, 64);
    [[0, "rgba(255,236,178,1)"], [0.16, "rgba(255,214,120,.5)"], [0.45, "rgba(150,230,120,.14)"], [1, "rgba(60,160,80,0)"]].forEach(([stop, color]) => haloFill.addColorStop(stop, color));
    haloPen.fillStyle = haloFill;
    haloPen.fillRect(0, 0, 128, 128);
    const haloMap = new T.CanvasTexture(haloCanvas);
    haloMap.colorSpace = T.SRGBColorSpace;
    const halo = add(view, new T.PlaneGeometry(30, 30), new T.MeshBasicMaterial({ map: haloMap, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), 1.01, 1.00, -59.5);
    let filmTime = 0;
    const lens = new T.PerspectiveCamera(55, 1.6, 0.1, 200);
    const turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI);
    stage.append(feed);
    ctx.afterRender = () => {
      const w = feed.clientWidth, h = feed.clientHeight;
      const x = feed.offsetLeft + feed.clientLeft, y = stage.clientHeight - feed.offsetTop - feed.clientTop - h;
      lens.aspect = w / h;
      lens.updateProjectionMatrix();
      renderer.setScissorTest(true);
      renderer.setScissor(x, y, w, h);
      renderer.setViewport(x, y, w, h);
      renderer.render(view, lens);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, stage.clientWidth, stage.clientHeight);
    };
    ctx.extraScenes = [view];

    orbit.minPolarAngle = 0.5;
    orbit.maxPolarAngle = 1.8;
    // Start on the lens side
    camera.position.set(-4.6, 2.3, -3.2);
    const fillLight = new T.DirectionalLight(0xffffff, 1.6);
    fillLight.position.set(-4, 3, -5);
    scene.add(fillLight);
    const joints = { yaw: 0, roll: 0, pitch: 0 };
    const quat = new T.Quaternion(), euler = new T.Euler(), vec = new T.Vector3(), dir = new T.Vector3();
    const rad = T.MathUtils.degToRad, deg = T.MathUtils.radToDeg;
    let explode = 0;

    return (dt) => {
      if (shaking) {
        time += dt;
        hand.roll = 20 * Math.sin(time * 1.5) + 5 * Math.sin(time * 4.1);
        hand.pitch = 15 * Math.sin(time * 1.1 + 1) + 4 * Math.sin(time * 3.6);
        hand.yaw = 16 * Math.sin(time * 0.7);
      }
      explode += ((apart ? 1 : 0) - explode) * (1 - Math.exp(-dt * 5));
      yaw.position.set(0, 45 * explode, 0);
      roll.position.set(ROLL_AT[0], ROLL_AT[1] + 30 * explode, ROLL_AT[2] + 45 * explode);
      pitch.position.set(PITCH_AT[0] + 35 * explode, PITCH_AT[1] + 40 * explode, PITCH_AT[2]);
      cam.position.y = -18 + 50 * explode;
      cover.position.y = -40 * explode;
      oled.position.z = 43.4 + 34 * explode;
      power.position.z = 45.5 + 30 * explode;
      imu.position.y = -14 + 24 * explode;
      screenAge += dt;
      if (screenAge > 0.12) { screenAge = 0; drawScreen(); }

      handle.rotation.set(rad(hand.pitch), rad(hand.yaw), rad(-hand.roll), "YXZ");
      // The joints, in yaw, roll, pitch order, must equal the inverse of the hand rotation
      euler.setFromQuaternion(quat.copy(handle.quaternion).invert(), "YZX");
      const goal = stabilised ? { yaw: euler.y, roll: euler.z, pitch: euler.x } : { yaw: 0, roll: 0, pitch: 0 };
      const ease = 1 - Math.exp(-dt / 0.05);
      Object.keys(joints).forEach((key) => {
        joints[key] += (Math.max(-Math.PI / 2, Math.min(Math.PI / 2, goal[key])) - joints[key]) * ease;
      });
      // The screen faces the operator (+z), so the upper assembly is mounted half a turn round and films the far side.
      // That half turn reverses the sense of the roll and pitch axes.
      yaw.rotation.y = Math.PI + joints.yaw;
      roll.rotation.z = -joints.roll;
      pitch.rotation.x = -joints.pitch;
      scene.updateMatrixWorld(true);
      cam.getWorldQuaternion(quat);
      vec.set(0, 1, 0).applyQuaternion(quat);
      const tilt = deg(Math.acos(Math.min(1, vec.y)));
      lens.quaternion.copy(quat).multiply(turn);
      if (!calm) filmTime += dt;
      const beat = 0.5 + 0.5 * Math.sin(filmTime * 1.7);
      halo.material.opacity = 0.25 + 0.4 * beat;
      halo.scale.setScalar(0.85 + 0.25 * beat);

      AXES.forEach(([key]) => {
        const value = String(Math.round(hand[key]));
        if (sliders[key].input.value !== value) sliders[key].input.value = value;
        setText(sliders[key].out, `${Number(value)}\u00b0`);
        setText(servoOut[key], `${Math.round(90 + deg(joints[key]))}\u00b0`);
      });
      setText(tiltOut, `${Math.round(tilt)}\u00b0`);
      tiltOut.parentNode.classList.toggle("is-level", tilt < 4);

      dir.copy(camera.position).sub(orbit.target).normalize();
      orbit.target.set(0, 0.7 + 0.55 * explode, 0);
      const tan = Math.tan(camera.fov * Math.PI / 360);
      const distance = Math.max((1.6 + 0.95 * explode) / tan, 1.55 / (tan * camera.aspect)) + 0.4;
      camera.position.copy(orbit.target).addScaledVector(dir, distance);
    };
  });
  sync();
  root._cleanup = dispose;
  return root;
}

/* ---------- Projects ---------- */
// Image/3D switcher for projects that define a `media` list
function mediaVisual(p) {
  const wrap = el("div", "media");
  const frame = el("div", "visual-frame");
  const tabs = el("div", "media-tabs");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeCleanup = null;
  let activeSlide = null;
  let activeItem = null;
  let transitionTimer = null;
  let switchToken = 0;
  let dl = null;
  let counter = null;

  const preloadImage = (src) => new Promise((resolve) => {
    const img = new Image();
    img.src = src;
    if (img.complete && img.naturalWidth) { resolve(img); return; }
    const done = () => {
      if (img.decode) img.decode().catch(() => {}).finally(() => resolve(img));
      else resolve(img);
    };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", () => resolve(img), { once: true });
  });

  const preloadVideo = (src) => new Promise((resolve) => {
    const video = document.createElement("video");
    video.src = src;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    if (video.readyState >= 1 && video.videoWidth) { resolve(video); return; }
    const timer = setTimeout(() => resolve(video), 2000);
    const done = () => { clearTimeout(timer); resolve(video); };
    video.addEventListener("loadedmetadata", done, { once: true });
    video.addEventListener("error", done, { once: true });
  });

  const flushTransition = () => {
    if (transitionTimer) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }
    frame.querySelectorAll(".media-slide.is-leaving").forEach((node) => {
      if (node._cleanup) { node._cleanup(); node._cleanup = null; }
      node.remove();
    });
    frame.style.width = "";
    frame.style.height = "";
    frame.style.transition = "";
  };

  const setFitRatio = (w, h) => {
    if (!w || !h) return;
    frame.style.setProperty("--fit-ratio", String(w / h));
    frame.classList.toggle("is-wide", w >= h);
  };

  const applyFrameClasses = (m, mediaEl) => {
    frame.classList.toggle("is-3d", m.type === "stl" || m.type === "pcb3d");
    frame.classList.toggle("is-schematic", m.type === "schematic");
    frame.classList.toggle("is-video", m.type === "video");
    frame.classList.toggle("is-fit", m.fit === "contain");
    if (m.fit === "contain" && mediaEl) {
      const w = mediaEl.videoWidth || mediaEl.naturalWidth || 0;
      const h = mediaEl.videoHeight || mediaEl.naturalHeight || 0;
      if (w && h) {
        setFitRatio(w, h);
        return;
      }
    }
    frame.classList.remove("is-wide");
    frame.style.removeProperty("--fit-ratio");
  };

  const buildSlide = (m, preloadedMedia) => {
    const slide = el("div", "media-slide");
    let slideCleanup = null;

    if (m.type === "schematic") {
      const schematic = m.schematic === "vibrocap" ? buildVibrocapSchematic()
        : m.schematic === "gimbal" ? buildGimbalSimulator()
        : m.schematic === "bottle" ? buildBottleSimulator()
        : buildBirotorSchematic();
      slide.append(schematic);
      if (schematic._cleanup) slideCleanup = schematic._cleanup;
    } else if (m.type === "pcb3d") {
      slideCleanup = mountPCBViewer(slide, m.boards);
    } else if (m.type === "stl" && m.parts) {
      // Several parts in one tab: chips inside the frame switch between them
      const chips = el("div", "part-chips");
      let partCleanup = null;
      const showPart = (part, chip) => {
        if (partCleanup) partCleanup();
        slide.querySelectorAll("canvas, .viewer-status").forEach((n) => n.remove());
        partCleanup = mountSTL(slide, part.src);
        chips.querySelectorAll(".part-chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        if (dl) dl.href = part.src;
      };
      m.parts.forEach((part) => {
        const chip = el("button", "part-chip", part.label);
        chip.type = "button";
        chip.addEventListener("click", () => showPart(part, chip));
        chips.append(chip);
      });
      slide.append(chips);
      showPart(m.parts[0], chips.firstChild);
      slideCleanup = () => { if (partCleanup) partCleanup(); };
    } else if (m.type === "stl") {
      slideCleanup = mountSTL(slide, m.src);
    } else if (m.type === "video") {
      const video = preloadedMedia || el("video");
      if (!preloadedMedia) {
        Object.assign(video, { src: m.src, muted: true, defaultMuted: true, loop: true, playsInline: true, preload: "metadata" });
        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");
      }
      video.setAttribute("aria-label", `${p.title}: ${m.label}`);
      if (m.fit === "contain") {
        const syncVideoFit = () => {
          if (!video.videoWidth || !video.videoHeight || slide.classList.contains("is-leaving")) return;
          setFitRatio(video.videoWidth, video.videoHeight);
        };
        slide._syncFit = syncVideoFit;
        video.addEventListener("loadedmetadata", syncVideoFit, { once: true });
        slide.append(video);
        if (video.readyState >= 1) syncVideoFit();
      } else {
        slide.append(video);
      }
      // Play only while visible, and never autoplay for reduced-motion users
      if (reduceMotion) {
        video.controls = true;
      } else {
        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause()));
        io.observe(frame);
        slideCleanup = () => io.disconnect();
      }
    } else {
      const img = preloadedMedia || el("img");
      if (!preloadedMedia) img.src = m.src;
      img.alt = `${p.title}: ${m.label}`;
      img.loading = "eager";
      if (m.fit === "contain") {
        const syncFit = () => {
          if (!img.naturalWidth || !img.naturalHeight || slide.classList.contains("is-leaving")) return;
          setFitRatio(img.naturalWidth, img.naturalHeight);
        };
        slide._syncFit = syncFit;
        if (!preloadedMedia) {
          img.addEventListener("load", syncFit, { once: true });
          slide.append(img);
          if (img.complete) syncFit();
        } else {
          slide.append(img);
        }
      } else {
        slide.append(img);
      }
    }

    slide._cleanup = slideCleanup;
    return slide;
  };

  const show = async (m, btn) => {
    const token = ++switchToken;
    const isFirst = !activeSlide;
    if (!isFirst && activeItem === m) return;

    tabs.querySelectorAll(".media-tab").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    if (counter) {
      const idx = p.media.indexOf(m);
      counter.textContent = `${idx + 1}/${p.media.length}`;
    }
    if (dl) {
      // The download link follows the open 3D tab
      dl.hidden = m.type !== "stl";
      if (m.type === "stl" && m.src) dl.href = m.src;
    }

    // Preload images (and fit videos' metadata) so there is never an empty flash or wrong aspect jump
    let preloadedMedia = null;
    const isImage = !["schematic", "pcb3d", "stl", "video"].includes(m.type);
    const isFitVideo = m.type === "video" && m.fit === "contain";
    if (!isFirst && m.src && (isImage || isFitVideo)) {
      const loadTimer = setTimeout(() => {
        if (token === switchToken) frame.classList.add("is-loading");
      }, 90);
      preloadedMedia = isImage ? await preloadImage(m.src) : await preloadVideo(m.src);
      clearTimeout(loadTimer);
      frame.classList.remove("is-loading");
      if (token !== switchToken) return;
    }

    const prevSlide = activeSlide;
    const prevItem = activeItem;
    const prevCleanup = activeCleanup;
    const animate = !isFirst && !reduceMotion && frame.isConnected;

    if (isFirst || !animate) {
      flushTransition();
      if (prevCleanup) prevCleanup();
      frame.querySelectorAll(".media-slide").forEach((node) => node.remove());
      applyFrameClasses(m, preloadedMedia);
      const nextSlide = buildSlide(m, preloadedMedia);
      frame.append(nextSlide);
      activeSlide = nextSlide;
      activeItem = m;
      activeCleanup = nextSlide._cleanup;
      if (nextSlide._syncFit) nextSlide._syncFit();
      return;
    }

    // Measure current rendered box BEFORE swapping content
    const prevRect = frame.getBoundingClientRect();
    // Clean up any older leaving slides from a rapid previous click
    frame.querySelectorAll(".media-slide.is-leaving").forEach((node) => {
      if (node._cleanup) { node._cleanup(); node._cleanup = null; }
      node.remove();
    });
    if (transitionTimer) {
      clearTimeout(transitionTimer);
      transitionTimer = null;
    }

    // Pause outgoing video immediately while keeping its frame visible during fade-out
    if (prevSlide) {
      const oldVideo = prevSlide.querySelector("video");
      if (oldVideo) oldVideo.pause();
      if (prevItem && prevItem.fit === "contain") prevSlide.classList.add("was-fit");
      if (prevItem && prevItem.type === "video") prevSlide.classList.add("was-video");
      prevSlide.classList.remove("is-entering");
      prevSlide.classList.add("is-leaving");
      prevSlide._cleanup = prevCleanup;
    }

    // Disable transition briefly to measure true natural target box
    frame.style.transition = "none";
    frame.style.width = "";
    frame.style.height = "";
    applyFrameClasses(m, preloadedMedia);
    const nextSlide = buildSlide(m, preloadedMedia);
    nextSlide.classList.add("is-entering");
    frame.append(nextSlide);
    const nextRect = frame.getBoundingClientRect();

    // Animate width, height, and slide crossfade smoothly together
    frame.style.width = `${prevRect.width}px`;
    frame.style.height = `${prevRect.height}px`;
    void frame.offsetHeight;
    frame.style.transition = "";

    requestAnimationFrame(() => {
      if (token !== switchToken) return;
      frame.style.width = `${nextRect.width}px`;
      frame.style.height = `${nextRect.height}px`;
      nextSlide.classList.remove("is-entering");
    });

    activeSlide = nextSlide;
    activeItem = m;
    activeCleanup = nextSlide._cleanup;
    if (nextSlide._syncFit) nextSlide._syncFit();

    transitionTimer = setTimeout(() => {
      if (token !== switchToken) return;
      if (prevSlide) {
        if (prevSlide._cleanup) { prevSlide._cleanup(); prevSlide._cleanup = null; }
        prevSlide.remove();
      }
      frame.style.width = "";
      frame.style.height = "";
      transitionTimer = null;
    }, 450);
  };

  p.media.forEach((m, i) => {
    const btn = el("button", "media-tab glass-touch glass-touch-rel glass-touch-ring");
    btn.type = "button";
    btn.append(
      el("span", "media-tab-num", String(i + 1).padStart(2, "0")),
      el("span", "media-tab-label", m.label)
    );
    btn.setAttribute("aria-label", `${m.label}, media ${i + 1} of ${p.media.length}`);
    btn.addEventListener("click", () => show(m, btn));
    tabs.append(btn);
  });
  if (p.media.some((m) => m.type === "stl")) {
    dl = el("a", "media-download", "Download .stl");
    dl.download = "";
    tabs.append(dl);
  }

  const panel = el("div", "media-panel");
  const panelHead = el("div", "media-panel-head");
  panelHead.append(el("span", "media-panel-title", "Project gallery"));
  if (p.media.length > 1) {
    panelHead.append(el("span", "media-panel-hint", "Choose a tab or use arrows"));
  }
  panel.append(panelHead, tabs);

  const win = el("div", "media-window");
  const topbar = el("div", "mac-topbar");
  const traffic = el("div", "mac-traffic");
  ["red", "yellow", "green"].forEach((c) => {
    traffic.append(el("span", "mac-dot mac-dot-" + c));
  });
  const logName = p.log || `${p.id.split("-")[0]}-log`;
  const winTitle = el("span", "mac-title", logName);
  topbar.append(traffic, winTitle);
  if (p.media.length > 1) {
    const nav = el("div", "mac-nav");
    counter = el("span", "mac-counter", `1/${p.media.length}`);
    const prev = el("button", "mac-arrow");
    const next = el("button", "mac-arrow");
    prev.type = "button";
    next.type = "button";
    prev.innerHTML = chevronSvg(CHEVRON_LEFT);
    next.innerHTML = chevronSvg(CHEVRON_RIGHT);
    prev.setAttribute("aria-label", "Previous media");
    next.setAttribute("aria-label", "Next media");
    const step = (dir) => {
      const idx = p.media.indexOf(activeItem);
      const nextIdx = (idx + dir + p.media.length) % p.media.length;
      const btn = tabs.querySelectorAll(".media-tab")[nextIdx];
      show(p.media[nextIdx], btn);
    };
    prev.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    nav.append(prev, counter, next);
    topbar.append(nav);
  }
  win.append(topbar, frame);

  wrap.append(win, panel);
  show(p.media[0], tabs.querySelector(".media-tab"));
  return wrap;
}

function projectVisual(p) {
  if (p.media && p.media.length) return mediaVisual(p);
  const frame = el("div", "visual-frame");
  if (p.image) {
    const img = el("img");
    img.src = p.image;
    img.alt = p.title;
    img.loading = "lazy";
    frame.append(img);
    return frame;
  }
  // No photo yet: show a datasheet-style panel built from the project data
  const panel = el("div", "spec-panel");
  const head = el("div", "spec-head");
  head.append(el("span", null, p.context.split(",")[0]), el("span", null, p.date));
  const rows = el("div", "spec-rows");
  const specs = p.highlights.length
    ? p.highlights
    : p.tags.slice(0, 4).map((t, i) => ({ label: `Component ${String(i + 1).padStart(2, "0")}`, value: t }));
  specs.forEach((h) => {
    const row = el("div", "spec-row");
    row.append(el("span", null, h.label), el("strong", null, h.value));
    rows.append(row);
  });
  panel.append(head, el("div", "spec-title", p.title), rows);
  frame.append(panel);
  frame.classList.add("no-photo");
  return frame;
}

function renderProjects(projects, birotorPresets) {
  const list = document.getElementById("projects-list");
  const others = document.getElementById("other-projects");

  projects.filter((p) => p.featured).forEach((p, i) => {
    const interactive = p.interactive === "birotor";
    const row = el("article", `project reveal${interactive ? " project-interactive" : ""}`);

    const info = el("div", "project-info");
    info.append(
      el("div", "project-number", String(i + 1).padStart(2, "0")),
      el("h3", null, p.title),
      el("p", "project-context", p.context),
      el("p", "meta", p.date)
    );
    if (interactive && p.highlights && p.highlights.length) {
      const hl = el("div", "project-highlights");
      p.highlights.forEach((h) => {
        const item = el("div", "project-highlight glass");
        item.append(el("span", null, h.label), el("strong", null, h.value));
        hl.append(item);
      });
      info.append(hl);
    }
    const para = el("p", "project-points");
    para.textContent = p.points.join(" ");
    info.append(para);
    if (p.specs && p.specs.length) {
      info.append(el("h5", null, "Parameters & test data"));
      const grid = el("div", "param-grid");
      p.specs.forEach((g) => {
        const panel = el("div", "param-panel glass");
        panel.append(el("div", "param-head", g.title));
        const rows = el("div", "spec-rows");
        g.rows.forEach((r) => {
          const row = el("div", "spec-row");
          row.append(el("span", null, r.label), el("strong", null, r.value));
          rows.append(row);
        });
        panel.append(rows);
        grid.append(panel);
      });
      info.append(grid);
    }
    info.append(el("h5", null, "Technologies applied"), tagList(p.tags));
    const links = projectLinks(p.links);
    if (links) info.append(links);

    const visual = el("div", "project-visual");
    if (interactive) {
      visual.append(createBirotorLab(birotorPresets));
      if (p.media && p.media.length) visual.append(mediaVisual(p));
    } else {
      visual.append(projectVisual(p));
    }

    row.append(info, visual);
    list.append(row);
  });

  projects.filter((p) => !p.featured).forEach((p) => {
    const card = el("article", "other-card glass reveal");
    const toggle = el("button", "other-toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.append(el("p", "meta", `${p.context} · ${p.date}`));
    const titleRow = el("div", "other-title-row");
    titleRow.append(el("h4", null, p.title), el("span", "other-plus"));
    toggle.append(titleRow);
    const body = el("div", "other-body");
    const inner = el("div");
    const para = el("p", "project-points");
    para.textContent = p.points.join(" ");
    inner.append(para, tagList(p.tags));
    body.append(inner);
    toggle.addEventListener("click", () => {
      const open = card.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    card.append(toggle, body);
    others.append(card);
  });
}

/* ---------- Experience ---------- */
function renderExperience(items) {
  const list = document.getElementById("experience-list");
  items.forEach((x) => {
    const entry = el("div", "timeline-entry reveal");
    entry.append(el("span", "timeline-dot"));
    const head = el("div", "timeline-head");
    const identity = el("div", "timeline-identity");
    if (x.logo) {
      const frame = el("span", "timeline-logo-frame");
      const logo = el("img", "timeline-logo" + (x.logo.includes("-light") ? " is-light" : ""));
      logo.src = x.logo;
      logo.alt = `${x.organization} logo`;
      logo.loading = "lazy";
      frame.append(logo);
      identity.append(frame);
    }
    const heading = el("h3", null, x.organization);
    if (x.url) {
      const link = el("a", "timeline-org-link");
      link.href = x.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.append(heading);
      identity.append(link);
    } else {
      identity.append(heading);
    }
    const side = el("div", "timeline-side");
    if (x.period) side.append(el("span", "meta", x.period));
    const toggleBtn = el("button", "timeline-toggle");
    toggleBtn.type = "button";
    toggleBtn.setAttribute("aria-expanded", "true");
    toggleBtn.setAttribute("aria-label", `Collapse ${x.organization} details`);
    toggleBtn.innerHTML = chevronSvg(CHEVRON_RIGHT);
    side.append(toggleBtn);
    head.append(identity, side);
    const body = el("div", "timeline-body");
    const inner = el("div", "timeline-body-inner");
    body.append(inner);
    entry.append(head, body);
    const toggleEntry = () => {
      const collapsed = entry.classList.toggle("is-collapsed");
      toggleBtn.setAttribute("aria-expanded", String(!collapsed));
      toggleBtn.setAttribute("aria-label", `${collapsed ? "Expand" : "Collapse"} ${x.organization} details`);
    };
    toggleBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleEntry(); });
    head.addEventListener("click", (e) => { if (e.target.closest("a, button")) return; toggleEntry(); });
    inner.append(el("p", "timeline-role", x.role));
    const ul = el("ul");
    x.points.forEach((pt) => ul.append(el("li", null, pt)));
    inner.append(ul);

    if (x.photos && x.photos.length) {
      const isVideoSrc = (s) => /\.(mp4|mov|webm)$/i.test(s);
      if (x.galleryLayout === "grid") {
        const photoItems = x.photos.filter((s) => !isVideoSrc(s));
        const videoItems = x.photos.filter(isVideoSrc);
        if (photoItems.length) {
          const grid = el("div", "timeline-photos is-grid");
          photoItems.forEach((src, i) => {
            const btn = el("button", "timeline-photo");
            btn.type = "button";
            btn.setAttribute("aria-label", `${x.organization}: photo ${i + 1} of ${photoItems.length}`);
            const img = el("img");
            img.src = src;
            img.alt = "";
            img.loading = "lazy";
            btn.append(img);
            btn.addEventListener("click", () => openLightbox(photoItems, i, x.organization));
            grid.append(btn);
          });
          inner.append(grid);
        }
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        videoItems.forEach((src, i) => {
          const wrap = el("div", "timeline-video-wrap");
          const video = document.createElement("video");
          video.className = "timeline-video";
          video.src = src;
          video.muted = true;
          video.defaultMuted = true;
          video.loop = true;
          video.playsInline = true;
          video.controls = true;
          video.preload = "metadata";
          video.setAttribute("muted", "");
          video.setAttribute("playsinline", "");
          video.setAttribute("aria-label", `${x.organization}: video ${i + 1}`);
          if (!reducedMotion) {
            video.autoplay = true;
            video.setAttribute("autoplay", "");
            const io = new IntersectionObserver(([e]) => {
              if (e.isIntersecting) video.play().catch(() => {});
              else video.pause();
            });
            io.observe(wrap);
          }
          wrap.append(video);
          inner.append(wrap);
        });
      } else {
        const strip = el("div", "timeline-photos");
        x.photos.forEach((src, i) => {
          const isVideo = isVideoSrc(src);
          const btn = el("button", "timeline-photo" + (isVideo ? " is-video" : ""));
          btn.type = "button";
          btn.setAttribute("aria-label", `${x.organization}: ${isVideo ? "video" : "photo"} ${i + 1} of ${x.photos.length}`);
          if (isVideo) {
            const video = document.createElement("video");
            video.src = src;
            video.muted = true;
            video.playsInline = true;
            video.preload = "metadata";
            btn.append(video);
            btn.append(el("span", "timeline-play", "▶"));
          } else {
            const img = el("img");
            img.src = src;
            img.alt = "";
            img.loading = "lazy";
            btn.append(img);
          }
          btn.addEventListener("click", () => openLightbox(x.photos, i, x.organization));
          strip.append(btn);
        });
        inner.append(strip);
      }
    }
    list.append(entry);
  });
}

/* ---------- Certificates ---------- */
function renderCertificates(items) {
  const list = document.getElementById("certificates-list");
  items.forEach((c) => {
    const card = el("a", "cert-card glass reveal");
    card.href = c.pdf;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.setAttribute("aria-label", `${c.title}, open PDF certificate`);

    const preview = el("div", "cert-preview");
    const img = el("img");
    img.src = c.image;
    img.alt = `${c.title} preview`;
    img.loading = "lazy";
    preview.append(img);

    const body = el("div", "cert-body");
    body.append(
      el("h4", null, c.title),
      el("p", "cert-meta", `${c.issuer} · ${c.date}`),
      el("p", "cert-summary", c.summary),
      el("span", "cert-open", "View certificate (PDF)")
    );
    card.append(preview, body);
    list.append(card);
  });
}

/* ---------- Lightbox ---------- */
const lightbox = { photos: [], index: 0, title: "" };

function showLightboxPhoto() {
  const dlg = document.getElementById("lightbox");
  const { photos, index, title } = lightbox;
  const src = photos[index];
  const isVideo = /\.(mp4|mov|webm)$/i.test(src);
  const img = dlg.querySelector(".lightbox-img");
  let video = dlg.querySelector(".lightbox-video");

  if (isVideo) {
    img.style.display = "none";
    if (!video) {
      video = document.createElement("video");
      video.className = "lightbox-video";
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      dlg.insertBefore(video, dlg.querySelector(".lightbox-caption"));
    }
    video.style.display = "block";
    video.src = src;
    video.play().catch(() => {});
  } else {
    if (video) { video.style.display = "none"; video.pause(); video.removeAttribute("src"); }
    img.style.display = "";
    img.src = src;
    img.alt = `${title}: photo ${index + 1}`;
  }

  dlg.querySelector(".lightbox-caption").textContent = `${title} · ${index + 1} / ${photos.length}`;
  const multi = photos.length > 1;
  dlg.querySelector(".lightbox-prev").hidden = !multi;
  dlg.querySelector(".lightbox-next").hidden = !multi;
}

function stepLightbox(delta) {
  const n = lightbox.photos.length;
  lightbox.index = (lightbox.index + delta + n) % n;
  showLightboxPhoto();
}

function openLightbox(photos, index, title) {
  Object.assign(lightbox, { photos, index, title });
  showLightboxPhoto();
  const dlg = document.getElementById("lightbox");
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  const restoreScroll = () => {
    if (window.scrollX !== scrollX || window.scrollY !== scrollY) window.scrollTo(scrollX, scrollY);
  };
  dlg.showModal();
  // Focus the close button without letting the browser scroll the page behind it.
  dlg.querySelector(".lightbox-close")?.focus({ preventScroll: true });
  restoreScroll();
  requestAnimationFrame(restoreScroll);
}

function setupLightbox() {
  const dlg = document.getElementById("lightbox");
  dlg.addEventListener("click", (e) => {
    const action = e.target.closest("[data-action]")?.dataset.action;
    if (action === "close" || e.target === dlg) dlg.close(); // click on backdrop closes
    else if (action === "prev") stepLightbox(-1);
    else if (action === "next") stepLightbox(1);
  });
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });
}

/* ---------- Page chrome: scroll progress, header, active nav ---------- */
function setupChrome() {
  const header = document.querySelector(".site-header");
  const bar = document.getElementById("scroll-progress");
  const links = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const targets = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const pill = document.querySelector(".nav-pill");
  let pointed = null;
  const movePill = () => {
    if (!pill) return;
    const a = pointed || links.find((n) => n.classList.contains("is-active"));
    const shown = Boolean(a && a.offsetWidth);
    pill.classList.toggle("is-on", shown);
    pill.classList.toggle("is-hover", Boolean(pointed));
    if (!shown) return;
    pill.style.width = a.offsetWidth + "px";
    pill.style.height = a.offsetHeight + "px";
    pill.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
  };
  links.forEach((a) => {
    const point = (e) => { if (e.pointerType !== "touch") { pointed = a; movePill(); } };
    a.addEventListener("pointerenter", point);
    a.addEventListener("focus", () => { if (a.matches(":focus-visible")) { pointed = a; movePill(); } });
    a.addEventListener("blur", () => { pointed = null; movePill(); });
  });
  const list = document.querySelector(".nav-links");
  list?.addEventListener("pointerleave", () => { pointed = null; movePill(); });
  if (list) new ResizeObserver(movePill).observe(list);
  const update = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    if (bar) {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${room > 0 ? Math.min(1, window.scrollY / room) : 0})`;
    }
    const line = window.innerHeight * 0.38;
    let current = null;
    targets.forEach((sec, i) => {
      if (sec.getBoundingClientRect().top <= line) current = i;
    });
    if (links.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = links.length - 1;
    links.forEach((a, i) => a.classList.toggle("is-active", i === current));
    movePill();
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

/* ---------- Stats count-up ---------- */
function setupStats() {
  const boxes = [...document.querySelectorAll(".stat-box")];
  if (!boxes.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  boxes.forEach((box) => {
    box.classList.add("glass-touch");
    if (getComputedStyle(box).position === "static") box.classList.add("glass-touch-rel");
    const num = box.querySelector("b");
    if (!num) return;
    const raw = box.dataset.value || num.textContent;
    const match = String(raw).match(/^(\d+)(.*)$/);
    if (!match || reduce) return;
    const target = Number(match[1]);
    const suffix = match[2] || "";
    const run = () => {
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 750);
        const eased = 1 - Math.pow(1 - p, 3);
        num.textContent = `${Math.round(target * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    num.textContent = `0${suffix}`;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { io.disconnect(); run(); }
    }, { threshold: 0.4 });
    io.observe(box);
  });
}

/* ---------- Click feedback: ring + sparks, spell boost ---------- */
function setupClickFX() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = el("div", "click-fx-layer");
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);
  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const x = e.clientX, y = e.clientY;
    if (!x && !y) return;
    if (e.pointerType !== "mouse" && !e.target.closest("a, button, .stat-box, .cert-card, .tag-btn, .other-card")) return;
    const ring = el("span", "click-ring");
    ring.style.left = x + "px";
    ring.style.top = y + "px";
    layer.append(ring);
    setTimeout(() => ring.remove(), 600);
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI * 2 * i) / 5 + Math.random() * 0.7;
      const dist = 16 + Math.random() * 18;
      const spark = el("span", "click-spark");
      spark.style.left = x + "px";
      spark.style.top = y + "px";
      spark.style.setProperty("--sx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--sy", `${Math.sin(angle) * dist}px`);
      layer.append(spark);
      setTimeout(() => spark.remove(), 680);
    }
  }, { passive: true });

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".glass");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });

  const hero = document.querySelector(".hero");
  document.querySelectorAll(".logo").forEach((node) => {
    node.addEventListener("click", () => {
      if (!hero) return;
      hero.classList.remove("is-spell-boost");
      void hero.offsetWidth;
      hero.classList.add("is-spell-boost");
      setTimeout(() => hero.classList.remove("is-spell-boost"), 1300);
    });
  });
}

/* ---------- Scroll reveal ---------- */
function setupReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((n) => observer.observe(n));
}

// Resolves once the hero model has loaded or failed (mountHeroModel sets the class)
function heroSettled(container) {
  if (!container) return Promise.resolve();
  const done = () => container.classList.contains("is-ready") || container.classList.contains("is-failed");
  if (done()) return Promise.resolve();
  return new Promise((resolve) => {
    const mo = new MutationObserver(() => { if (done()) { mo.disconnect(); resolve(); } });
    mo.observe(container, { attributes: true, attributeFilter: ["class"] });
  });
}

/* ---------- Hero rune circle: slow rotation + subtle cursor parallax ---------- */
function setupHeroSpell() {
  const hero = document.querySelector(".hero");
  const wrap = hero && hero.querySelector(".spell-wrap");
  if (!hero || !wrap) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let rot = 0;
  let raf = 0, last = 0, visible = true;

  function tick(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    rot += dt * 1.4; // one full turn every ~4.3 minutes
    if (rot >= 360) rot -= 360;
    wrap.style.setProperty("--srot", rot.toFixed(2) + "deg");
    raf = requestAnimationFrame(tick);
  }
  const start = () => {
    if (!raf && visible && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start();
  }).observe(hero);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible) start();
  }, { passive: true });
  start();
}

/* ---------- Contact backdrops: Doomsday canvas sky (dark) + Battleworld (light) ---------- */
function setupContactBackdrop() {
  const section = document.getElementById("contact");
  if (!section) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Dark theme: animated Doomsday sky with twin planets, arc beams and drifting rocks */
  const sky = section.querySelector(".contact-sky");
  if (sky && sky.getContext) {
    const ctx = sky.getContext("2d");
    const dpr = 1;
    const planets = [
      "assets/images/contact-bg/dark-planet-a.webp",
      "assets/images/contact-bg/dark-planet-b.webp",
    ].map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
    const R = Math.random;
    const stars = Array.from({ length: 130 }, () => [R(), R(), R() * 1.4 + 0.3, R()]);
    const rocks = Array.from({ length: 46 }, () => [R(), R() * 6.28, R() * 5 + 2, R()]);
    let W = 0, H = 0, mx = 0, my = 0, tx = 0, ty = 0;
    let px = -999, py = -999, active = 0, seen = true, skyOn = true, lastTime = 0, raf = 0;
    let trail = [];
    const glowSprites = new Map();

    function bolt(ax, ay, bx, by, j, col, w) {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      for (let i = 1; i < 9; i++) {
        const k = i / 9;
        ctx.lineTo(ax + (bx - ax) * k + (R() - 0.5) * j, ay + (by - ay) * k + (R() - 0.5) * j);
      }
      ctx.lineTo(bx, by);
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.stroke();
    }
    function glowSprite(rgb) {
      let sprite = glowSprites.get(rgb);
      if (sprite) return sprite;
      sprite = document.createElement("canvas");
      sprite.width = sprite.height = 64;
      const g = sprite.getContext("2d");
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(" + rgb + ",1)");
      grad.addColorStop(0.45, "rgba(" + rgb + ",.35)");
      grad.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      glowSprites.set(rgb, sprite);
      return sprite;
    }
    function glow(gx, gy, r, rgb, alpha = 1) {
      const prev = ctx.globalAlpha;
      ctx.globalAlpha = alpha;
      ctx.drawImage(glowSprite(rgb), gx - r, gy - r, r * 2, r * 2);
      ctx.globalAlpha = prev;
    }
    function draw(ms, dt) {
      if (!W || !H) return;
      const t = ms / 1000;
      const ease = 1 - Math.exp(-dt * 4.2);
      mx += (tx - mx) * ease;
      my += (ty - my) * ease;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#040a09";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      for (const [a, b, s, q] of stars) {
        ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + q * 9));
        ctx.fillRect(a * W - mx * 14 * s, b * H - my * 10 * s, s, s);
      }
      ctx.globalAlpha = 1;
      // Sized and centred to stay clear of the section's top and bottom fades
      const S = Math.min(Math.max(W * 0.34, H * 0.5), W * 0.9, H * 0.62);
      const near = (Math.sin(t * 0.25) * 0.5 + 0.5) * 0.05 + (1 - Math.min(1, Math.abs(mx))) * 0.03 * (px > 0);
      const a = [W * (-0.01 + near) + mx * 34, H * (0.45 + near * 0.6) + my * 24];
      const b = [W * (1.01 - near) + mx * 52, H * (0.57 - near * 0.6) + my * 36];
      [a, b].forEach((p, i) => {
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.rotate(Math.sin(t * 0.06 + i * 3) * 0.14 + mx * 0.05);
        const s = S * (i ? 1.08 : 1);
        if (planets[i].complete && planets[i].naturalWidth) ctx.drawImage(planets[i], -s / 2, -s / 2, s, s);
        ctx.restore();
      });
      ctx.globalCompositeOperation = "lighter";
      const A = [a[0] + S * 0.38, a[1] + S * 0.18];
      const B = [b[0] - S * 0.4, b[1] - S * 0.2];
      for (let n = 0; n < 3; n++) {
        const cx = W * (0.5 + 0.12 * (n - 1)) + mx * 90;
        const cy = H * (0.14 + 0.09 * n) + my * 70;
        const k = (t * 0.22 + n * 0.33) % 1;
        ctx.beginPath();
        ctx.moveTo(A[0], A[1]);
        ctx.quadraticCurveTo(cx, cy, B[0], B[1]);
        ctx.strokeStyle = n === 1 ? "rgba(255,138,74,.22)" : "rgba(125,255,138,.22)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        for (let j = 0; j < 10; j++) {
          const u = (k + j * 0.008) % 1;
          const v = 1 - u;
          glow(
            v * v * A[0] + 2 * v * u * cx + u * u * B[0],
            v * v * A[1] + 2 * v * u * cy + u * u * B[1],
            3 + j,
            n === 1 ? "255,150,80" : "130,255,150",
            0.35
          );
        }
      }
      for (const [P, col] of [[A, "125,255,170"], [B, "255,150,80"]]) {
        const f = 0.6 + 0.4 * Math.sin(t * 2 + P[0]);
        glow(P[0], P[1], S * 0.16 * f, col, 0.55);
        glow(P[0], P[1], S * 0.05, "255,245,210", 0.9);
        if (!calm && R() < 0.16) {
          for (let i = 0; i < 3; i++) {
            const g = R() * 6.28;
            const l = S * (0.1 + R() * 0.18);
            bolt(P[0], P[1], P[0] + Math.cos(g) * l, P[1] + Math.sin(g) * l, 22, "rgba(255,236,190,.85)", 1);
          }
        }
      }
      ctx.globalCompositeOperation = "source-over";
      rocks.forEach(([d, g, s, q], i) => {
        const P = i % 2 ? A : B;
        const k = (d + t * 0.035 * (0.4 + q)) % 1;
        const r = k * S * 0.55;
        let rx = P[0] + Math.cos(g) * r + mx * s * 5;
        let ry = P[1] + Math.sin(g) * r + my * s * 4;
        const dx = rx - px, dy = ry - py;
        const h = Math.max(1, Math.hypot(dx, dy));
        if (h < 110) { rx += (dx / h) * (110 - h) * 0.6; ry += (dy / h) * (110 - h) * 0.6; }
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(t * (q - 0.5) * 2 + g);
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = q > 0.5 ? "#8d6650" : "#4d3a30";
        ctx.beginPath();
        ctx.moveTo(-s, -s * 0.4);
        ctx.lineTo(s * 0.3, -s);
        ctx.lineTo(s, s * 0.3);
        ctx.lineTo(-s * 0.2, s * 0.8);
        ctx.fill();
        ctx.restore();
      });
      ctx.globalCompositeOperation = "lighter";
      const now = performance.now();
      const age = now - active;
      if (px > 0 && age < 900) glow(px, py, 70, "125,255,138", 0.35 * (1 - age / 900));
      trail = trail.filter((p) => now - p[2] < 350);
      for (let i = 1; i < trail.length; i++) {
        bolt(
          trail[i - 1][0], trail[i - 1][1], trail[i][0], trail[i][1],
          14, "rgba(190,255,200," + (i / trail.length) * 0.8 + ")", 1.4
        );
      }
      ctx.globalCompositeOperation = "source-over";
    }
    const darkVisible = () => seen && !document.hidden && skyOn;
    function size() {
      W = section.clientWidth;
      H = section.clientHeight;
      if (!W || !H) return;
      sky.width = Math.round(W * dpr);
      sky.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (calm) draw(0, 1 / 60);
    }
    function loop(ms) {
      raf = 0;
      if (!darkVisible()) return;
      const dt = lastTime ? Math.min(0.05, (ms - lastTime) / 1000) : 1 / 60;
      lastTime = ms;
      draw(ms || 0, dt || 1 / 60);
      if (!calm) raf = requestAnimationFrame(loop);
    }
    const startSky = () => {
      if (!calm && !raf && darkVisible()) {
        lastTime = 0;
        raf = requestAnimationFrame(loop);
      }
    };
    new ResizeObserver(size).observe(section);
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) startSky();
    }).observe(section);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) startSky(); }, { passive: true });
    planets.forEach((img) => {
      img.addEventListener("load", () => {
        if (calm) draw(0, 1 / 60);
        else startSky();
      }, { once: true });
    });
    new MutationObserver(() => {
      skyOn = sky.offsetParent !== null;
      size();
      startSky();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const moveSky = (e) => {
      if (!skyOn) return;
      const r = section.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      tx = (px / Math.max(1, r.width)) * 2 - 1;
      ty = (py / Math.max(1, r.height)) * 2 - 1;
      active = performance.now();
      trail.push([px, py, active]);
      if (trail.length > 14) trail.shift();
      startSky();
      if (calm && darkVisible()) draw(0, 1 / 60);
    };
    section.addEventListener("pointermove", moveSky, { passive: true });
    section.addEventListener("pointerdown", moveSky, { passive: true });
    section.addEventListener("pointerleave", () => {
      tx = ty = 0;
      px = py = -999;
      startSky();
    }, { passive: true });
    skyOn = sky.offsetParent !== null;
    size();
    startSky();
  }

  /* Light theme: Battleworld stage parallax, orb drift and golden cursor dust */
  const bw = section.querySelector(".contact-battleworld");
  if (bw) {
    const dustCanvas = bw.querySelector(".bw-dust");
    const dustCtx = dustCanvas ? dustCanvas.getContext("2d") : null;
    const earths = [...bw.querySelectorAll(".bw-stage .bw-a, .bw-stage .bw-b")];
    const lightVisible = () => !document.hidden && bw.offsetParent !== null;
    let dtx = 0, dty = 0, dmx = 0, dmy = 0, dust = [], draf = 0, dlast = 0;

    function dustTick(now) {
      draf = 0;
      if (!lightVisible()) return;
      const w = bw.clientWidth, h = bw.clientHeight;
      if (!w || !h) return;
      if (dustCanvas.width !== w || dustCanvas.height !== h) {
        dustCanvas.width = w;
        dustCanvas.height = h;
      }
      const dt = dlast ? Math.min(0.05, (now - dlast) / 1000) : 1 / 60;
      dlast = now;
      const ease = 1 - Math.exp(-dt * 5);
      dmx += (dtx - dmx) * ease;
      dmy += (dty - dmy) * ease;
      bw.style.setProperty("--mx", dmx.toFixed(3));
      bw.style.setProperty("--my", dmy.toFixed(3));
      if (dustCtx) {
        dustCtx.clearRect(0, 0, w, h);
        dust = dust.filter((p) => (p.l -= 0.018) > 0);
        for (const p of dust) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.02;
          dustCtx.globalAlpha = p.l;
          dustCtx.fillStyle = p.c;
          dustCtx.beginPath();
          dustCtx.arc(p.x, p.y, p.s * p.l, 0, Math.PI * 2);
          dustCtx.fill();
        }
        dustCtx.globalAlpha = 1;
      }
      const moving = dust.length || Math.abs(dtx - dmx) + Math.abs(dty - dmy) > 0.002;
      if (moving) draf = requestAnimationFrame(dustTick);
    }
    const startDust = () => {
      if (calm || draf || !lightVisible()) return;
      dlast = 0;
      draf = requestAnimationFrame(dustTick);
    };
    if (!calm) {
      const moveLight = (e) => {
        if (bw.offsetParent === null) return;
        const r = section.getBoundingClientRect();
        const px = e.clientX - r.left;
        const py = e.clientY - r.top;
        dtx = (px / r.width) * 2 - 1;
        dty = (py / r.height) * 2 - 1;
        for (const el of earths) {
          const b = el.getBoundingClientRect();
          el.classList.toggle(
            "pull",
            Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) < b.width * 0.7
          );
        }
        if (dustCtx) {
          for (let i = 0; i < 3 && dust.length < 120; i++) {
            dust.push({
              x: px, y: py,
              vx: (Math.random() - 0.5) * 1.6,
              vy: -Math.random(),
              s: 1.5 + Math.random() * 3,
              l: 1,
              c: Math.random() < 0.5 ? "#c8921f" : "#e9b53f",
            });
          }
        }
        startDust();
      };
      section.addEventListener("pointermove", moveLight, { passive: true });
      section.addEventListener("pointerdown", moveLight, { passive: true });
      section.addEventListener("pointerleave", () => {
        dtx = dty = 0;
        earths.forEach((el) => el.classList.remove("pull"));
        startDust();
      }, { passive: true });
    }
  }
}

/* ---------- Canvas scene for Projects: layered PCB ---------- */
// Each scene has build(env) for cached artwork and draw(g, env) per frame.
// env: W, H, light, now, dt, scroll, px/py (pointer in px), tx/ty (eased tilt, -1..1)
function makeSectionScenes() {
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const sheet = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  const glowSprite = (rgb) => {
    const c = sheet(128, 128), g = c.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, `rgba(${rgb},1)`);
    grad.addColorStop(0.35, `rgba(${rgb},.38)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    return c;
  };
  const stamp = (g, sprite, x, y, r, alpha) => {
    g.globalAlpha = Math.max(0, Math.min(1, alpha));
    g.drawImage(sprite, x - r, y - r, r * 2, r * 2);
  };

  /* Projects: three copper layers at different depths, data pulses, cursor spotlight */
  const pcb = (() => {
    const TILE = 1200, PAD = 80, SPOT = 560;
    let layers = [], glow = null, spot = null;
    const route = (w, step) => {
      const snap = (v) => Math.round(v / step) * step;
      const dir = pick([-1, 1]), turn = pick([-1, 1]), flat = Math.random() < 0.6;
      const a = snap(rand(60, 200)), d = snap(rand(30, 110)), b = snap(rand(50, 220));
      let x = snap(rand(0, w)), y = snap(rand(200, TILE - 200));
      const pts = [[x, y]];
      const go = (dx, dy) => { x += dx; y += dy; pts.push([x, y]); };
      if (flat) { go(a * dir, 0); go(d * dir, d * turn); go(b * dir, 0); }
      else { go(0, a * turn * 0.6); go(d * dir, d * turn * 0.6); go(0, b * turn * 0.3); }
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
      return { pts, seg, len: seg.reduce((m, n) => m + n, 0) };
    };
    const at = (t, d) => {
      let i = 0;
      while (i < t.seg.length - 1 && d > t.seg[i]) d -= t.seg[i++];
      const k = Math.max(0, Math.min(1, d / (t.seg[i] || 1))), a = t.pts[i], b = t.pts[i + 1];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    const chip = (g, x, y, w, h, line, body) => {
      const pitch = 14;
      g.fillStyle = line;
      for (let i = pitch; i < w - 4; i += pitch) { g.fillRect(x + i - 3, y - 9, 6, 9); g.fillRect(x + i - 3, y + h, 6, 9); }
      for (let i = pitch; i < h - 4; i += pitch) { g.fillRect(x - 9, y + i - 3, 9, 6); g.fillRect(x + w, y + i - 3, 9, 6); }
      // Offset shadow and a lit top edge give the package some height
      g.fillStyle = "rgba(0,0,0,.35)";
      g.fillRect(x + 7, y + 9, w, h);
      g.fillStyle = body;
      g.fillRect(x, y, w, h);
      g.strokeStyle = line;
      g.lineWidth = 1.4;
      g.strokeRect(x, y, w, h);
      g.strokeRect(x + 7, y + 7, w - 14, h - 14);
      g.beginPath(); g.arc(x + 16, y + 16, 3.5, 0, TAU); g.stroke();
    };
    const build = ({ W, light }) => {
      const line = light ? "#8a5c10" : "#7dffa0";
      const body = light ? "#e3cf9f" : "#0d1a13";
      glow = glowSprite(light ? "190,120,10" : "125,255,160");
      spot = sheet(SPOT, SPOT);
      const w = W + PAD * 2;
      const density = Math.max(0.35, w / 1500);
      layers = [
        { depth: 0.05, tilt: 8, alpha: light ? 0.16 : 0.12, width: 1.2, step: 15, traces: 60, chips: 4, size: 0.7, pulses: 8 },
        { depth: 0.13, tilt: 20, alpha: light ? 0.28 : 0.2, width: 2, step: 20, traces: 42, chips: 4, size: 1, pulses: 14 },
        { depth: 0.26, tilt: 42, alpha: light ? 0.36 : 0.27, width: 3.4, step: 30, traces: 16, chips: 2, size: 1.5, pulses: 8 },
      ].map((cfg) => {
        const art = sheet(w, TILE), g = art.getContext("2d");
        g.strokeStyle = g.fillStyle = line;
        g.lineJoin = g.lineCap = "round";
        const traces = Array.from({ length: Math.round(cfg.traces * density) }, () => route(w, cfg.step));
        for (const t of traces) {
          // A bus: the same route repeated once or twice beside itself
          const lanes = pick([1, 1, 2, 3]);
          for (let n = 0; n < lanes; n++) {
            const off = n * cfg.width * 4.5;
            g.lineWidth = cfg.width;
            g.beginPath();
            t.pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + off) : g.moveTo(p[0], p[1] + off)));
            g.stroke();
            for (const p of [t.pts[0], t.pts[t.pts.length - 1]]) {
              g.globalCompositeOperation = "destination-out";
              g.beginPath(); g.arc(p[0], p[1] + off, cfg.width * 2, 0, TAU); g.fill();
              g.globalCompositeOperation = "source-over";
              g.beginPath(); g.arc(p[0], p[1] + off, cfg.width * 2, 0, TAU); g.stroke();
            }
          }
        }
        for (let i = 0; i < Math.round(cfg.chips * Math.max(1, density)); i++) {
          const cw = rand(80, 150) * cfg.size, ch = rand(70, 120) * cfg.size;
          chip(g, rand(0, Math.max(1, w - cw)), rand(30, TILE - ch - 30), cw, ch, line, body);
        }
        const pulses = Array.from({ length: Math.round(cfg.pulses * Math.max(0.6, density)) }, () => ({ t: pick(traces), d: -rand(0, 300), v: rand(70, 170) }));
        return { ...cfg, art, traces, pulses };
      });
    };
    const draw = (g, env) => {
      const { W, H, dt, light } = env;
      const sg = spot.getContext("2d");
      for (const l of layers) {
        const ox = -PAD - env.tx * l.tilt;
        const shift = env.scroll * l.depth + env.ty * l.tilt + env.now * 0.004 * (1 + l.depth * 6);
        const oy = -(((shift % TILE) + TILE) % TILE);
        g.globalAlpha = l.alpha;
        for (let y = oy; y < H; y += TILE) g.drawImage(l.art, ox, y);
        if (env.px > -SPOT) {
          // Copper under the cursor lights up
          sg.globalCompositeOperation = "source-over";
          sg.clearRect(0, 0, SPOT, SPOT);
          const sx = env.px - SPOT / 2, sy = env.py - SPOT / 2;
          for (let y = oy; y < H; y += TILE) sg.drawImage(l.art, ox - sx, y - sy);
          sg.globalCompositeOperation = "destination-in";
          const fade = sg.createRadialGradient(SPOT / 2, SPOT / 2, 0, SPOT / 2, SPOT / 2, SPOT / 2);
          fade.addColorStop(0, "#000");
          fade.addColorStop(1, "rgba(0,0,0,0)");
          sg.fillStyle = fade;
          sg.fillRect(0, 0, SPOT, SPOT);
          g.globalAlpha = 0.55;
          g.drawImage(spot, sx, sy);
        }

        g.strokeStyle = light ? "#a8650a" : "#b6ffc9";
        g.lineCap = "round";
        for (const p of l.pulses) {
          p.d += p.v * dt;
          if (p.d > p.t.len + 60) { p.t = pick(l.traces); p.d = -rand(0, 120); p.v = rand(70, 170); }
          if (p.d < 0) continue;
          const head = at(p.t, Math.min(p.d, p.t.len));
          const landed = Math.max(0, p.d - p.t.len) / 60;
          for (let y = oy; y < H; y += TILE) {
            const hx = ox + head[0], hy = y + head[1];
            if (hx < -80 || hx > W + 80 || hy < -80 || hy > H + 80) continue;
            for (let k = 0; k < 7; k++) {
              const a = Math.min(p.t.len, p.d - k * 9), b = Math.min(p.t.len, p.d - (k + 1) * 9);
              if (a <= 0 || a === b) continue;
              const A = at(p.t, a), B = at(p.t, Math.max(0, b));
              g.globalAlpha = (1 - k / 7) * 0.85;
              g.lineWidth = l.width * 1.3;
              g.beginPath(); g.moveTo(ox + A[0], y + A[1]); g.lineTo(ox + B[0], y + B[1]); g.stroke();
            }
            stamp(g, glow, hx, hy, (10 + l.width * 5) * (1 + landed * 1.6), 0.7 * (1 - landed));
          }
        }
      }
    };
    return { build, draw };
  })();

  return { projects: pcb };
}

/* ---------- Animated section backgrounds: one fixed stage, one motif per section ---------- */
function setupSectionBackgrounds() {
  const DIR = "assets/images/section-bg/";
  const sections = [[".hero", "home"], ["#about", "about"], ["#projects", "projects"], ["#experience", "experience"], ["#certificates", "experience"], ["#contact", ""]]
    .map(([sel, name]) => ({ node: document.querySelector(sel), name }))
    .filter((s) => s.node);
  if (!sections.length) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isLight = () => document.documentElement.dataset.theme === "light";

  const lit = '<div class="sbg-motif"></div><div class="sbg-lit"><i></i><i></i><i class="sbg-cursor"></i></div>';
  const face = (theme, kind, extra) => `<div class="sbg-face is-${kind} for-${theme}"><img data-src="${DIR}avatar-${theme}-${kind}.webp" alt="">${extra}</div>`;
  const eyes = '<i class="sbg-eye" style="left:40.23%"></i><i class="sbg-eye" style="left:58.59%"></i>';
  const lids = '<i class="sbg-lid" style="left:35.74%;width:9.77%"></i><i class="sbg-lid" style="left:54.69%;width:8.59%"></i>';
  const stage = el("div", "section-stage");
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML = `
    <div class="sbg-layer sbg-home"><div class="sbg-tilt"><div class="sbg-motif"></div></div><i class="sbg-cursor"></i></div>
    <div class="sbg-layer sbg-about">${lit}
      <div class="sbg-avatar"><div class="sbg-breath">
        ${face("dark", "shadow", eyes)}${face("dark", "color", lids)}${face("light", "shadow", eyes)}${face("light", "color", lids)}
        <i class="sbg-gem"></i><i class="sbg-scan"></i>
      </div></div>
    </div>
    <div class="sbg-layer sbg-experience"><div class="sbg-tree"><div class="sbg-loki"><i></i><i></i><i></i><b></b></div></div></div>
    <canvas class="sbg-canvas"></canvas><canvas class="sbg-canvas"></canvas>`;
  const rune = document.querySelector("body > .darkhold-overlay");
  if (rune) rune.after(stage); else document.body.append(stage);

  const avatar = stage.querySelector(".sbg-avatar");
  const loadAvatar = () => avatar.querySelectorAll(`.for-${isLight() ? "light" : "dark"} img[data-src]`).forEach((img) => {
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
  });
  setTimeout(loadAvatar, 2500);
  const tree = stage.querySelector(".sbg-tree"), experience = document.getElementById("experience");
  const loadTree = () => stage.classList.add("has-tree");
  setTimeout(loadTree, 3000);

  const canvases = [...stage.querySelectorAll("canvas")];
  let canvas = canvases[0], g = canvas.getContext("2d");
  let W = 0, H = 0, mode = null, parts = [], raf = 0, last = 0;

  const scenes = makeSectionScenes();
  const env = { W: 0, H: 0, light: false, now: 0, dt: 0, scroll: 0, px: -2000, py: -2000, tx: 0, ty: 0 };
  let goalX = 0, goalY = 0, builtH = 0;
  const built = {};
  const build = (name = mode) => {
    if (!scenes[name] || !W || !H) return;
    const key = [W, builtH, isLight()].join();
    if (built[name] === key) return;
    built[name] = key;
    scenes[name].build({ ...env, W, H, light: isLight(), scroll: window.scrollY });
  };
  // Prepare the scenes while the page is idle, so scrolling into a section does not stutter
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
  const prepare = () => Object.keys(scenes).forEach((name, i) => setTimeout(() => idle(() => build(name)), 3000 + i * 500));
  prepare();

  const rand = (a, b) => a + Math.random() * (b - a);
  const spawn = (p, first) => {
    p.x = Math.random() * W;
    p.y = first ? Math.random() * H : H + 8;
    p.p = Math.random() * 6.28;
    p.v = rand(6, 22); p.s = mode === "about" ? 3 : rand(1, 2.2);
    return p;
  };
  const fill = () => {
    const n = mode === "about" ? 34 : W * H / 26000;
    parts = mode && mode !== "experience" && !scenes[mode] ? Array.from({ length: Math.round(Math.max(12, Math.min(60, n))) }, () => spawn({}, true)) : [];
  };
  const draw = (now, dt) => {
    const light = isLight();
    g.clearRect(0, 0, W, H);
    if (mode === "experience") {
      // The tree slides slowly against the scroll and leans with the cursor
      const r = experience.getBoundingClientRect();
      const k = Math.max(0, Math.min(1, (H / 2 - r.top) / r.height));
      env.tx += (goalX - env.tx) * Math.min(1, dt * 4);
      tree.style.transform = `translate3d(${(-env.tx * 8).toFixed(2)}px, ${((0.5 - k) * H * 0.1).toFixed(2)}px, 0)`;
      return;
    }
    if (scenes[mode]) {
      env.tx += (goalX - env.tx) * Math.min(1, dt * 4);
      env.ty += (goalY - env.ty) * Math.min(1, dt * 4);
      Object.assign(env, { light, now, dt, scroll: window.scrollY });
      scenes[mode].draw(g, env);
      g.globalAlpha = 1;
      return;
    }
    g.fillStyle = light ? "#b57a12" : "#7dffa0";
    for (const p of parts) {
      p.y -= p.v * dt;
      if (p.y < -8) spawn(p);
      const up = p.y / H, x = p.x + Math.sin(now / 1400 + p.p) * 14;
      g.globalAlpha = Math.max(0, 0.5 * Math.sin(Math.PI * up)) * (0.6 + 0.4 * Math.sin(now / 900 + p.p));
      g.fillRect(Math.round(x), Math.round(p.y), p.s, p.s);
    }
    g.globalAlpha = 1;
  };
  const tick = (now) => {
    raf = 0;
    if (!mode || document.hidden) return;
    raf = requestAnimationFrame(tick);
    if (now - last < 32) return;
    const dt = Math.min(0.06, (now - last) / 1000);
    last = now;
    draw(now, dt);
  };
  // Reduced motion gets a single still frame
  const still = () => { if (calm && scenes[mode]) draw(4000, 0); };
  const wake = () => { if (!calm && mode && !raf && !document.hidden) raf = requestAnimationFrame(tick); };
  const resize = () => {
    // Mobile toolbars change only the height; keep the particles then
    const wide = W !== window.innerWidth;
    W = window.innerWidth;
    H = window.innerHeight;
    for (const c of canvases) { c.width = W; c.height = H; }
    if (wide) fill();
    if (wide || Math.abs(H - builtH) > 120) { builtH = H; build(); }
    env.W = W; env.H = H;
    still();
  };

  const setMode = (next) => {
    if (next === mode) return;
    mode = next;
    stage.classList.toggle("is-on", Boolean(next));
    stage.querySelectorAll(".sbg-layer").forEach((n) => n.classList.toggle("is-active", Boolean(next) && n.classList.contains("sbg-" + next)));
    avatar.classList.remove("is-on");
    if (next === "about") loadAvatar();
    if (next === "experience") loadTree();
    if (next) {
      canvas = canvases[canvas === canvases[0] ? 1 : 0];
      g = canvas.getContext("2d");
      g.clearRect(0, 0, W, H);
      canvases.forEach((c) => c.classList.toggle("is-front", c === canvas));
    }
    fill();
    build();
    still();
    wake();
  };
  let queued = false;
  const locate = () => {
    queued = false;
    const mid = window.innerHeight * 0.55;
    let current = sections[0];
    for (const s of sections) if (s.node.getBoundingClientRect().top <= mid) current = s;
    setMode(current.name);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(locate); } };

  const overAvatar = (e) => {
    const r = avatar.getBoundingClientRect();
    return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width * 0.42;
  };
  // The summary has no card behind it, so the avatar stays dim while it is being read
  const reading = (e) => e.target instanceof Element && e.target.closest(".about-summary");
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !mode) return;
    stage.style.setProperty("--cx", e.clientX + "px");
    stage.style.setProperty("--cy", e.clientY + "px");
    env.px = e.clientX; env.py = e.clientY;
    goalX = (e.clientX / W) * 2 - 1; goalY = (e.clientY / H) * 2 - 1;
    if (mode === "about") avatar.classList.toggle("is-on", overAvatar(e) && !reading(e));
  }, { passive: true });
  let touch = false;
  window.addEventListener("pointerdown", (e) => { touch = e.pointerType === "touch"; }, { passive: true });
  document.getElementById("about")?.addEventListener("click", (e) => {
    if (!touch || mode !== "about" || !overAvatar(e) || e.target.closest("a, button, .tag-btn, .stat-box, .earth-rig")) return;
    avatar.classList.toggle("is-on");
  });

  if (!calm) (function blink() {
    setTimeout(() => {
      avatar.classList.add("is-blink");
      setTimeout(() => { avatar.classList.remove("is-blink"); blink(); }, 130);
    }, rand(2500, 6000));
  })();

  new MutationObserver(() => { if (mode === "about") loadAvatar(); build(); still(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", () => { resize(); queue(); });
  resize();
  locate();
}

function deferHeroModel(container) {
  if (!container) return;
  const start = () => {
    if (!container.classList.contains("is-ready") && !container.classList.contains("is-failed")) {
      mountHeroModel(container);
    }
  };
  // Let the page paint and become interactive before importing WebGL modules
  // and decoding the 2.5 MB hero asset.
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(start, { timeout: 1200 });
  } else {
    window.setTimeout(start, 350);
  }
}

async function init() {
  const boot = setupLoader();
  boot.step(8);
  setupCursor();
  setupGlassTouch();
  setupChrome();
  setupClickFX();
  setupHeroSpell();
  setupSectionBackgrounds();
  setupContactBackdrop();
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("page-refresh")?.addEventListener("click", () => window.location.reload());
  const heroModel = document.getElementById("hero-model");
  setupLightbox();

  const fonts = document.fonts.ready
    .then(() => boot.step(35))
    .catch(() => {});
  try {
    boot.step(18);
    const [profile, projects, experience, certificates, birotorPresets] = await Promise.all([
      loadJSON("data/profile.json"),
      loadJSON("data/projects.json"),
      loadJSON("data/experience.json"),
      loadJSON("data/certificates.json"),
      loadJSON("data/birotor-presets.json").catch(() => null),
    ]);
    renderProfile(profile, projects.length);
    setupStats();
    renderProjects(projects, birotorPresets);
    renderExperience(experience);
    renderCertificates(certificates);
    boot.step(60);
  } catch (err) {
    console.error(err);
    document.getElementById("hero-name").textContent =
      "Data could not be retrieved. Please serve the site through a local server, such as Live Server.";
  }
  // Fonts are decorative here; do not hold the boot screen for a slow font
  // request or any WebGL/model work.
  await Promise.race([fonts, new Promise((r) => setTimeout(r, 450))]);
  boot.step(92);
  await boot.finish();
  setupReveal();
  deferHeroModel(heroModel);
}

init();
