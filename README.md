# AA Xmas '26

A one-page RSVP for the AA Network Technologies Christmas party. Tap the cracker and a snowman throws the opening snowball. The RSVP is inside.

Responses post straight from the browser into the existing Google Form, which lands them in its linked sheet. There is no backend.

## Run locally

```bash
npm install
npm run dev
```

The dev server listens on port **47321**, under `/aa-xmas-rsvp/` so it matches GitHub Pages.

To rehearse the animation and the thank-you without writing a row to the sheet, open `http://127.0.0.1:47321/aa-xmas-rsvp/?preview=1`. The payload is printed in the browser console as `[rsvp] preview — not sent`. Preview still remembers the answer in this browser, the same way a real RSVP does. Add `&reset=1` to forget it.

## Build

```bash
npm run build
```

This writes a static site to `dist/`. Asset URLs are rooted at `/aa-xmas-rsvp/`, including the logo, favicon, and Jingle Bells audio.

Pushing `main` runs `.github/workflows/deploy.yml`, which publishes `dist/` to GitHub Pages: https://shabda9.github.io/aa-xmas-rsvp/

`npm run verify` checks the Google Form payload mapping locally. It does not contact Google.

## Music

The background carol is “Jingle Bells” by Kevin MacLeod (incompetech.com), an instrumental arrangement. It is licensed under [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/). The file bundled here, `public/jingle-bells.mp3`, is that recording converted to a smaller mono MP3. Source: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jingle_Bells_(90bpm)_(Kevin_MacLeod)_(ISRC_USUAN1100187).oga).

Music starts on the first tap, at low volume, and loops. The corner button mutes it, and that choice is remembered in this browser.

## RSVP fields

The form is on the page (chips and text fields, not an embed). On submit the browser `POST`s `application/x-www-form-urlencoded` to:

`https://docs.google.com/forms/d/e/1FAIpQLSf9UuSIcCD6MIEfmuM6lUTKxQDR4hWt_caqRIK07WMl5b0mIA/formResponse`

with `mode: "no-cors"`. The buttons say "Definitely yes!", "Can't make it", and "My partner ❤️", and the posted values stay the Google Form's exact strings. Dietary needs (`entry.1127713589`), drinks (`entry.1556367185`), and the song request (`entry.1356275192`) are not asked and are not sent.

Entry IDs were read from the viewform page's `FB_PUBLIC_LOAD_DATA_`.

| # | Question | Entry ID | Required | Notes |
| --- | --- | --- | --- | --- |
| 1 | Your name | `entry.31205817` | yes | short text |
|   | Contact number | `entry.808368700` | no | optional, after your name. Placeholder `04xx xxx xxx` |
| 2 | Are you coming? | `entry.1477040134` | yes | Definitely yes! → `Yes, count me in!` · Can't make it → `Sorry, can't make it` |
| 3 | Bringing a plus-one? | `entry.1982709309` | no | Just me → `Just me` · My partner ❤️ → `Yes, +1` |
| 4 | Plus-one's name | `entry.123230560` | no | sent only when plus-one is `Yes, +1` and a name was typed |
| 5 | A note for Ronit | `entry.969295205` | no | optional, 300 characters. Sheet title: "Anything else we should know?" |

A successful RSVP stores the guest's first name and answer in `localStorage`. The next visit skips the cracker and the form. "Change my answer" clears that and shows the form again. A real submit is what gets stored for guests; preview mode stores the same way, locally only.

Because the request is `no-cors`, the page cannot read Google's response. If the browser throws (offline), the form stays up with a retry message. Otherwise it shows the thank-you. A real submit writes to the live sheet — use `?preview=1` to try the page without doing that.
