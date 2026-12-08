# StyleFit AI — Next.js + React frontend

Responsive frontend prototype for the StyleFit AI virtual try-on student project. Built with Next.js App Router, React, and lucide-react.

## Requirements
- Node.js 18.17+ (Node.js 20 LTS recommended)
- npm

## Run locally
1. Extract this ZIP.
2. Open a terminal in the `stylefit-nextjs` folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000

## Authentication

Authentication uses the existing Prisma `User` model and generated client. Add a
random secret of at least 32 bytes to your local `.env` file:

```env
AUTH_SECRET=<random-secret>
```

Generate a value with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.
Registration is available from `/login`; successful login opens `/studio`, which
redirects unauthenticated visitors to `/login`. Use the Log out button in the studio
header to end the cookie session.

For a production build, run `npm run build`, then `npm start`.

## Included
- Responsive React/Next.js UI for desktop, tablet, and mobile layouts
- Upload a person photo and capture one with the device camera
- Optional custom garment image upload with preview and remove controls
- Optional natural-language garment prompt (up to 600 characters)
- Supports garment image only, prompt only, image + prompt, or a selected catalogue item
- Input validation: requires a person photo and at least one garment source (image, non-empty prompt, or explicitly selected catalogue item)
- Camera capture (browser permission required; use localhost or HTTPS)
- Demo garment catalogue, search/category filters, favourites
- Clothing size selectors (XS–XXL), UK shoe sizes 3–10, fit preference
- Manual body measurement fields (cm)
- AI stylist conversation UI (scripted demo)
- Demo result screen clearly labelled as illustrative

## Important: AI backend is not connected yet
The current "Generate virtual try-on" action produces an illustrative UI preview, **not** a real AI garment transfer. To enable real virtual try-on, create a Python FastAPI backend that accepts the person image, optional garment image, optional garment prompt, optional catalogue garment ID, and optional measurements, runs a suitable pretrained VTON model on a GPU, and returns a generated image URL. Replace the demo `generate()` function in `app/page.jsx` with a request to that API. The stylist is also scripted until an LLM/recommendation API is connected. Profile values currently live only in page state and are not saved to a database.

## Main files
- `app/page.jsx` — interactive frontend page
- `app/layout.jsx` — root layout and metadata
- `app/globals.css` — responsive styling
