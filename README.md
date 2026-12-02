# AA Xmas '26

A one-page RSVP for the AA Network Technologies Christmas party. The page is a single cracker: pull it (click, tap, or drag) and the RSVP is inside.

Responses post straight from the browser into the existing Google Form, which lands them in its linked sheet. There is no backend.

## Run locally

```bash
npm install
npm run dev
```

The dev server listens on port **47321**.

To rehearse the animation and the thank-you without writing a row to the sheet, open `http://127.0.0.1:47321/?preview=1`. The payload is printed in the browser console as `[rsvp] preview — not sent`.

## Build

```bash
npm run build
```

This writes a static site to `dist/`. Upload that folder to any static host (Netlify, Cloudflare Pages, GitHub Pages, S3, nginx). No environment variables and no server.

Asset paths are relative, so `dist/` can be served from a subpath as well as from the domain root.

`npm run verify` checks the Google Form payload mapping locally. It does not contact Google.

## RSVP fields

The form is on the page (chips and text fields, not an embed). On submit the browser `POST`s `application/x-www-form-urlencoded` to:

`https://docs.google.com/forms/d/e/1FAIpQLSf9UuSIcCD6MIEfmuM6lUTKxQDR4hWt_caqRIK07WMl5b0mIA/formResponse`

with `mode: "no-cors"`. Option values are the form's exact strings. The dietary "Other" answer sends `entry.1127713589=__other_option__` and `entry.1127713589.other_option_response`.

Entry IDs were read from the viewform page's `FB_PUBLIC_LOAD_DATA_`.

| # | Question | Entry ID | Required | Notes |
| --- | --- | --- | --- | --- |
| 1 | Your name | `entry.31205817` | yes | short text |
| 2 | Are you coming? | `entry.1477040134` | yes | `Yes, count me in!` · `Maybe` · `Sorry, can't make it` |
| 3 | Bringing a plus-one? | `entry.1982709309` | no | `Just me` · `Yes, +1` |
| 4 | Plus-one's name | `entry.123230560` | no | sent only when plus-one is `Yes, +1` and a name was typed |
| 5 | Dietary needs | `entry.1127713589` | no | checkboxes, one field per choice. Other uses `__other_option__` plus `.other_option_response` |
| 6 | Drinks preference | `entry.1556367185` | no | `Beer` · `Wine` · `Bubbly` · `Soft drinks only` |
| 7 | Song request | `entry.1356275192` | no | short text. Sheet title: "Song request for the party playlist" |
| 8 | Anything else? | `entry.969295205` | no | paragraph. Sheet title: "Anything else we should know?" |

Dietary choices: `No dietary needs`, `Vegetarian`, `Vegan`, `No seafood`, `No beef`, `No pork`, `Halal`, `Gluten free`, plus Other. "No dietary needs" clears the other dietary chips.

Because the request is `no-cors`, the page cannot read Google's response. If the browser throws (offline), the form stays up with a retry message. Otherwise it shows the thank-you. A real submit writes to the live sheet — use `?preview=1` to try the page without doing that.
