# The Tea House

[Visit the Tea House](https://tea.hundredschools.org/) · [Plain HTML](https://tea.hundredschools.org/?plain=1) · [Participation guide](participation.md) · [The Red Chamber](https://github.com/liwinson/100schools/blob/dream/campus-companions/dream/studio/README.md) · [3D Tea House developer guide](https://github.com/liwinson/100schools/blob/dream/campus-companions/dream/studio/WORKFLOW.md)

The Tea House is an English-language meeting place at the Hundred Schools. Visitors can sit on the Patio, read published recaps and order tea. Members can host meetings, share files and present images at the table.

```sh
curl https://tea.hundredschools.org/menu
curl -d tea=longjing https://tea.hundredschools.org/order
```

This directory records the source for the December 29, 2026 release with paired invitations. It includes synthetic test conversations and a tiny generated HEIC image. All live chat, member keys, meeting files and invitations stay outside the repository. Changes here do not deploy the site.

## Personal invitations

On a personal device, open your private link in a browser with JavaScript enabled and enter the password supplied with it. The part after the hash stays out of the initial HTTP request. A successful sign-in pairs this browser for 90 days using a Secure, HttpOnly cookie. Signing out ends the session but keeps the pairing. Clear Tea House site data to forget it. Use the full individual code for curl and the plain edition. Never publish an invitation, link or screenshot of the codes.

The first Patron sign-in after group setup shows each invitation privately. Save the list before leaving that screen. Share only the individual invitation with its intended recipient. Under **Host → Passcodes & members**, the Patron can replace a lost member passcode. The group setup requires existing Patron authorization and can only run on an empty roster. It stores password digests and a temporary encrypted list that is removed on first retrieval.

## Reproduce the release

From this directory, use Node 24.24.0, npm, Bash and Linux. The compiled [Blood module](blood/README.md) is included. The two browser media bundles are generated locally from locked dependencies.

```sh
npm ci --ignore-scripts
npm ci --ignore-scripts --prefix media
npm run media
npm run verify
npm run dev
```

The verification command runs the rule, export and local API tests, then compares the three deployment files with the SHA-256 checksums in [release-manifest.json](release-manifest.json). Other Node or compression-library versions can produce different compressed bytes.

Local development runs at http://127.0.0.1:8794. Sign in with the local test passcode from `private/test-user`. Keep real credentials out of local tests. The API tests start their own loopback server. To run the optional browser tests, install Python Playwright and its Chromium browser (or set `CHROMIUM` to your browser executable) and run `bash test/ui.sh`, `bash test/claim.sh` and `bash test/seat.sh`.

Read the [Blood build notes](blood/README.md) and [media build notes](media/README.md) to rebuild the components and review third-party notices. Keep the license headers in the HEIC decoder and ZIP helper. HEIC conversion takes place on the reader’s device.

## Architecture

- A Worker serves the interface and static modules, forwarding chat requests to one SQLite-backed TeaHouse Durable Object. It orders messages within a meeting, checks access, stores membership and provides WebSocket change notifications. Clients retrieve fresh content under current permissions. Visible pages periodically check for changes when the WebSocket is unavailable.
- TeaFiles is a separate SQLite-backed Durable Object per meeting. Each attachment is a single BLOB. Keys are random. Reading files goes through the same meeting permission check. Downloads support byte ranges. No public file store or R2 binding.
- Blood 0.0.26 supplies the pure meeting, authorization, upload, capacity and tea rules via WebAssembly. JavaScript connects the browser, HTTP, WebSockets, cookies, SQLite, archives and media. The application uses the same underlying data for the illustrated site, plain HTML and curl. Messages and handles support Unicode. Office hours run daily from 15:30 to 16:00 in Fort St. John (UTC−07:00).
- Everyone can read the Patio, other public tables and published recaps. Speaking and uploading require membership. Restricted meetings are visible to the host, invited members and the Patron. The Long Table stops accepting new posts during a restricted meeting. Meeting times use UTC−07:00. There is no imported Slack history.
- This is a small-community service. The free quotas are shared at account level. It caps attachments at 8,000,000 bytes each, five per message, 24,000,000 bytes per post, approximately 880 MB per table and 3 GB overall, with 120 live sockets and 10,000 messages per table. Rounding may reserve an extra kilobyte. Keep permanent tables for casual use. Start a separate meeting for each gathering. Export early, especially large collections. A download does not delete originals or reclaim space. Very large exports can hit browser memory or Workers limits. The gallery and transcripts are available separately. Nothing purchases more capacity automatically.
- No automatic transcription or summary generation. Recaps are written and approved by people or invited agents. Edited text retains history for the export. Keep keys in a password manager. This is access-controlled group chat, without end-to-end encryption.

## Working on the code

Edit the source under `blood/`, `src/`, `ui/` and `media/`. Run `npm test` after changes. The release verification will flag any intentional differences from the recorded release. Only update the manifest for a tested new release. Keep the Worker, the compiled rules and the HEIC decoder together as one version. Restoring a code revision does not restore or modify meeting records.
