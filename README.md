# @avinlab/dev-port

Select a port for a local development server. The package supports ESM on Node.js 22 and later.

```sh
npm install -D @avinlab/dev-port
```

## API

```ts
const port = await getDevServerPort({ port: 8888, allowFallback: true });
```

- `port` is the preferred port. Pass `0` to let the operating system choose a port.
- `allowFallback` lets the operating system choose another port if the preferred port is in use. When set to `false`, the promise rejects with `EADDRINUSE` in that case. Other errors propagate to the caller.
- `host` is the address to bind to and defaults to `0.0.0.0`. Use the same address for the probe and the server.

The function returns a `Promise<number>` and closes the probe socket before resolving. Another process may claim the port before the server starts.

## Use with Vite

```ts
import { getDevServerPort } from "@avinlab/dev-port";
import { defineConfig } from "vite";

export default defineConfig(async ({ command, isPreview }) => {
  if (command !== "serve" || isPreview) {
    return {};
  }

  const host = "0.0.0.0";
  const port = await getDevServerPort({
    port: Number(process.env.PORT) || 8888,
    allowFallback: true,
    host,
  });

  return {
    server: { host, port, strictPort: true },
  };
});
```

With `strictPort: true`, Vite fails to start if another process claims the selected port before Vite can bind to it.

## Publishing

```sh
npm ci
npm run check
npm pack --dry-run
npm publish
```

The `prepack` script builds the JavaScript and TypeScript declarations for the tarball. The package uses public access as configured in `publishConfig`.
