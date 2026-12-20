# Crate Juice • Cloudflare Pages

A separate public front door. The existing GitHub Pages repositories, production branches, DNS, calendars and app storage are left in place. Only this folder is used for the Cloudflare build. Never merge this branch to publish the hub.

## Connect once

In [Cloudflare Pages](https://dash.cloudflare.com/?to=/:account/pages/new), import the existing GitHub repository. Limit the GitHub App grant to this repository when possible. Use the Pages integration so future production-branch pushes build automatically.

| Setting | Value |
|---|---|
| Repository | `jujubeans85/cratejuice` |
| Project name | `cratejuice` |
| Production branch | `cloudflare-pages` |
| Framework | None |
| Root directory | `cloudflare` |
| Build command | `node build.mjs` |
| Build output | `public` |
| Production deployments | Automatic |
| Preview branches | None |

No environment secrets, package installation, domain changes, deploy hooks or GitHub Actions are required. Use Node 22 or newer. Check the exact assigned address and stop if Cloudflare allocates a suffix or a different project already uses the name. Do not change an existing project's settings. Keep the production branch pinned to the value above. Leave all original sites in place.

## Routes

| URL path | Content |
|---|---|
| `/` | Crate Juice, with five public links |
| `/os/` | Current published JUICE OS. The service worker and its release files keep their original bytes. |
| `/watch/` | Little Buddy V10. A new release in a different folder needs a deliberate change to the film mapping and media allowlist. |
| `/listen/` | Juice J FM listener with four demo recordings. Hosted station links depend on the separate station API allowing this origin. |
| `/gifts/` | Record sleeve composer. The generated URL contains the greeting in its fragment. Anyone with a copy can read it. |
| `/print/` | The same composer set to print an A6 card with trim marks on A4. |
| Three direct links | Existing public projects, unlisted on the home page. The file shelf opens at its original host to keep its uploads and authentication there. |

The personal routes are public. The noindex header is a request to search engines. All applications served under the same host share an origin. Keep sensitive material elsewhere and never treat a route prefix as access control. A fresh browser origin cannot read the existing installation's local saves. Back up each app before deciding on migration. Keep the current iPad icon.

## Updating

1. Change the hub in this folder on `cloudflare-pages`. The Git integration builds only this folder. The tests execute before files are copied into `public`.
2. Existing GitHub Pages apps continue to publish in their own repositories. The Worker reads their published files on request once the GitHub Pages cache updates. No copied releases or cross-repository hooks are needed. Newly named releases or dependencies outside the allowlist require an explicit route update. A previously installed offline app may require closing all of its tabs and reopening online.
3. Update only the explicit mappings in `worker.mjs` if a source moves. The file shelf destination is checked against the original GitHub link and must be reviewed if that link changes. The proxy accepts only GET and HEAD, uses fixed published paths, and never forwards client cookies, query strings or credentials. The original query is available in the browser for NFC and station links.

## Check and roll back

From this directory run `node build.mjs` and then `node verify.mjs https://cratejuice.pages.dev/` **after** confirming that the dashboard assigns that host to this project. The second command tests the live routes, actual media range requests and all published offline digests. Then check iPad app installation, offline restart, film seek, radio playback, calendar links, shared station CORS and print preview. Test the file shelf without uploading anything.

Roll back the new Pages project to a known successful deployment or revert a hub commit. This does not change upstream sites. Suspending the hub alone does not remove public upstream files.
