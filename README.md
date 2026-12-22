# invitation-1

Elaine and Joel’s wedding invitation for 28 December 2026. The site opens in English and has a Tamil language switch. Guests can open the envelope, follow the guided tour, browse the album, get directions and save the ceremony to their calendar.

## Run locally

Use Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Open [the invitation](http://localhost:3000/). The original path [Elaine and Joel](http://localhost:3000/elaine-and-joel) opens the same champagne edition.

## Production

```sh
npm run typecheck
npm run build
npm start
```

Use a Next.js host with a Node.js runtime. The pages render on the server and read RSVP availability per request.

## Optional RSVP integration

The invitation runs without a database. The RSVP form appears only for a published, active wedding with replies enabled on the existing PocketBase service. The database and guest records are separate from this repository.

For local replies, copy `.env.example` to `.env.local` and set the following values. On a host, set these as server environment variables.

- `APP_URL` is the exact origin guests visit, including the scheme and port where applicable.
- `POCKETBASE_URL` is the base URL of the existing invitation backend.
- `ELAINE_JOEL_WEDDING_ID` is the record ID for the `elaine-and-joel` wedding.

The form posts to `/w/elaine-and-joel/rsvp`. Keep environment files and guest data out of Git.

## Content

The bilingual text and two photographs live in `src/invitation/content`. The cover, album and responsive sunset artwork live in `src/invitation/champagne`. The pop-up chapel is an SVG in `src/invitation/PaperChapel.tsx`. The tour and manual scrolling use the same folding animation. Reduced-motion mode provides still frames.
