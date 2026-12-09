# Top Five Lists

Static site files for the homepage, list index, and three sample posts. Serve this folder from a web server so the root-relative routes (such as `/the-list/`) work as written.

## Firebase Authentication

The Firebase Web app config is in `app.js`. The site uses Firebase's browser module SDK from `gstatic`, email-link sign-in, and then lets a new user link an email/password credential for future visits. The email link verifies ownership; this is link-based rather than a numeric code entry.

In Firebase Console, enable both **Email/Password** and **Email link (passwordless sign-in)** under Authentication → Sign-in method. Add the site's actual hostname under Authentication → Settings → Authorized domains. Local development also needs `localhost` authorized. The action link returns to the site root, so the deployed HTTPS domain must be authorized before production use.

When a user requests a sign-in link, their email is kept temporarily in local storage so the site can complete the link flow in the same browser. Firebase Authentication stores and manages the account and password; the site does not store passwords. If the email link is opened in another browser, the site asks the user to re-enter the same address. After sign-in, the browser remembers the Firebase session; the timer checks the authenticated user's `emailVerified` status.

## Homepage dashboard and storage

The homepage widgets are in `index.html`; their behavior is in `app.js`. A user must have a verified Firebase email and linked password before widget actions are enabled. The local clock uses the browser time zone. Daylight calculation requests browser location and keeps coordinates in memory for the current tab only.

Panel order, profile date of birth, and tasks are stored in browser `localStorage` under keys scoped to the Firebase user UID. This keeps one browser's records separated between accounts and survives reloads/sign-out, but it does not sync between devices and can be changed by a user who edits local storage. `loadDashboardData` and `saveDashboardData` provide the storage seam for replacing it with Firestore later. Firestore is not configured in this project yet. Emoji search is a local placeholder and sends no query to a service.
