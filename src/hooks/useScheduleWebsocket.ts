"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export function useScheduleWebSocket(onMessageReceived?: (data: string) => void) {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (typeof window === "undefined") return;

    // Retrieve active auth token from localStorage
    const token = localStorage.getItem("p2p_token") || "";
    if (!token) {
      setIsConnected(false);
      return;
    }

    const wsUrl = `wss://p2p-office-suite.onrender.com/ws/tasks?token=${encodeURIComponent(
      token
    )}`;

    try {
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        if (onMessageReceived) {
          onMessageReceived(event.data);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        // Attempt reconnect after 5s backoff
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 5000);
      };

      ws.onerror = () => {
        ws.close();
      };

      socketRef.current = ws;
    } catch {
      setIsConnected(false);
    }
  }, [onMessageReceived]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (socketRef.current) socketRef.current.close();
    };
  }, [connect]);

  return { isConnected };
}