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

function tagList(items) {
  const wrap = el("div", "tags");
  items.forEach((t) => wrap.append(el("span", "tag", t)));
  return wrap;
}

/* ---------- Profile / About ---------- */
function renderProfile(p, projectCount) {
  document.getElementById("hero-title").textContent = p.title;
  document.getElementById("hero-name").textContent = p.name;
  document.getElementById("hero-tagline").textContent = p.tagline || "";
  document.getElementById("about-summary").textContent = p.summary;

  const stats = document.getElementById("stats");
  const statData = (p.stats || []).concat([{ value: `${projectCount}+`, label: "Projects" }]);
  statData.forEach((s) => {
    const box = el("div", "stat-box glass reveal");
    box.append(el("strong", null, s.value), el("span", null, s.label));
    stats.append(box);
  });

  const edu = document.getElementById("education-list");
  p.education.forEach((e) => {
    const card = el("div", "edu-card glass reveal");
    card.append(el("h4", null, e.school), el("p", null, e.degree));
    if (e.gpa) {
      const gpa = el("p");
      gpa.append("GPA ", el("span", "gpa", e.gpa));
      card.append(gpa);
    }
    card.append(el("p", "meta", `${e.period} · ${e.location}`));
    edu.append(card);
  });

  const skills = document.getElementById("skills-list");
  p.skills.forEach((s) => {
    const card = el("div", "skill-card glass reveal");
    card.append(el("h4", null, s.category), tagList(s.items));
    skills.append(card);
  });

  const contact = document.getElementById("contact-list");
  const c = p.contact;
  [
    c.email && { label: "Email", href: `mailto:${c.email}`, text: c.email },
    c.linkedin && { label: "LinkedIn", href: c.linkedin, text: "Mirza Pramiandra Bhirawa" },
    c.github && { label: "GitHub", href: c.github, text: "@" + c.github.split("/").pop() },
    c.instagram && { label: "Instagram", href: c.instagram, text: "@" + c.instagram.split("/").pop() },
  ]
    .filter(Boolean)
    .forEach((l) => {
      const li = el("li", "reveal");
      li.append(el("span", "meta", l.label));
      const a = el("a", null, l.text);
      a.href = l.href;
      if (!l.href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
      li.append(a);
      contact.append(li);
    });
}

/* ---------- Projects ---------- */
function projectVisual(p) {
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

function renderProjects(projects) {
  const list = document.getElementById("projects-list");
  const others = document.getElementById("other-projects");

  projects.filter((p) => p.featured).forEach((p, i) => {
    const row = el("article", "project reveal");

    const info = el("div", "project-info");
    info.append(
      el("div", "project-number", String(i + 1).padStart(2, "0")),
      el("h3", null, p.title),
      el("p", "project-context", p.context),
      el("p", "meta", p.date)
    );
    const ul = el("ul", "project-points");
    p.points.forEach((pt) => ul.append(el("li", null, pt)));
    info.append(ul, el("h5", null, "Technologies applied"), tagList(p.tags));

    const visual = el("div", "project-visual");
    visual.append(projectVisual(p));

    row.append(info, visual);
    list.append(row);
  });

  projects.filter((p) => !p.featured).forEach((p) => {
    const card = el("article", "other-card glass reveal");
    card.append(el("p", "meta", `${p.context} · ${p.date}`), el("h4", null, p.title));
    const ul = el("ul");
    p.points.forEach((pt) => ul.append(el("li", null, pt)));
    card.append(ul, tagList(p.tags));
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
    head.append(el("h3", null, x.organization), el("span", "meta", x.period));
    entry.append(head, el("p", "timeline-role", x.role));
    const ul = el("ul");
    x.points.forEach((pt) => ul.append(el("li", null, pt)));
    entry.append(ul);
    list.append(entry);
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

async function init() {
  document.getElementById("year").textContent = new Date().getFullYear();
  try {
    const [profile, projects, experience] = await Promise.all([
      loadJSON("data/profile.json"),
      loadJSON("data/projects.json"),
      loadJSON("data/experience.json"),
    ]);
    renderProfile(profile, projects.length);
    renderProjects(projects);
    renderExperience(experience);
  } catch (err) {
    console.error(err);
    document.getElementById("hero-name").textContent =
      "Gagal memuat data. Jalankan lewat local server (mis. Live Server).";
  }
  setupReveal();
}

init();
