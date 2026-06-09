// socket — typed transport for the live interview.
//
// connect() returns either a contract-faithful mock (the default — runs with no
// backend) or a real WebSocket client (set NEXT_PUBLIC_USE_MOCK=false). Both
// honor the same InterviewSocket interface and the message contract in
// src/lib/types.ts: send() accepts only ClientMessage, onMessage() yields parsed
// ServerMessage. Flipping the env flag is the only change needed to go live.
import type { ClientMessage, ServerMessage } from "@/lib/types";
import { createMockSocket } from "./mockTransport";

// Default to a local interview backend when no env var is provided.
const DEFAULT_WS_URL = "ws://localhost:8080/ws/interview";

export interface InterviewSocket {
  // Register a handler for incoming server messages.
  onMessage(handler: (msg: ServerMessage) => void): void;
  // Send a client message to the server (type-checked against the contract).
  send(msg: ClientMessage): void;
  // Close the underlying connection.
  close(): void;
}

export function connect(url: string = resolveWsUrl()): InterviewSocket {
  if (useMock()) {
    return createMockSocket();
  }
  return createRealSocket(url);
}

function createRealSocket(url: string): InterviewSocket {
  const ws = new WebSocket(url);
  let handler: ((msg: ServerMessage) => void) | null = null;
  let open = false;
  const queue: ClientMessage[] = [];

  ws.addEventListener("open", () => {
    open = true;
    for (const msg of queue.splice(0)) ws.send(JSON.stringify(msg));
  });
  ws.addEventListener("message", (event: MessageEvent) => {
    if (!handler) return;
    const msg = JSON.parse(event.data as string) as ServerMessage;
    handler(msg);
  });

  return {
    onMessage(next) {
      handler = next;
    },
    send(msg) {
      // Buffer until the socket is open so the opening message is never lost.
      if (open) ws.send(JSON.stringify(msg));
      else queue.push(msg);
    },
    close() {
      ws.close();
    },
  };
}

// Whether to use the in-browser mock instead of a real connection. Defaults to
// on, so the app runs with no env file and no backend; set NEXT_PUBLIC_USE_MOCK
// to "false" to connect to the real socket.
function useMock(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK !== "false";
}

// Read the socket URL from the public env var, falling back to localhost.
function resolveWsUrl(): string {
  return process.env.NEXT_PUBLIC_WS_URL ?? DEFAULT_WS_URL;
}
