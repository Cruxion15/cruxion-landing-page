"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { Room } from "@/world/engine";
import type { Shot } from "@/world/shots";

/** The 3D room for a page: null until it is ready, and `flat` where it cannot run. */
export function useRoom(canvas: RefObject<HTMLCanvasElement>, ready: (r: Room) => void, shots?: Shot[]): [Room | null, boolean] {
  const [room, setRoom] = useState<Room | null>(null), [flat, setFlat] = useState(false);
  // The room arrives after the words are on screen. If it cannot, the page already works without it.
  useEffect(() => {
    let live = true, made: Room | null = null;
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (net?.saveData || /2g/.test(net?.effectiveType ?? "") || new URLSearchParams(location.search).has("flat")) { setFlat(true); return; }
    const start = () => void import("@/world/engine").then(async ({ Room }) => {
      if (!live || !canvas.current) return;
      made = new Room(canvas.current, matchMedia("(prefers-reduced-motion:reduce)").matches, shots);
      await made.load(); if (live) { ready(made); setRoom(made); (window as unknown as { room?: Room }).room = made; }
    }).catch(() => { made?.stop(); made = null; if (live) setFlat(true); });
    const idle = typeof requestIdleCallback === "function", id = idle ? requestIdleCallback(start, { timeout: 1200 }) : +setTimeout(start, 300);
    return () => { live = false; if (idle) cancelIdleCallback(id); else clearTimeout(id); made?.stop(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- one room per page
  }, []);
  return [room, flat];
}

/** Real HTML that lies on something in the room. Without the room it is an ordinary block in the picture area. */
export function Pin({ room, at, w, h, scenes, book, lid, className = "", live = true, up, children }: { room: Room | null; at: number[][]; w: number; h: number; scenes: number[]; book?: number; lid?: boolean; className?: string; live?: boolean; up?: number[][]; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (ref.current) ref.current.inert = !!room && !live; }, [room, live]); // seen from another stop it is scenery, not a control
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the anchors are constants
  useEffect(() => (room && ref.current ? room.pin(ref.current, at, w, h, scenes, book, lid, up) : undefined), [room, w, h, up]);
  return <div ref={ref} className={`pin ${className}`} style={{ width: w, height: h }}>{children}</div>;
}

export const Scene = ({ id, children }: { id: string; children: React.ReactNode }) => <section data-scene={id} className={`sc sc-${id}`}><div className="stick"><div className="still" />{children}</div></section>;
