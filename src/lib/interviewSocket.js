import { API_BASE_URL } from "./api";
import { isTestModeEnabled } from "./testModeStore";

/**
 * Zero-dependency Pusher-protocol WebSocket client for private-interview.{uuid}
 * and private-admin.interviews. Gracefully no-ops in Test Mode or when WS keys
 * are not configured (REST endpoints remain authoritative).
 */
export function subscribeChannel(channelName, { interviewToken, onEvent } = {}) {
  const key = import.meta.env.VITE_PUSHER_APP_KEY;
  const cluster = import.meta.env.VITE_PUSHER_APP_CLUSTER || "eu";

  if (isTestModeEnabled() || !key) {
    return () => {};
  }

  let closed = false;
  let socket = null;

  try {
    const wsUrl = `wss://ws-${cluster}.pusher.com/app/${key}?protocol=7&client=js&version=8.4.0&flash=false`;
    socket = new WebSocket(wsUrl);

    socket.onmessage = async (event) => {
      if (closed) return;
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.event === "pusher:connection_established") {
        const { socket_id: socketId } = JSON.parse(msg.data);
        try {
          const authRes = await fetch(`${API_BASE_URL}/api/broadcasting/auth`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              ...(interviewToken ? { "X-Interview-Token": interviewToken } : {}),
            },
            body: JSON.stringify({ socket_id: socketId, channel_name: channelName }),
          });
          const authData = await authRes.json();
          if (authRes.ok && socket.readyState === WebSocket.OPEN) {
            socket.send(
              JSON.stringify({
                event: "pusher:subscribe",
                data: { channel: channelName, auth: authData.auth },
              }),
            );
          }
        } catch {
          // fallback silently to REST sync
        }
        return;
      }

      if (msg.event === "pusher:ping" && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ event: "pusher:pong", data: {} }));
        return;
      }

      if (msg.channel === channelName && msg.event && !msg.event.startsWith("pusher:")) {
        let payload = msg.data;
        if (typeof payload === "string") {
          try {
            payload = JSON.parse(payload);
          } catch {
            // keep string
          }
        }
        onEvent?.(msg.event, payload);
      }
    };
  } catch {
    // ignore WS init failures
  }

  return () => {
    closed = true;
    try {
      socket?.close();
    } catch {
      // ignore
    }
  };
}
