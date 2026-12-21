This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Run the UI against the real API

Install the frontend dependencies from this directory with `pnpm install`.
The project pins pnpm 8.15.9 to match the checked-in lockfile format.

The API requires a reachable SQL Server database and valid Development configuration.
Start it from the repository root in one terminal:

```bash
dotnet run --project src/Uceme.API/Uceme.API.csproj
```

The API launch profile listens on `http://localhost:5001` and
`https://localhost:5000`. The UI proxies `/api` requests to the HTTP endpoint
on port 5001 by default.

In a second terminal, start the UI:

```bash
cd src/Uceme.UI/ClientApp
pnpm start
```

Open [http://localhost:3000](http://localhost:3000). If the API uses a different
HTTP port, set `API_PROXY_TARGET`, for example:

```bash
API_PROXY_TARGET=http://localhost:5010 pnpm start
```

Do not run `pnpm run stubapi` or `pnpm run start:mock` when testing against the
real API.

## Available Scripts

In the project directory, you can run:

### `pnpm run stubapi`

Starts the local fixture API on port 4155.

### `pnpm run start:mock`

Starts the UI with `/api` requests routed to the fixture API. Run `pnpm run stubapi` in a separate terminal first.

### `pnpm start`

Runs the app in development mode, proxying `/api` requests to `http://localhost:5001` by default. Set `API_PROXY_TARGET` to use another backend.<br />
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.<br />
You will also see any lint errors in the console.

### `pnpm test`

Launches the test runner in the interactive watch mode.<br />
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `pnpm run build`

Builds the app for production to the `build` folder.<br />
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.<br />
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `pnpm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
