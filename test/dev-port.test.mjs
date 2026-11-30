import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:net";
import { test } from "node:test";

import { getDevServerPort } from "@avinlab/dev-port";

const host = "127.0.0.1";

test("returns the preferred port when available", async () => {
  const port = await getDevServerPort({ port: 0, allowFallback: false, host });
  assert.ok(port > 0);
  assert.equal(await getDevServerPort({ port, allowFallback: false, host }), port);
});

test("rejects with EADDRINUSE when fallback is disabled", async (t) => {
  const occupied = createServer().listen({ port: 0, host });
  await once(occupied, "listening");
  t.after(() => occupied.close());

  const { port } = occupied.address();
  await assert.rejects(getDevServerPort({ port, allowFallback: false, host }), {
    code: "EADDRINUSE",
  });
});

test("selects and releases a different port when fallback is enabled", async (t) => {
  const occupied = createServer().listen({ port: 0, host });
  await once(occupied, "listening");
  t.after(() => occupied.close());

  const { port } = occupied.address();
  const selectedPort = await getDevServerPort({ port, allowFallback: true, host });
  assert.notEqual(selectedPort, port);
  assert.equal(await getDevServerPort({ port: selectedPort, allowFallback: false, host }), selectedPort);
});

test("propagates errors other than EADDRINUSE", async () => {
  await assert.rejects(getDevServerPort({ port: -1, allowFallback: true }), {
    code: "ERR_SOCKET_BAD_PORT",
  });
});
