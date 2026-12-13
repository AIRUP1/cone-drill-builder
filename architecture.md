# Cone Drill Builder — Architecture

## Existing foundation

React 19, TypeScript, Tailwind 4, Wouter routes, Express 4, tRPC 11, Drizzle, and managed MySQL/TiDB. `server/_core/index.ts` serves the API and Vite in development, with the established production build through Vite/esbuild. `pnpm dev` is registered as the managed development command on port 3000. Authentication is Manus OAuth; billing is Stripe. These systems are unchanged by the analyzer integration.

The existing cinematic sports command-center visual system uses deep charcoal/green-black surfaces, electric lime `#AAFF00`, restrained cyan/amber accents, Barlow Condensed display typography, dark bordered panels, and accessible mobile controls. Reuse the platform's supplied visuals and components rather than generating new decorative media.

## 40-yard analyzer

`client/src/pages/FortyYardAnalyzer.tsx` adapts the supplied component into a dedicated public tool. `client/src/lib/fortyYardAnalyzer.ts` owns pure timing/speed calculations, chronological validation, file validation, bounded frame stepping, and cancellable playback-fps estimation. This module is covered by persistent Vitest tests; page markup is also checked.

A local `File` becomes an object URL for native HTML video playback; effect cleanup revokes it. No athlete media crosses the network. All marks exist only in React state and reset when switching clips. Optional fps estimation samples media timestamps, ends or times out, cancels callbacks/listeners, and restores playback position, mute, and rate. Browser seeking and callback sampling are explicitly approximate.

Navigation is additive: the Wouter route, simulator Performance feature menu, Performance Timer, and Video Analysis link to the tool. `client/public/manus-routes.json` lists the existing page routes and is synchronized with the route registry. No new dependency, schema migration, backend API, or billing change is required.
