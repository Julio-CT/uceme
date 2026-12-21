# Frontend Vite Migration Proposal

## Status

This is a proposal only. The frontend currently uses its webpack-based build; no Vite migration has been applied.

## Assessment

Replacing the current frontend build with Vite is feasible and could reduce custom webpack maintenance. The change is more than swapping a dependency, because the frontend is integrated with ASP.NET Core for development and publishing.

The current setup is not using the Razzle CLI for its normal start and build commands. The `start` and `build` scripts in `src/Uceme.UI/ClientApp/package.json` call custom scripts under `src/Uceme.UI/ClientApp/scripts/`, which use the local webpack configuration. Razzle dependencies are still referenced by the Jest configuration, so they should not be removed until that configuration has been replaced or decoupled.

Vite supports the existing React, TypeScript, Sass, and Tailwind/PostCSS stack. The main migration work is preserving URL and API behavior, integrating the development server with ASP.NET Core, and updating the .NET publish commands to use pnpm.

## Existing integration points

- ASP.NET Core serves production SPA files from `ClientApp/build` and starts the development frontend with `UseReactDevelopmentServer` in `src/Uceme.UI/Startup.cs`.
- `src/Uceme.UI/Uceme.UI.csproj` currently runs npm install/build commands during development setup and publishing. Publishing expects the frontend output in `ClientApp/build`.
- `src/Uceme.UI/ClientApp/src/setupProxy.js` proxies `/api` using `API_PROXY_TARGET`. The default target is the real API; the mock launch profile points it at port 4155.
- `public/index.html` uses `%PUBLIC_URL%` and defines the document base URL. `src/index.tsx` reads that base URL for React Router.
- Several components use `process.env.PUBLIC_URL` to construct public upload URLs, and the app reads `process.env.NODE_ENV`.
- Jest transforms currently reference Razzle-provided transforms. Vite does not require replacing Jest, so test-runner migration can be deferred.

## Proposed migration

1. **Check the runtime and establish a baseline.** Confirm the Node.js version used by local development and CI is supported by the selected Vite release. Record the current frontend build/test results and verify the mock and real API launch profiles.
2. **Add Vite while preserving the existing contract.** Configure React, the existing PostCSS/Tailwind setup, the current frontend root, and a stable development port. Set the production output directory to `build` so ASP.NET Core can continue serving the expected files.
3. **Move HTML and environment handling.** Add Vite's module entry point to `public/index.html`. Replace `%PUBLIC_URL%` references with Vite's base URL handling, and replace source references to `process.env.PUBLIC_URL` and `process.env.NODE_ENV` with the corresponding Vite environment values. Preserve the `<base>` element and React Router basename.
4. **Preserve API proxy behavior.** Configure Vite to proxy `/api` to `API_PROXY_TARGET`, defaulting to the current real API target and allowing the mock profile to override it.
5. **Adapt ASP.NET Core development hosting.** Vite runs as its own development server. Replace the current automatic React development-server integration with a proxy to Vite, and provide a reliable way to start both the .NET UI and Vite processes (for example, VS Code compound launch/tasks). Update the ClientApp launch profiles and local-running documentation accordingly.
6. **Update .NET build and publish commands.** Replace npm install/build commands in `Uceme.UI.csproj` with pnpm commands. Ensure pnpm is available in CI and publishing environments, and use the frozen lockfile for reproducible installs.
7. **Keep Jest initially; remove obsolete tooling only after validation.** Adjust Jest transforms so they no longer depend on Razzle if Razzle is to be removed. Consider Vitest as a separate follow-up rather than combining two migrations.
8. **Remove webpack/Razzle dependencies and configuration** once no scripts, tests, or deployment steps depend on them.

## Behavior to preserve

- Both mock and real `/api` targets, including the existing launch-profile workflows.
- Deep links such as `/especialidades/paratiroidea` and blog detail routes, including browser refreshes on those routes.
- The document base URL and React Router basename in development and production.
- Public assets and dynamically loaded files under `public/uploads`.
- ASP.NET Core production output under `ClientApp/build`, including its static assets and entry HTML.
- Authentication and identity callback routes.

## Verification checklist

- `pnpm install --frozen-lockfile` succeeds from a clean dependency state.
- The Vite development server starts headlessly and serves the home page and deep links.
- Mock and real API launch modes send `/api` requests to their configured targets.
- `pnpm test -- --watchAll=false` passes with the existing Jest suite.
- `pnpm run build` writes a complete production site to `ClientApp/build`.
- `dotnet build src/Uceme.UI/Uceme.UI.csproj` succeeds.
- A .NET publish contains the Vite output and serves assets, deep links, and authentication routes correctly.

## Recommendation

Proceed as a focused build-tool migration if reducing webpack/Razzle maintenance is a priority. Keep Jest and application behavior unchanged in the first phase; the ASP.NET Core development and publish integrations are the main items to solve before removing the existing toolchain.
