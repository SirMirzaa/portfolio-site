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

  if (p.photo) {
    const fig = document.getElementById("about-photo");
    const img = el("img");
    img.src = p.photo;
    img.alt = p.name;
    img.loading = "lazy";
    fig.append(img);
    fig.hidden = false;
  }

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

  const c = p.contact;
  const links = [
    c.instagram && { key: "instagram", label: "Instagram", href: c.instagram },
    c.github && { key: "github", label: "GitHub", href: c.github },
    c.email && { key: "gmail", label: "Gmail", href: `mailto:${c.email}` },
    c.linkedin && { key: "linkedin", label: "LinkedIn", href: c.linkedin },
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
    const a = socialLink(l, "social-btn");
    a.append(el("span", "social-label", l.label));
    li.append(a);
    contact.append(li);
  });
  const email = document.getElementById("contact-email");
  if (c.email) { email.href = `mailto:${c.email}`; email.textContent = c.email; } else email.remove();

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
  const minTime = seen ? 300 : 1400; // first visit gets the full boot sequence
  const start = performance.now();
  // The label follows the bar, so it never says READY at 20%
  const LABELS = [[0, "POWER ON"], [15, "FETCHING DATA"], [30, "LOADING FONTS"], [55, "CALIBRATING IMU"], [80, "RENDERING PCB"], [100, "READY"]];
  let target = 0, shown = 0, raf = 0, last = 0, onFull = null;

  const draw = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    // Ease toward the target, but never slower than 45 %/s
    shown = Math.min(target, shown + Math.max((target - shown) * 5, 45) * dt);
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
        setTimeout(() => {
          loader.classList.add("is-done");
          root.classList.remove("is-loading");
          sessionStorage.setItem("booted", "1");
          setTimeout(() => loader.remove(), 900);
          resolve();
        }, 250);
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
  const dot = el("div", "cursor-dot");
  const ring = el("div", "cursor-ring");
  dot.setAttribute("aria-hidden", "true");
  ring.setAttribute("aria-hidden", "true");
  document.body.append(dot, ring);
  const root = document.documentElement;
  root.classList.add("has-cursor");

  let x = -100, y = -100, rx = x, ry = y, raf = 0;
  const follow = () => {
    raf = 0;
    rx += (x - rx) * 0.18;
    ry += (y - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    if (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1) raf = requestAnimationFrame(follow);
  };
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate(${x}px, ${y}px)`;
    root.classList.add("cursor-on");
    if (!raf) raf = requestAnimationFrame(follow);
  }, { passive: true });
  document.addEventListener("pointerover", (e) => {
    const t = e.target;
    ring.classList.toggle("is-link", !!t.closest("a, button, .timeline-photo"));
    ring.classList.toggle("is-drag", t.tagName === "CANVAS");
  });
  document.addEventListener("pointerdown", () => ring.classList.add("is-down"));
  document.addEventListener("pointerup", () => ring.classList.remove("is-down"));
  document.documentElement.addEventListener("pointerleave", () => root.classList.remove("cursor-on"));
}

/* ---------- 3D model viewer (three.js, loaded only when needed) ---------- */
let threeModules;
function loadThree() {
  // "three" and "three/addons/" are resolved by the import map in index.html
  threeModules ||= Promise.all([
    import("three"),
    import("three/addons/loaders/STLLoader.js"),
    import("three/addons/controls/OrbitControls.js"),
    import("three/addons/loaders/GLTFLoader.js"),
    import("three/addons/environments/RoomEnvironment.js"),
  ]);
  return threeModules;
}

// Hero: a floating PCB model (GLB exported from KiCad) that sways and follows the cursor
function mountHeroModel(container) {
  const src = container.dataset.src;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  loadThree()
    .then(([THREE, , , { GLTFLoader }, { RoomEnvironment }]) =>
      new GLTFLoader().loadAsync(src).then((gltf) => ({ THREE, RoomEnvironment, model: gltf.scene }))
    )
    .then(({ THREE, RoomEnvironment, model }) => {
      // KiCad's GLB leaves metalness unset (glTF default = fully metallic), which washes
      // everything out. Make parts matte, keep pins metallic, and make the soldermask solid green.
      model.traverse((o) => {
        if (!o.isMesh) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
          const { r, g, b } = m.color;
          const isSoldermask = m.transparent && m.opacity < 0.86 && g > r && g > b;
          // FR4 board body (KiCad default tan); coplanar with the mask, so tint it to match
          const isBoardBody = !m.transparent && Math.abs(r - 0.42) < 0.03 && Math.abs(g - 0.45) < 0.03 && Math.abs(b - 0.29) < 0.03;
          if (isBoardBody) {
            m.color.setHex(0x0c4a2c);
            m.metalness = 0.05;
            m.roughness = 0.5;
            return;
          }
          const isGold = r > 0.6 && g > 0.4 && g < 0.6 && b < 0.3;
          const isSilver = r > 0.6 && r < 0.95 && Math.abs(r - g) < 0.05 && Math.abs(g - b) < 0.2 && m.opacity === 1;
          if (isSoldermask) {
            m.transparent = false;
            m.opacity = 1;
            m.color.setHex(0x0f5a36);
            m.metalness = 0.05;
            m.roughness = 0.4;
            m.polygonOffset = true; // draw just in front of the board body (no z-fighting)
            m.polygonOffsetFactor = -1;
            m.polygonOffsetUnits = -1;
          } else if (isGold || isSilver) {
            m.metalness = 0.9;
            m.roughness = 0.3;
          } else {
            m.metalness = 0.05;
            m.roughness = 0.55;
          }
        });
      });

      // Center the board and scale its longest side to 2 units
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      model.position.sub(box.getCenter(new THREE.Vector3()));
      const pivot = new THREE.Group();
      pivot.add(model);
      pivot.scale.setScalar(2 / Math.max(size.x, size.y, size.z));

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      container.prepend(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
      const key = new THREE.DirectionalLight(0xffffff, 1.2);
      key.position.set(2, 4, 3);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0x2dd4bf, 1.5);
      rim.position.set(-3, 1, -2);
      scene.add(rim);
      scene.add(pivot);

      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 2.6, 3.4);
      camera.lookAt(0, 0, 0);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = container;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      new ResizeObserver(resize).observe(container);
      resize();

      // Cursor parallax (eased)
      const pointer = { x: 0, y: 0 };
      const eased = { x: 0, y: 0 };
      window.addEventListener("pointermove", (e) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      }, { passive: true });

      const clock = new THREE.Clock();
      let visible = true;
      let raf = 0;
      const tick = () => {
        raf = 0;
        if (!visible) return;
        const t = clock.getElapsedTime();
        eased.x += (pointer.x - eased.x) * 0.05;
        eased.y += (pointer.y - eased.y) * 0.05;
        pivot.rotation.y = Math.sin(t / 2) * 0.5 + eased.x * 0.35;
        pivot.rotation.x = Math.sin(t / 3) * 0.12 + eased.y * 0.2;
        pivot.rotation.z = Math.sin(t / 4) * 0.05;
        pivot.position.y = Math.sin(t * 1.1) * 0.06;
        renderer.render(scene, camera);
        if (!reduceMotion) raf = requestAnimationFrame(tick);
      };
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) tick();
      }).observe(container);
      tick();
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

  loadThree()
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

/* ---------- Projects ---------- */
// Image/3D switcher for projects that define a `media` list
function mediaVisual(p) {
  const wrap = el("div", "media");
  const frame = el("div", "visual-frame");
  const tabs = el("div", "media-tabs");
  let cleanup = null;
  let dl = null;

  const show = (m, btn) => {
    if (cleanup) { cleanup(); cleanup = null; }
    frame.replaceChildren();
    frame.classList.toggle("is-3d", m.type === "stl");
    // Portrait media sits whole on a grid backdrop instead of being cropped
    frame.classList.toggle("is-video", m.type === "video" || m.fit === "contain");
    tabs.querySelectorAll(".media-tab").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    if (dl) {
      // The download link follows the open 3D tab
      dl.hidden = m.type !== "stl";
      if (m.type === "stl" && m.src) dl.href = m.src;
    }
    if (m.type === "stl" && m.parts) {
      // Several parts in one tab: chips inside the frame switch between them
      const chips = el("div", "part-chips");
      const showPart = (part, chip) => {
        if (cleanup) cleanup();
        frame.querySelectorAll("canvas, .viewer-status").forEach((n) => n.remove());
        cleanup = mountSTL(frame, part.src);
        chips.querySelectorAll(".part-chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        if (dl) dl.href = part.src;
      };
      m.parts.forEach((part) => {
        const chip = el("button", "part-chip", part.label);
        chip.type = "button";
        chip.addEventListener("click", () => showPart(part, chip));
        chips.append(chip);
      });
      frame.append(chips);
      showPart(m.parts[0], chips.firstChild);
    } else if (m.type === "stl") {
      cleanup = mountSTL(frame, m.src);
    } else if (m.type === "video") {
      const video = el("video");
      Object.assign(video, { src: m.src, muted: true, loop: true, playsInline: true, preload: "metadata" });
      video.setAttribute("aria-label", `${p.title}: ${m.label}`);
      frame.append(video);
      // Play only while visible, and never autoplay for reduced-motion users
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        video.controls = true;
      } else {
        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause()));
        io.observe(frame);
        cleanup = () => io.disconnect();
      }
    } else {
      const img = el("img");
      img.src = m.src;
      img.alt = `${p.title}: ${m.label}`;
      img.loading = "lazy";
      frame.append(img);
    }
  };

  p.media.forEach((m) => {
    const btn = el("button", "media-tab", m.label);
    btn.type = "button";
    btn.addEventListener("click", () => show(m, btn));
    tabs.append(btn);
  });
  if (p.media.some((m) => m.type === "stl")) {
    dl = el("a", "media-download", "Download .stl");
    dl.download = "";
    tabs.append(dl);
  }

  wrap.append(frame, tabs);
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

    if (x.photos && x.photos.length) {
      const strip = el("div", "timeline-photos");
      x.photos.forEach((src, i) => {
        const btn = el("button", "timeline-photo");
        btn.type = "button";
        btn.setAttribute("aria-label", `${x.organization}: photo ${i + 1} of ${x.photos.length}`);
        const img = el("img");
        img.src = src;
        img.alt = "";
        img.loading = "lazy";
        btn.append(img);
        btn.addEventListener("click", () => openLightbox(x.photos, i, x.organization));
        strip.append(btn);
      });
      entry.append(strip);
    }
    list.append(entry);
  });
}

/* ---------- Lightbox ---------- */
const lightbox = { photos: [], index: 0, title: "" };

function showLightboxPhoto() {
  const dlg = document.getElementById("lightbox");
  const { photos, index, title } = lightbox;
  const img = dlg.querySelector(".lightbox-img");
  img.src = photos[index];
  img.alt = `${title}: photo ${index + 1}`;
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
  document.getElementById("lightbox").showModal();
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

async function init() {
  const boot = setupLoader();
  boot.step(8);
  setupCursor();
  document.getElementById("year").textContent = new Date().getFullYear();
  const heroModel = document.getElementById("hero-model");
  if (heroModel) mountHeroModel(heroModel);
  setupLightbox();

  const fonts = document.fonts.ready.then(() => boot.step(35));
  const hero = heroSettled(heroModel).then(() => boot.step(92));
  try {
    boot.step(18);
    const [profile, projects, experience] = await Promise.all([
      loadJSON("data/profile.json"),
      loadJSON("data/projects.json"),
      loadJSON("data/experience.json"),
    ]);
    renderProfile(profile, projects.length);
    renderProjects(projects);
    renderExperience(experience);
    boot.step(60);
  } catch (err) {
    console.error(err);
    document.getElementById("hero-name").textContent =
      "Gagal memuat data. Jalankan lewat local server (mis. Live Server).";
  }
  // Never hold the page longer than 6 s for a slow 3D model
  await Promise.race([Promise.all([fonts, hero]), new Promise((r) => setTimeout(r, 6000))]);
  await boot.finish();
  setupReveal();
}

init();
