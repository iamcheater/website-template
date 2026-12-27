"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { TURNSTILE_SCRIPT_SRC } from "./constants";

interface TurnstileOptions {
  sitekey: string;
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileOptions) => string;
      remove: (widgetId: string) => void;
    };
  }
}

export function SpamCheck({
  siteKey,
  onToken,
  onUnavailable,
}: {
  siteKey: string;
  onToken: (token: string | undefined) => void;
  onUnavailable: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string>(undefined);

  const render = () => {
    if (!containerRef.current || widgetIdRef.current) return;

    widgetIdRef.current = window.turnstile?.render(containerRef.current, {
      sitekey: siteKey,
      callback: onToken,
      "expired-callback": () => onToken(undefined),
      "error-callback": onUnavailable,
    });
  };

  useEffect(
    () => () => {
      if (widgetIdRef.current) window.turnstile?.remove(widgetIdRef.current);
      widgetIdRef.current = undefined;
    },
    [],
  );

  return (
    <>
      <div ref={containerRef} />
      <Script
        src={TURNSTILE_SCRIPT_SRC}
        onReady={render}
        onError={onUnavailable}
      />
    </>
  );
}
