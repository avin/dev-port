import { createServer } from "node:net";

interface DevServerPortOptions {
  port: number;
  allowFallback: boolean;
  host?: string;
}

function probePort(port: number, host: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();

    probe.once("error", reject);
    probe.listen({ port, host }, () => {
      const address = probe.address();

      probe.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        if (!address || typeof address === "string") {
          reject(new Error("Could not determine the development server port."));
          return;
        }

        resolve(address.port);
      });
    });
  });
}

export async function getDevServerPort({
  port,
  allowFallback,
  host = "0.0.0.0",
}: DevServerPortOptions): Promise<number> {
  try {
    return await probePort(port, host);
  } catch (error) {
    if (allowFallback && error instanceof Error && "code" in error && error.code === "EADDRINUSE") {
      return probePort(0, host);
    }

    throw error;
  }
}
