"use client";

import { useState, useEffect, useCallback, useRef, useMemo, type ReactNode } from "react";
import type { Socket } from "socket.io-client";
import { RealtimeClientCtx, type EventHandler, type RealtimeClient } from "./connection-context";
import { useRealtimeStatus } from "./auth-context";
import type { Presence, PresenceUpdate, RealtimeEventHandler } from "../../core/types";
import { createRealtimeSocket, arrayBufferToBase64, base64ToArrayBuffer } from "../../core/socket";
import { isEncryptionReady, decryptFromServer, encryptForServer } from "../../core/encryption";

interface RealtimeConnectionProviderProps {
  children: ReactNode;
  url: string;
  clientId: string;
  sessionId: string;
  onEventRef: React.RefObject<RealtimeEventHandler | undefined>;
}

interface ConnectionState {
  isConnected: boolean;
  connectionError: string | null;
  socketId: string | null;
  presenceState: Map<string, PresenceUpdate>;
}

/** Wraps `emit` so every event goes out encrypted in the `binary` envelope once keys are ready. */
function wrapEmitWithEncryption(socket: Socket) {
  const originalEmit = socket.emit;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  socket.emit = function (this: Socket, event: string, ...args: any[]) {
    const lastArg = args[args.length - 1];
    if (typeof lastArg === "function") args.pop();
    const payload = args[0];

    if (isEncryptionReady()) {
      try {
        const encryptedBase64 = encryptForServer(JSON.stringify({ event, data: payload }));
        if (encryptedBase64) {
          originalEmit.call(this, "binary", base64ToArrayBuffer(encryptedBase64), true);
          return this;
        }
      } catch (error) {
        console.error("Encryption error:", error);
      }
    }

    // Fallback to unencrypted
    originalEmit.call(this, event, payload);
    return this;
  } as Socket["emit"];
}

/**
 * One socket.io connection for the given session. `RealtimeProvider` remounts it
 * when the session changes, so the socket never outlives its session.
 */
export function RealtimeConnectionProvider({
  children,
  url,
  clientId,
  sessionId,
  onEventRef,
}: RealtimeConnectionProviderProps) {
  const { reAuthenticate } = useRealtimeStatus();

  // Created unconnected here; the effect below connects and disconnects it.
  const [socket] = useState<Socket>(() => {
    const instance = createRealtimeSocket(url, sessionId);
    wrapEmitWithEncryption(instance);
    return instance;
  });

  const [state, setState] = useState<ConnectionState>({
    isConnected: false,
    connectionError: null,
    socketId: null,
    presenceState: new Map(),
  });

  const eventHandlersRef = useRef<Record<string, EventHandler[]>>({});
  const recoveredHandlersRef = useRef(new Set<() => void>());

  const registerEventHandler = useCallback((eventName: string, handler: EventHandler) => {
    (eventHandlersRef.current[eventName] ??= []).push(handler);
    return () => {
      const handlers = eventHandlersRef.current[eventName];
      if (!handlers) return;
      eventHandlersRef.current[eventName] = handlers.filter((h) => h !== handler);
      if (eventHandlersRef.current[eventName].length === 0) delete eventHandlersRef.current[eventName];
    };
  }, []);

  const onRecovered = useCallback((handler: () => void) => {
    recoveredHandlersRef.current.add(handler);
    return () => {
      recoveredHandlersRef.current.delete(handler);
    };
  }, []);

  useEffect(() => {
    const emitEvent: RealtimeEventHandler = (event) => onEventRef.current?.(event);
    let reconnectAttempts = 0;

    const triggerEventHandlers = (eventName: string, data: unknown) => {
      const handlers = eventHandlersRef.current[eventName];
      if (!handlers) return false;
      handlers.forEach((handler) => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in event handler for ${eventName}:`, error);
        }
      });
      return true;
    };

    const handlePresenceEnter = (data: PresenceUpdate) => {
      if (data.clientId === clientId) return;
      setState((prev) => ({ ...prev, presenceState: new Map(prev.presenceState).set(data.clientId, data) }));
    };
    const handlePresenceUpdate = (data: PresenceUpdate) => {
      setState((prev) => ({ ...prev, presenceState: new Map(prev.presenceState).set(data.clientId, data) }));
    };
    const handlePresenceSync = (updates: PresenceUpdate[]) => {
      if (!Array.isArray(updates)) {
        console.error("Invalid presence sync data:", updates);
        return;
      }
      setState((prev) => ({ ...prev, presenceState: new Map(updates.map((u) => [u.clientId, u])) }));
    };
    const handlePresenceLeave = ({ clientId: leftId }: { clientId: string }) => {
      setState((prev) => {
        const presenceState = new Map(prev.presenceState);
        presenceState.delete(leftId);
        return { ...prev, presenceState };
      });
    };
    const presenceHandlers = {
      "presence:enter": handlePresenceEnter,
      "presence:update": handlePresenceUpdate,
      "presence:sync": handlePresenceSync,
      "presence:leave": handlePresenceLeave,
    } as const;

    const onConnect = () => {
      setState((prev) => ({ ...prev, isConnected: true, connectionError: null, socketId: socket.id ?? null }));
      if (socket.recovered) {
        recoveredHandlersRef.current.forEach((handler) => handler());
      }
      emitEvent({ type: "connected", recovered: socket.recovered });
    };

    const onReconnectAttempt = (attempt: number) => {
      reconnectAttempts = attempt;
      setState((prev) => ({ ...prev, isConnected: false, connectionError: `Reconnecting (attempt ${attempt})...` }));
      emitEvent({ type: "reconnecting", attempt });
    };

    const onReconnect = (attempt: number) => {
      reconnectAttempts = 0;
      setState((prev) => ({ ...prev, isConnected: true, connectionError: null }));
      emitEvent({ type: "reconnected", attempt });
    };

    const onReconnectFailed = () => {
      const message = `Connection failed after ${reconnectAttempts} attempts`;
      console.error(message);
      setState((prev) => ({ ...prev, isConnected: false, connectionError: message }));
      emitEvent({ type: "reconnect_failed", attempts: reconnectAttempts, retry: () => socket.connect() });
    };

    const onDisconnect = (reason: string) => {
      setState((prev) => ({ ...prev, isConnected: false, socketId: null }));
      emitEvent({ type: "disconnected", reason });
    };

    const onConnectError = (error: Error) => {
      console.error("Socket connection error:", error);
      if (error.message.includes("Invalid session ID")) {
        emitEvent({ type: "session_expired" });
        void reAuthenticate();
      } else {
        emitEvent({ type: "error", title: "Connection Error", description: error.message });
      }
      setState((prev) => ({ ...prev, connectionError: error.message, isConnected: false, socketId: null }));
    };

    const onBinary = (data: ArrayBuffer, isEncrypted: boolean) => {
      if (!isEncrypted || !isEncryptionReady()) return;
      try {
        const decrypted = decryptFromServer(arrayBufferToBase64(data));
        if (!decrypted) {
          console.warn("Failed to decrypt binary message");
          return;
        }
        const { event, data: messageData } = decrypted;
        if (triggerEventHandlers(event, messageData)) return;
        if (event in presenceHandlers) {
          presenceHandlers[event as keyof typeof presenceHandlers](messageData);
        }
      } catch (error) {
        console.error("Error processing binary message:", error);
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("binary", onBinary);
    socket.io.on("reconnect_attempt", onReconnectAttempt);
    socket.io.on("reconnect", onReconnect);
    socket.io.on("reconnect_failed", onReconnectFailed);
    Object.entries(presenceHandlers).forEach(([event, handler]) => socket.on(event, handler));

    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("binary", onBinary);
      socket.io.off("reconnect_attempt", onReconnectAttempt);
      socket.io.off("reconnect", onReconnect);
      socket.io.off("reconnect_failed", onReconnectFailed);
      Object.entries(presenceHandlers).forEach(([event, handler]) => socket.off(event, handler));
      socket.disconnect();
    };
  }, [socket, clientId, reAuthenticate, onEventRef]);

  const setPresence = useCallback(
    (presence: Presence) => {
      if (state.isConnected) {
        socket.emit("presence:update", presence);
      } else {
        console.warn("Cannot set presence - socket not connected");
      }
    },
    [socket, state.isConnected]
  );

  const disconnect = useCallback(() => {
    socket.disconnect();
    setState((prev) => ({ ...prev, isConnected: false, connectionError: null, socketId: null }));
  }, [socket]);

  const value = useMemo<RealtimeClient>(
    () => ({
      ...state,
      socket,
      clientId,
      sessionId,
      setPresence,
      disconnect,
      registerEventHandler,
      onRecovered,
    }),
    [state, socket, clientId, sessionId, setPresence, disconnect, registerEventHandler, onRecovered]
  );

  return <RealtimeClientCtx.Provider value={value}>{children}</RealtimeClientCtx.Provider>;
}
