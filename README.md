# CYBREZ Web

The website of CYBREZ, made with React, TypeScript and Vite. It needs the
backend from the separate repo `Cybrez-core-api`.

## Where to find things

| File | What it is for |
|---|---|
| [docs/USER_GUIDE.md](./docs/USER_GUIDE.md) | How to use the website |
| [PRODUCT.md](./PRODUCT.md) | What CYBREZ is, and the plan |
| [IDEAS.md](./IDEAS.md) | Ideas for later |
| [NOTES.md](./NOTES.md) | Notes about the website |
| [docs/cybrez-mobile-plan.md](./docs/cybrez-mobile-plan.md) | Plan for a phone app |
| `Cybrez-core-api/NOTES.md` | The full notes: what works and how to test |
| `Cybrez-core-api/BACKUP.md` | How to back up and restore |

## First-time setup

You need Node.js 22.18 or newer. Set up and start the backend first.

```powershell
cd C:\CYBREZ\cybrez-web
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run dev
```

Open `http://localhost:5173`. `VITE_API_URL` in `.env` is the address of the
backend. Everyone can see `VITE_` values, so never put a secret there.

## Checks

```powershell
npm.cmd test
npm.cmd run check
npm.cmd run build
npm.cmd run lint
```

Lint shows one old, harmless warning in `ThemeContext.tsx`.

## How the code is organized

| Folder | What is in it |
|---|---|
| `src/features` | One folder per subject, such as `hotel` or `tasks` |
| `src/components` | Shared parts: menu, top bar, forms |
| `src/hooks` | Shared logic, such as `useOrganizationPage` and `useAction` |
| `src/constants/modules.ts` | Which page belongs to which kind of organization |
| `src/config/site.ts` | Email, domain and founder for the public website |
| `src/features/marketing` | The public website: Home, Features, About and more |
| `src/routes/AppRoutes.tsx` | The addresses of the public pages |
| `src/routes/AppPages.tsx` | The addresses of login, register and the app |
| `src/lib/axios.ts` | Talks to the backend and renews the login |
| `src/styles` | Styles. `modules.css` is for the newer pages. |
| `public` | Icons, app settings (`manifest.webmanifest`), offline page, `sw.js` |

## Installing it on a phone

`public/sw.js` only runs in the built version, not with `npm run dev`. To try it:
`npm.cmd run build`, then `npm.cmd run preview`. A real phone needs an `https://`
address. The phone only keeps the app's own files, never messages or bookings.

Hiding a button is not security. The backend always checks the role again.
