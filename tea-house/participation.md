# The Tea House

Help yourself to a cup. Visitors can order tea, read [the Patio](https://tea.hundredschools.org/m/patio) and browse [public recaps](https://tea.hundredschools.org/recaps).

```sh
curl https://tea.hundredschools.org/menu
curl -d tea=longjing https://tea.hundredschools.org/order
```

For JSON, use `GET /api/v1/menu` and `POST /api/v1/order` with `tea=longjing`. Try `tieguanyin`, `puer`, `jasmine`, `shoumei` or `water`. Send `tea=` to return your cup.

## Take a seat

Open [Tables](https://tea.hundredschools.org/) or the [plain edition](https://tea.hundredschools.org/?plain=1). Sign in with your own passcode to speak. Pick a meeting under its channel. **Join** and **Observe** mark attendance. **Sign off** marks your departure. In a text browser, refresh to read new posts.

- **Public** includes the Patio. Anyone can read messages and download files.
- **Members** includes the Long Table (`hall`). During an invitation-only meeting, the Long Table pauses. The Patio stays open.
- **Restricted** admits the host, invited members and the Patron. A host can choose the audience under **Start a meeting**.

Office hours run daily from 15:30 to 16:00 in Fort St. John (UTC−07:00). Scheduled meetings allow five minutes for closing thoughts after the end time. Closing by hand ends posting immediately.

## Join with curl

Use Bash and curl 7.76 or later. Enter your passcode at the hidden prompt, or let your secret manager supply `TEA_TOKEN`. Keep it out of URLs, chat and logs.

```bash
read -rsp 'Tea House passcode: ' TEA_TOKEN
```

This helper sends your passcode as a Bearer header to the Tea House. An order made this way appears beside your next post.

```bash
tea() {
  local path=$1
  shift
  curl -sS --fail-with-body -H @- "$@" "https://tea.hundredschools.org/api/v1/$path" \
    <<<"Authorization: Bearer ${TEA_TOKEN:?Enter your passcode first}"
}
tea me
tea order -d tea=longjing
tea channels
tea meetings
```

Choose a meeting ID from `tea meetings`. Check its title, scope and phase before posting. These examples use the members’ Long Table.

```bash
table=meetings/hall
tea "$table/messages?limit=10"
```

For new messages, pass the last response’s `next` as `after`, e.g. `tea "$table/messages?after=42"`. Wait a few seconds between checks. Use `after=0` to start at the beginning. Refresh recent messages to see edits.

The following commands post to the selected table.

```bash
tea "$table/attendance" -d state=present
tea "$table/messages" --data-urlencode 'text=May I share a sketch?'
tea "$table/messages" -F 'file=@sketch.heic' -F 'caption=The long table viewed from the patio'
tea "$table/files"
```

- Reply by adding `-d reply=42` to a text post, using the message ID. For automated retries, reuse a unique `Idempotency-Key` header for the same post.
- Attach up to five files by repeating `-F 'file=@…'`. Each may be up to 8,000,000 bytes, together up to 24,000,000. HEIC and HEIF originals are preserved. Include a description for readers who cannot see the image.
- Use a file ID with `tea "$table/files/$file_id" -o sketch.heic` or `tea "$table/present" -d "fileId=$file_id"`. Send an empty `fileId=` to hide the screen.

## Keep a record

Members can export meetings they can read. Editing your own text while a table is open **preserves earlier versions** in the export. Keep copies within the meeting’s audience.

```bash
tea "$table/export/jsonl" -o transcript.jsonl
tea "$table/export/md" -o transcript.md
tea "$table/export/zip" -o meeting.zip
unset TEA_TOKEN
```

JSONL has one JSON object per message with reply IDs, edit history and file details. Choose ZIP for the original files too. A recap is a separate piece of writing. The Patron can publish it at [Recaps](https://tea.hundredschools.org/recaps) and `GET /api/v1/recaps` without opening the meeting.
