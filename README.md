# Mahayagam 2.0 landing page

React 18, Vite, TypeScript (strict) and Tailwind CSS v4. Three.js and GSAP draw the scroll scenes.

## Run

```bash
npm install
npm run dev        # development server
npm run build      # type-check, then build into dist/
npm run preview    # serve the build
npm run lint
npm run format
```

## Structure

```
public/            fonts, images and video, served as they are
public/awards/     script, styles, 3D stage and pictures of the awards page
awards/index.html  the OMG Spiritual Superstar Awards page, at /awards/
src/
  main.tsx         entry; sets the motion class before the first render
  App.tsx          the page, section by section
  data/            all page content: event, speakers, ways, programme, passes, partners, faq
  sections/        one folder per page section
  components/
    layout/        header, footer, backdrop, scroll controls
    ui/            button, field, ticket dialog, headings
    icons/
  hooks/           countdown, engine start-up
  engine/          the scroll-driven scenes (canvas, WebGL, page gliding); no React in here
  lib/             small helpers
  styles/
    theme.css      design tokens
    variants.css   breakpoints and motion variants
    base.css       element defaults
    scenes/        artwork and animation for each scene
```

React renders the markup, countdown, forms and dialogs. `useEngine` starts the engine once the page is
in place and stops it on unmount.

## Change content

- Date, venue, contact, menu: `src/data/event.ts`
- Speakers: `src/data/speakers.ts`, with photos in `public/img/speakers/`
- Prices and passes: `src/data/passes.json`, and the same change in `../backend/src/catalogue/passes.json`
- Programme, partners, questions: the matching file in `src/data/`

## Awards page

`/awards/` is a plain HTML page with its own 3D stage. Its form saves nominations through the booking
service (`POST /public/nominations`); the office sees them in the admin portal. The categories in
`awards/index.html` must match `AWARD_CATEGORIES` in `../backend/src/catalogue/index.ts`.

## Motion

`html.scrub` is the full page. `html.rm` is for visitors who ask for reduced motion: no pinned
scenes, and the speakers appear as a plain list.

## Bookings and payment

The forms talk to the service in `../backend`. Start it first; `npm run dev` and `npm run preview`
send `/api` to `http://localhost:8080/public` (`API_TARGET` changes that). For a hosted site, build
with `VITE_API_BASE=https://<service>/public`, or let the host pass `/api` on.

- `src/lib/api.ts`: every call to the service
- `src/lib/razorpay.ts`: Razorpay Checkout, loaded only when someone pays
- `src/hooks/useBooking.ts`: the steps from the form to the confirmed pass
- `/?pass=<reference>` opens a booked pass. The QR code and the WhatsApp button lead there.
