# Integration checks for Kurt’s World

This candidate combines the main content snapshot with the separate release build.
Continue editing main. Reconcile later changes to world/db.js and world/wishes.html
before integration. Do not copy dist or overwrite a newer production checkout.

## Local validation

- From a clean checkout run python3 _deploy/build.py and inspect dist/_headers.
  The custom headers require Netlify to publish the complete dist directory.
  The Content Security Policy uses the exact inline scripts of the build.
  Rebuild after HTML changes. Keep HTML rewriting disabled upstream.
- Run python3 _security/check_web.py with Python Playwright and its Chromium
  browser installed or provide the CHROMIUM executable path. The browser test
  mocks all external endpoints and only uses synthetic accounts. Test real
  video, podcast, analytics, partner invitations, and device browsers on a
  protected preview before publishing. The sandbox test is not a hardware test.
- For permission tests copy firebase.json, firestore.rules and permissions.test.mjs
  into a separate temporary directory. Install Java 25, Node 24 and local npm
  packages firebase-tools@16.0.1, firebase@13.5.1 and @firebase/rules-unit-testing@6.0.0.
  Run npx firebase emulators:exec --project demo-rbk --only firestore 'node permissions.test.mjs'
  from that directory. The test only addresses the loopback emulator.

## Integration boundaries

The emulator models the 2026-12-28 rules with a synthetic owner ID.
Never deploy this file directly. The real owner ID stays in the Firebase console.
Keep the existing owner check when updating rules and test owner access separately.
Moderation closes after 15 minutes of inactivity and requires a fresh
login after reload. Clearing local state does not revoke previous server sessions.

The client uses a browser-side aggregate query. The compatibility model allows
listing score documents, including their pseudonymous keys. For private votes,
move aggregation to a trusted service and expose only summary documents, then
remove list access and update the client and tests together. Never store customer
data in public scores. Run `node _security/wish_privacy.test.mjs` to test wish handling locally.
The first authorized board edit rewrites legacy public keys as scoped pseudonyms.
No background edit runs. Previously cached or copied data cannot be recalled.
Pseudonyms reduce direct exposure, but an observer with a known UID can still
correlate records. Never use them for authorization. Use a private mapping on
a trusted backend and independently random public IDs before customer accounts.
Ten wish slots per anonymous identity are not a rate limit. Verify server-side
abuse controls and keep real prizes, payment and customer data out of this demo.

The domain now points to Netlify. Keep main for development, reconcile changes
into release and publish dist as a single reviewed batch. Main does not
automatically update the Netlify site. Preserve release changes to world/db.js,
world/moderation.js and the build and test directories. Verify with
`python3 _security/verify_publish.py --live` after publication.
The publication archive contains web code and assets only. It is not a Firestore backup.
REST calls currently do not send App Check tokens. Enabling enforcement now
would break legitimate traffic. Integrate and monitor coverage before enforcing.

## Town service
Run npm ci and node _security/town.test.mjs before publishing.
Include netlify/functions, package.json, package-lock.json and world/data.js
in the build root outside the publish directory. A dist-only upload will break
the poll and wheel. Check /api/town returns a poll and four counts after publishing.
The first poll carries forward one legacy boots vote observed on 28 December.
Changing poll options requires a new poll ID. Existing votes stored on the
visitor's device stay visible. A new browser or cleared storage means a new identity.
The configured per-IP limit is a deterrent, not proof of identity.
This server never redeems a physical prize. Do not rely on a screenshot,
a browser ID or local storage for anything of value. The preview cannot
be converted to a real offer by switching the preview flag.
Customer data, Firestore and Netlify Blobs require separate private backups.
