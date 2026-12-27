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

The rule file is an emulator candidate, not an export of live permissions.
Do not publish it over the live rules. Compare the current backend configuration
and any additional collections first. Verified moderator email and a custom
moderator claim issued by a trusted administrator are prerequisites for this
candidate. Test real owner access separately. Moderation closes after 15 minutes of inactivity and requires a fresh
login after reload. Clearing local state does not revoke previous server sessions.

The client uses a browser-side aggregate query. The compatibility model allows
listing score documents, including their pseudonymous keys. For private votes,
move aggregation to a trusted service and expose only summary documents, then
remove list access and update the client and tests together. Never store customer
data in public scores. The existing public wish format also carries a writer key.
Use separate opaque public identifiers before introducing customer accounts.
Ten wish slots per anonymous identity are not a rate limit. Verify server-side
abuse controls and keep real prizes, payment and customer data out of this demo.

Do not switch DNS or enable continuous deployment until the final main snapshot,
provider settings and the complete preview have been reviewed together.
