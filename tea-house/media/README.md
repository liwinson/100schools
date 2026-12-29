# Tea House media

Run all commands from this directory after installing the parent project's dependencies.

```sh
npm ci --ignore-scripts
node build-preview.mjs
node build-zip.mjs
TEST_ARCHIVE=true node --test test/export.mjs
python -B test/archive.py
python -B test/preview.py
```

The browser tests expect Python Playwright and its Chromium browser, or an executable specified in `CHROMIUM`. They route all requests to synthetic fixtures on `tea.invalid`. The first test compares both browser save paths with a server-side archive and opens the extracted HTML with scripting disabled. It simulates the native file picker using a writable stream. The second test decodes the small generated HEIC fixture and rejects malformed input.

## Files served by the application

- Serve `preview.mjs` as an ES module at `/preview.js`. Calling `await preview(file)` returns a local JPEG Blob. Revoke any object URL when the view closes.
- Serve `heic-worker.js` as classic JavaScript at `/heic-worker.js`. The built-in image decoder gets the first chance. If it fails, the module starts a local worker with a bundled copy of libheif. The worker source includes upstream licenses, versioned source links and build information. Same-origin scripts and workers and blob images suffice. No external requests or dynamic code evaluation are required.
- Serve `zip-client.js` as a deferred script at `/zip-client.js` on illustrated pages. It handles unmodified clicks on meeting ZIP links, fetching the authorized archive data and original files from the same origin. Browsers with a save picker can stream to disk. Other browsers create a download Blob, so very large archives can require substantial local memory. Direct download links and curl continue to use the server route.
- Keep the source files, tests and development dependencies outside the public file map.

The 8,000,000-byte photo limit matches the server. Previews use the primary image at up to 1,600 pixels along the long edge. The fallback rejects images over 50 megapixels or 16,384 pixels on either axis and times out after 30 seconds. Some high-resolution, unusual or damaged photos may only be available as original downloads. Preview generation never modifies the uploaded file.

## Export contract

The meeting handler checks access and filters recap visibility before calling `await exportMeeting(data, format, readFile)`. This returns a private, non-cacheable download Response. For a ZIP, `readFile(id)` must return the original bytes as an ArrayBuffer or Uint8Array. A missing file or byte count mismatch interrupts the stream. Check archive integrity before deleting any source.

- `jsonl` writes one UTF-8 JSON object per message. Each record includes the meeting and message IDs, author, timestamp, text, tea, reply reference, edit history and attachment references. Timestamps use UTC milliseconds with an additional ISO string for each message. A meeting with no messages produces an empty JSONL file.
- `md` is a readable transcript with figure captions and file IDs.
- `zip` includes `meeting.json` with meeting details, attendance and an attachment manifest, `transcript.jsonl`, `transcript.md` with relative links, `recap.md`, a script-free `index.html` and the original file bytes in `files/`. Paths are sanitized and certain extensions receive a .download suffix. Original names are retained in the manifest. An offline browser may lack HEIC support, but the original remains downloadable. Extract the complete archive before opening the index.

The browser and server use the same store-only ZIP writer. Attachment reads happen one at a time, while text and metadata are prepared in memory. The writer uses ZIP32 and guards against archives over 65,529 attachments or 3.9 GB of attachments. Application limits may be lower. Access credentials and attachment URLs are omitted from the export fields. The archive still contains user-written text, original media, edits and any draft recap visible to the requesting member. Treat it with the same care as the meeting itself.
