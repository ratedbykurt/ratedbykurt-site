# Rated by Kurt — shared working rules

These rules apply equally to ChatGPT, Claude and anyone editing this repository.

- `main` is the only working and production branch. Always pull the latest `main` before starting (`git switch main`, then `git pull --ff-only origin main`). `release` is a backup only: do not work on it or merge into it.
- Every push to `main` triggers a live Netlify production deployment and costs about 15 credits. Collect related changes and publish them together.
- Add `[skip netlify]` to the commit message if the changes should not go live yet. The next unmarked production push publishes the accumulated changes.
- Before every push, run `python3 _deploy/build.py` from the repository root with no pre-existing local `dist/`. Never push if the build fails. Check the latest remote `main` again before pushing; reconcile and rebuild if it has moved.
- Never upload files to Netlify by hand, never force push, and never overwrite newer files with an old copy. The existing `ratedbykurt` Netlify project publishes from GitHub `ratedbykurt/ratedbykurt-site`, branch `main`, using build command `python3 _deploy/build.py` and publish directory `dist`. Keep deploy previews and branch deploys disabled. Do not create a second project.
- Change only what was asked. Do not remove security code, polls or functions. Keep the existing domains, environment variables, functions and stored data; do not change DNS or email.
- Never put passwords, tokens, private data or location details in the repository. Keep secrets in authorized private services; never commit `.netlify/`, environment files or build artifacts.
- After publishing, check the homepage, articles, `/world/`, shops and read-only `GET /api/town` (poll ID and four non-negative integer counts). Run `python3 _security/verify_publish.py --live`. If a published change breaks the site, roll back to the previous working deploy in Netlify first, then fix the cause on `main`. If the build itself fails, the previous deploy remains live: do not publish a broken build.

See `_deploy/README.md` and `_security/README.md` for the detailed build and verification procedures.
