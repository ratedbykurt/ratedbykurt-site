# Rated by Kurt publishing

This branch is the release candidate. An existing branch does not mean the domain has switched.

## Repeatable build

Use a clean checkout of `release` with Git and Python 3.10+ and run `python3 _deploy/build.py`. Netlify reads the same command and the `dist` publish directory from `netlify.toml`. No package install is required. Only tracked web assets at the root and in `world/` are included. When adding a public directory or asset type, update the build rules and check the result before promotion.

Keep day-to-day changes on `main`. Before each planned publication merge the reviewed changes from `main` into `release` while keeping the build configuration. Use a single production deployment for a batch. Check available credits before publishing. Until cutover, GitHub Pages may still publish from main.

## First cutover

1. Connect the site repository alone. Set the Netlify production branch to `release`. Keep the old site active. Check for new main commits before testing and again before switching traffic.
2. On the assigned Netlify address verify the home page, the four sitemap articles, `/world` and `/world/`, the `/world/#play` entry from the homepage, avatar selection, movement, entering and leaving a shop, the library, sound on/off, both intro video orientations and a genuine 404. Test on mobile and desktop. Confirm media seeking and playback. Do not send live payments or issue rewards.
3. Save a private snapshot of the existing DNS records. Keep DNS hosting, nameservers, DNSSEC, mail and ownership records unchanged. Add both hostnames to the verified Netlify project with `ratedbykurt.com` as primary. Use the exact current external DNS targets displayed for this project. Check certificate prerequisites before changing routing. Never commit account credentials, verification values or a DNS export.
4. Switch only the web records for the apex and www after review. Verify both HTTPS hostnames, canonical redirects, articles, shops and mail routing. Restore the saved web targets if validation fails. Keep the prior host and domain binding available for rollback through DNS propagation.
5. After traffic has fully switched and been verified, retire the old Pages publication and binding. Keep domain ownership verification. Future deployments should roll back to the last known working Netlify deploy if necessary.
