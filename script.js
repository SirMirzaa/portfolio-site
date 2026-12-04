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

async function init() {
  document.getElementById("year").textContent = new Date().getFullYear();
  const heroModel = document.getElementById("hero-model");
  if (heroModel) mountHeroModel(heroModel);
  setupLightbox();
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
