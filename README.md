# Portfolio — Mirza Pramiandra Bhirawa

Static portfolio website built with HTML, CSS, and vanilla JavaScript. All content lives in `data/*.json`.

## Structure

```
index.html          page skeleton
style.css           styles
script.js           loads JSON and renders sections
data/
  profile.json      name, summary, education, skills, contact
  projects.json     projects
  experience.json   organizations, roles & logos
  birotor-presets.json  Kp/Ti/Td PID presets for the Balancing Birotor lab
assets/images/      project photos
```

## Editing content

Edit the JSON files in `data/`. To add a project photo, put it in `assets/images/` and set
`"image": "assets/images/your-photo.jpg"` in `projects.json`.

## Running locally

`fetch()` doesn't work when opening `index.html` directly, so use a local server:

- VS Code: install **Live Server**, right-click `index.html` → *Open with Live Server*
- or: `python -m http.server 8000` then open http://localhost:8000

## Deploy

Push to GitHub → repo **Settings → Pages** → deploy from branch `main`, folder `/ (root)`.
