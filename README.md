# DispatchFlow

A logistics dispatch console with two roles. A dispatch manager assigns parcels and sets priorities; a delivery driver orders the route and records each delivery. Changes made by one role show up for the other immediately.

**Live site:** https://dispatchflow-console.web.app

React 19, TypeScript, Material UI 9, Redux Toolkit, Firebase Authentication, dnd-kit, Vite. Shipment data comes from [DummyJSON](https://dummyjson.com/docs).

## Test accounts

| Role | Email | Password | Opens |
| --- | --- | --- | --- |
| Admin (dispatch manager) | `admin@dispatch.demo` | `Dispatch-Admin-26` | `/admin` |
| Normal user (delivery driver) | `driver@dispatch.demo` | `Dispatch-Driver-26` | `/workspace` |

The login page has a one-click button that fills in each account.

**To see both roles live:** sessions are kept per browser tab, so sign in as admin in one tab and as driver in another. Assign a parcel in the first and it appears in the second without a reload.

## Run it locally

Requires Node 22.22 or newer.

```bash
git clone https://github.com/atikrony/dispatchflow-console.git
cd dispatchflow-console
npm install
cp .env.example .env
```

Then choose one of the two options for authentication.

### Option A: your own Firebase project

1. In the [Firebase console](https://console.firebase.google.com), create a project and register a web app.
2. Under **Authentication > Sign-in method**, enable **Email/Password**.
3. Copy the web app's config values into `.env`.
4. Create the two test accounts and copy the driver UID it prints into `.env`:

   ```bash
   npm run demo-users
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

### Option B: the local Firebase emulator, no account needed

Fill `.env` with placeholder values and point it at the emulator:

```ini
VITE_FIREBASE_API_KEY=demo-key
VITE_FIREBASE_AUTH_DOMAIN=demo-dispatchflow.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=demo-dispatchflow
VITE_FIREBASE_APP_ID=demo-app
VITE_AUTH_EMULATOR_URL=http://127.0.0.1:9099
```

```bash
npm run emulator     # terminal 1, keep it running
npm run demo-users   # terminal 2, after each emulator start
npm run dev
```

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | yes | Firebase web app config |
| `VITE_FIREBASE_AUTH_DOMAIN` | yes | Firebase web app config |
| `VITE_FIREBASE_PROJECT_ID` | yes | Firebase web app config |
| `VITE_FIREBASE_APP_ID` | yes | Firebase web app config |
| `VITE_DRIVER_UID` | no | UID that seeded parcels are assigned to. Without it, the route is linked to the driver on their first sign-in. |
| `VITE_AUTH_EMULATOR_URL` | no | Uses the local Auth emulator instead of Firebase |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type check and production build into `dist/` |
| `npm run preview` | Serves the production build |
| `npm run lint` | ESLint |
| `npm run demo-users` | Creates the two test accounts and prints their UIDs |
| `npm run emulator` | Local Firebase Auth emulator |

## How it works

### Structure

```
src/
  app/            store, router, localStorage sync
  config/         environment, test accounts, role mapping
  components/     app bar, page banner, icons, notifications, truncated text
  features/
    auth/         Firebase service, session slice, route guards, login page
    shipments/    DummyJSON client, merge logic, slice, selectors, shared UI
    workspace/    driver page: KPIs, sortable route, stop cards
    admin/        main menu, dispatch board and master table
  theme/          MUI theme per role, light and dark
```

### Interface

Both screens follow the reference wireframes in the brief: Material blue and Roboto for dispatch, teal and Inter for the driver. The menu behind the signed-in email switches between light and dark mode.

### Data

- On first load, `seedShipments` fetches `/users?limit=25` and `/carts?limit=20` in parallel and pairs each cart with one user by `cart.userId`. Five parcels start on the driver's route, covering every outcome; fifteen start in the pool.
- Shipments are stored with `createEntityAdapter`, keyed by tracking ID. The pool, the queue, the route, the KPIs and the filtered table are all memoized selectors over that one collection, so the two roles cannot disagree.
- Every change is saved to `localStorage`. Other tabs pick it up through the `storage` event.
- **Reset demo data** in the admin's main menu fetches a fresh copy.

### Rules the reducers enforce

- `routeOrder` is always a gapless 1 to n per driver, with finished stops after the ones still to visit. Unassigned parcels have `routeOrder` 0.
- A parcel without a driver is always `Unassigned`, and cannot be marked `Delivered` or `Failed`.
- Marking a parcel `Failed` requires a reason, from either role. It is stored in `driverNote` and cleared if the parcel goes back on a route.

### Access control

- Guards are part of the route tree. The page code is loaded lazily inside the guard, so a driver's browser never downloads the admin page.
- Nothing is routed until Firebase has reported the restored session, so a reload never flashes the wrong page.
- Roles come from an email allow-list in `src/config/accounts.ts`. A Firebase account that isn't on it is signed out again. In a real product this would be a custom claim set by a backend.

### Table

A plain MUI `Table` is used because pinned columns are a paid feature of MUI X DataGrid. Column widths are fixed, long text is cut to one line with a tooltip, and Tracking ID and Actions stay pinned while the rest scrolls. An opened cart stays in view during sideways scrolling.

### Accessibility

Both drag-and-drop areas work with a mouse, touch and the keyboard, and announce moves to screen readers. On the dispatch board, each parcel also has an arrow button that does the same as dragging it across. It appears on hover or keyboard focus, and is always there on touch screens.

## Deployment

`firebase.json` is set up for Firebase Hosting with single-page-app rewrites:

```bash
npm run build
npx firebase-tools deploy --only hosting --project <your-project-id>
```
