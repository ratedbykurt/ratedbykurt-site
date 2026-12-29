# Rated by Kurt publishing

The shared rules in `AGENTS.md` and `CLAUDE.md` apply to every change. `main` is the only working and production branch; `release` is a backup only.

## Repeatable build

Start from an up-to-date clean checkout of `main` (`git pull --ff-only origin main`). With Git and Python 3.10+ installed, run `python3 _deploy/build.py` from the repository root, with no pre-existing local `dist/`. Netlify reads the same command and the `dist` publish directory from `netlify.toml`. No package install is required for the static build; Netlify installs the function dependencies from the root package manifest and lockfile. Only tracked web assets at the root and in `world/` are included. When adding a public directory or asset type, update the build rules and check the result before publishing.

Stage new public files before building so the tracked-file build includes them. Run the build before every push; never push if it fails. Check the latest remote `main` before pushing and reconcile newer changes without overwriting them. Batch changes to minimize production deployments (about 15 credits each); include `[skip netlify]` in the commit message if a commit should not publish yet.

## Production workflow

1. Use only the existing Netlify project `ratedbykurt` and GitHub repository `ratedbykurt/ratedbykurt-site`. Production branch: `main`; build command: `python3 _deploy/build.py`; publish directory: `dist`. Deploy previews and branch deploys must stay off. Keep the existing domains, environment variables, functions and stored data.
2. Push tested, batched changes to `main` to publish automatically. Do not manually upload to Netlify, use a separate production branch, force push or copy an old checkout over newer files.
3. After publication, run `python3 _security/verify_publish.py --live`. Verify the home page, the four sitemap articles, `/world` and `/world/`, the `/world/#play` entry from the homepage, avatar selection, movement, entering and leaving a shop, the library, sound on/off, both intro video orientations and a genuine 404. Test on mobile and desktop when relevant. Confirm media seeking and playback. Check the read-only `GET /api/town` returns the poll ID and four non-negative integer counts; do not vote, send live payments or issue rewards as part of a production check.
4. If a published change breaks the site, restore the previous working deploy in Netlify first, then fix the cause in `main`. A failed build never replaces the current deploy.
5. The custom domain is already on Netlify. GitHub Pages must remain retired after the verified Git-based Netlify cutover. Do not touch DNS, mail, domain ownership verification or account credentials. Never commit secrets, private data, location details, DNS exports or generated build artifacts.

See `_security/README.md` for required security and town-service checks.
