# Liam Verstraeten — Portfolio

A static website (HTML/CSS/JS, no build step). All text and image paths live in `content/*.json`,
which you can edit through a web form (Pages CMS) or by hand.

| File | What it controls |
|---|---|
| `content/site.json` | Home texts, page intros, About page |
| `content/projects.json` | Projects gallery |
| `content/artwork.json` | Artwork gallery |
| `content/gamejams.json` | Game jams gallery |
| `content/general.json` | Email + social links |
| `images/` | Your images (one subfolder per section) |
| `.pages.yml` | Tells Pages CMS which forms to show |

---
# Part 1 — Put the site on GitHub

## Option A: browser only (no installs)
1. Sign in to github.com → **+** (top right) → **New repository**.
2. Name it, e.g. `portfolio`. Set it to **Public**. Do NOT tick "Add a README". Click **Create repository**.
3. On the empty repo page click **uploading an existing file**.
4. Unzip this folder on your computer, open it, select EVERYTHING inside it (`index.html`, `content`, `css`, `js`, `images`, `.pages.yml`, `.nojekyll`, ...) and drag it into the browser.
   `index.html` must end up at the top level of the repo, not inside an extra folder.
5. Click **Commit changes**.
6. Check that `.pages.yml` and `.nojekyll` are listed in the repo. Hidden files are sometimes skipped. If one is missing: **Add file → Create new file**, type its exact name, paste the contents (`.nojekyll` can be empty), commit.

## Option B: command line (Git installed)
```bash
cd path/to/LiamPortfolio
git init -b main
git add .
git commit -m "Initial portfolio"
git remote add origin https://github.com/YOUR-USERNAME/portfolio.git
git push -u origin main
```
(Create the empty public repo on github.com first, as in steps 1–2 above. Git will ask you to sign in; a browser prompt or the GitHub Desktop app is the easiest way.)

---
# Part 2 — Publish with GitHub Pages
1. In the repo: **Settings → Pages**.
2. Under **Build and deployment → Source** choose **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)** → **Save**.
4. Wait 1–2 minutes (progress is under the **Actions** tab). The address appears at the top of the Pages settings:
   `https://YOUR-USERNAME.github.io/portfolio/`
   Tip: a repo named exactly `YOUR-USERNAME.github.io` gets the shorter address `https://YOUR-USERNAME.github.io/`.
5. Optional: add your own domain under **Settings → Pages → Custom domain** (you buy the domain separately and add the DNS records GitHub shows you).

---
# Part 3 — Edit the site with Pages CMS
1. Go to **https://app.pagescms.org** and choose **Sign in with GitHub**.
2. Allow it to install/access the repository when asked (choose your `portfolio` repo only).
3. Open the repo in Pages CMS. You'll see: Page texts, Email & social links, Projects, Artwork, Game Jams, plus a **Media** section.
4. Edit a form → **Save**. Each save is a commit to GitHub, and GitHub Pages republishes the site about a minute later.

**Adding a project:** Projects → *Add an entry* → fill in the fields → upload a cover image and gallery images (they go to `images/`) → Save. The order in the list is the order on the site (drag to reorder). Tick **Show on the home page** to feature it.

**Images:** resize before uploading (about 1600 px on the long side, under ~500 KB each) so the site stays fast. Avoid unusual characters in file names.

---
# Editing locally instead
- Edit the `.json` files in any text editor and push the changes (`git add . && git commit -m "Update" && git push`).
- Preview locally: the site loads its content with `fetch`, so don't double-click `index.html`. Use VS Code **Live Server** (right-click `index.html` → Open with Live Server) or run `python -m http.server` in this folder and open http://localhost:8000.
- If you edit through Pages CMS too, run `git pull` before editing locally so you don't overwrite those changes.

# Troubleshooting
- **Blank page / red error box:** content files failed to load. Check the browser console (F12) and that the `content/` folder was uploaded.
- **Images don't show:** file names are case-sensitive on GitHub (`Cover.JPG` ≠ `cover.jpg`), and the path in the CMS must match the file in `images/`.
- **Changes not visible:** wait a minute, then hard refresh (Ctrl/Cmd + Shift + R). Check the **Actions** tab for a failed deployment.
- **No forms in Pages CMS:** `.pages.yml` is missing from the repo's top level.


---
# Project pages (Projects / Artwork / Game Jams) — how the content works
- **Cover**: thumbnail on the gallery card (image, gif or video; cropped to fit the card on purpose).
- **Header slideshow** (optional): the media at the top of the project page. Add several images/gifs/videos to get arrows + dots. Leave it empty to show the cover. Never cropped.
- **Text sections**: each has an optional title, optional text and optional media shown under the text. Leave the title empty for no title; add a media-only section to put media between two texts. Drag sections to reorder.
- **Gallery**: images, gifs and videos at the bottom (never cropped; images open large when clicked).
- **Videos** must be `.mp4` (H.264) or `.webm`. `.mkv` does not play in browsers: convert it first (e.g. with HandBrake). Keep videos small (a few MB) so the site stays fast.
- **Text sizes**: Page texts > Text sizes (pixels; "Giant titles" is a percentage).
