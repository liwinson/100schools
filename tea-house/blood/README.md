# Tea House policy module

The Worker loads `tea.wasm` as a compiled WebAssembly module. All twelve `tea_*` functions come from `policy.blood`. The module imports nothing, receives numeric inputs, and cannot make network calls, read secrets, access a database or discover a clock. The host is responsible for authentication, the current clock, storage, rendering and transport.

## Verify the shipped module

Run `node test.mjs` from this directory. The tests need only Node. They instantiate the WebAssembly artifact directly and check its imports, access matrix, recap permissions, timing transitions, storage and upload limits, office hours and tea settings.

## Rebuild

The tested toolchain uses Blood 0.0.26 and Debian LLVM 19.1.7 on Linux x86-64. With these already installed, make `blood`, `clang` and `wasm-ld` available on PATH. Alternatively, on Debian 13 x86-64 with libLLVM-19, curl, dpkg-deb and sha256sum available, run `sh bootstrap-debian.sh`. It extracts a project-local toolchain under `.build/`. Keep this directory out of deployment and source packages.

```sh
sh build.sh
node test.mjs
```

The first argument to `build.sh` can be a comparison output path. To reproduce the shipped build without replacing it, run `sh build.sh second.wasm`, then `cmp second.wasm tea.wasm`.

The compiler rejects caches inside a source checkout. The build uses an isolated temporary cache and removes it on exit, or respects an existing `BLOOD_CACHE_DIR`. Blood is pre-alpha. Verify a new version by running these tests before changing the compiler pin.

The compiler hash is from the [official release notes](https://blood-lang.org/changelog). The four LLVM package hashes were taken from Debian trixie's signed amd64 main package index, version 13.8. See `checksums.txt` and `LICENSE-Blood`.

## Contract

Inputs and outputs are signed 32-bit integers. Validate values from HTTP before crossing this boundary. A JavaScript number outside that range can wrap during conversion.

| Export | Inputs | Result |
| --- | --- | --- |
| tea_abi | 0 | 1 |
| tea_phase | start seconds left, end seconds left, closed | 0 upcoming, 1 live, 2 late messages, 3 closed |
| tea_slot | index 0–2 | Fort St. John minute of day, or −1 |
| tea_duration | minutes | 1 for 1–1440 |
| tea_access | scope, invited, role, owner | 1 if readable |
| tea_manage | role, owner | 1 for the host or administrator |
| tea_recap | role, owner, publish | 1 for an authorized draft (flag 0) or publication change (flag 1) |
| tea_budget | current meeting kB, current global kB, additional kB | 1 if the new totals fit within 880,000 kB per meeting, 3,000,000 kB overall and 24,000 kB per message |
| tea_can_post | role, allowed, phase | 1 if writable |
| tea_upload | file bytes, new count, new total bytes | 1 for files of 1–8,000,000 bytes, at most 5 files and 24,000,000 bytes per message |
| tea_order | tea index | First steep in seconds |
| tea_temperature | tea index | Suggested water temperature in °C |

Compute seconds left with `Math.ceil((timestampMs - nowMs)/1000)`. A manual close overrides the window. Scheduled sessions allow late posts from the end until 300 seconds later, exclusive. For an ongoing table pass phase 1.

Scope codes are 0 public, 1 members and 2 restricted. Role codes are 0 visitor, 1 member, 2 steward and 3 administrator. Use 0 or 1 for flags. An anonymous visitor cannot post or read a restricted session. Role 2 alone does not confer access to restricted meetings.

Check meeting visibility before calling management or recap functions. Signed-in hosts, stewards and administrators may draft a recap for a meeting they can access. Only an administrator may publish or unpublish.

For the storage check pass each byte count through `Math.ceil(bytes / 1000)` separately. Existing totals exclude the current post. The limits are inclusive and a post with zero attachments is valid. Keep exact byte counts in storage and round only when calling the module. Rounding up both operands may reserve up to 999 bytes near a cap.

Map teas by stable identity, in this order. Longjing, Tieguanyin, ripe Pu’er, jasmine, Shou Mei and warm water. For other teas pass −1 for no recommendation. These are suggestions for a small pot.
