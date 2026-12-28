# Song Li · Robotics

[Website](https://lsongcityu.github.io/song-li/) · [Deployment history](https://github.com/lsongcityu/song-li/actions/workflows/pages.yml)

This single-page portfolio uses Hugo with a custom layout, plain CSS and JavaScript. It has no third-party theme or npm dependencies.

## Edit the content

| File | What it controls |
|---|---|
| [data/profile.toml](data/profile.toml) | Bio, affiliations and contact details |
| [data/updates.toml](data/updates.toml) | News, newest first. Use YYYY-MM for each month. An optional `url` links a post or event. |
| [data/papers.toml](data/papers.toml) | Featured, selected and additional papers. An optional `url` links a paper. |
| [data/projects.toml](data/projects.toml) | Cover images and captions. Each project ID matches a featured paper and an illustration partial. |
| [data/cv.toml](data/cv.toml) | Education and visiting appointments. Only the `education` entries appear on the page. |
| [static/assets](static/assets) | Web-ready images, the animated mark and the static fallback |

Edit an existing TOML entry or copy a complete block including its double-bracket header. Use UTF-8 and quote strings. Order in the files determines order on the page.

The Education navigation link scrolls to the on-page timeline. Earlier `#cv` bookmarks still work. Only the profile sidebar has a View CV link. It opens the PDF in a new tab when available and otherwise goes to Education.

- Replace `static/cv.pdf` with a reviewed public PDF to update the CV. The `cv_pdf` setting in `data/profile.toml` points to it. Keep the full application CV and source files outside the repository. Files in `static/` are public even without a link.
- The public PDF takes precedence during local previews too. A separately mounted `assets/cv.pdf` is only used by Hugo server when `cv_pdf` is unset.
- The sidebar displays `static/assets/song-li.webp` with the matching alpha mask `static/assets/portrait-mask.webp`. Update both together. An optional local configuration can preview a different pair without changing the public files.

## Preview and publish

Install Hugo (on macOS, `brew install hugo`). Run these commands from the repository root.

```sh
hugo server --disableFastRender
```

Open the local URL printed by Hugo. Stop the server with Ctrl+C.

```sh
hugo --panicOnWarning
python3 scripts/check.py
```

A push to `main` runs [the Pages workflow](.github/workflows/pages.yml). It uses Hugo 0.172.0, validates references and deploys the generated `public/` directory. Do not edit or commit that directory. Files in `static/` are published as-is. The repository and its history are public.

## Layout and behavior

- `layouts/home.html` renders the page. Reusable entries and original line drawings live in `layouts/_partials/`.
- `static/style.css` controls the responsive layout. `static/site.js` handles the slideshow and section highlighting.
- Hugo inlines `static/assets/hop-intro.svg`. It plays on load and replays on pointer entry or keyboard focus. Readers who prefer reduced motion see `hop.svg`.
- In `hugo.toml`, `noindex = true` requests that search engines skip the draft. It does not make the site private.
