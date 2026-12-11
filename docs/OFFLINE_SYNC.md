# Offline

Two different promises are often confused. This platform makes only the first.

| Promise | Status |
|---|---|
| Content is available offline | **implemented** — `buildLessonPack()` returns a manifest with a checksum; the pages run with no network |
| AI works offline | **not implemented, and stated as such** — `ask(..., { offline: true })` returns `OFFLINE_CONTENT_ONLY`, `aiAvailable: false`, no generated answer |

There is no model on the device. A demo that answered a question with the network switched off would
be either a cached answer pretending to be generated or a small model we have not shipped. The page
says which one it is doing.

## The queue

Each offline edit gets a `clientId`. `queuePush()` refuses a retry with a `clientId` already in the
queue (`{ duplicate: true }`). `sync()` returns one of:

| State | Meaning |
|---|---|
| `SYNCED` | written server-side; the server id is returned |
| `QUEUED` | still offline; nothing was lost and nothing was claimed |
| `CONFLICT` | the base version is older than the server's; the local copy is kept and shown |
| `FAILED` | refused with a reason (quota, validation); surfaced, never swallowed |

## What is not tested

No service worker is registered, no real device was used, no browser storage quota was reached, and
no multi-device race was reproduced. The queue is tested as a pure function. Treat the browser-side
behaviour as unproven until a device test exists.
