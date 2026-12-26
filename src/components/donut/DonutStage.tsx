"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { DonutScene } from "@/lib/donut3d/scene";

export interface DonutStageHandle {
  setProcess: (p: number) => void;
  setBoxSize: (n: number) => void;
}

interface DonutStageProps {
  flavor: string;
  className?: string;
  interactive?: boolean;
  autoRotate?: boolean;
  startPoured?: boolean;
  hoverTarget?: React.RefObject<HTMLElement | null>;
  label?: string;
  /** Rendered when WebGL is not available. */
  fallback?: React.ReactNode;
  /** Donut size multiplier (mini 0.8, large 1.14). */
  size?: number;
  /** Show the donut packed in a box of this many. */
  boxCount?: 4 | 6 | 12;
  /** Flavors for the other donuts in the box. */
  boxFlavors?: string[];
  /** Extra framing room around the box. */
  boxFit?: number;
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const DonutStage = forwardRef<DonutStageHandle, DonutStageProps>(function DonutStage(
  { flavor, className, interactive = true, autoRotate = true, startPoured = false, hoverTarget, label, fallback, size, boxCount, boxFlavors, boxFit },
  ref,
) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<DonutScene | null>(null);
  const pendingProcess = useRef<number | null>(null);
  const pendingBox = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const initialFlavor = useRef(flavor);

  useImperativeHandle(ref, () => ({
    setProcess: (p: number) => {
      pendingProcess.current = p;
      scene.current?.setProcess(p);
    },
    setBoxSize: (n: number) => {
      pendingBox.current = n;
      scene.current?.setBoxSize(n);
    },
  }));

  useEffect(() => {
    let live = true;
    let instance: DonutScene | null = null;
    import("@/lib/donut3d/scene")
      .then(({ DonutScene }) => {
        if (!live || !host.current) return;
        try {
          instance = new DonutScene(host.current, {
            flavor: initialFlavor.current,
            interactive,
            autoRotate,
            startPoured,
            reducedMotion: prefersReducedMotion(),
            hoverTarget: hoverTarget?.current ?? null,
            boxFit,
            onReady: () => live && setReady(true),
          });
          scene.current = instance;
          if (size !== undefined) instance.setSize(size);
          if (boxFlavors?.length) instance.setFillerFlavors(boxFlavors);
          if (boxCount) {
            pendingBox.current = boxCount;
            pendingProcess.current = 5;
          }
          if (pendingBox.current !== null) instance.setBoxSize(pendingBox.current);
          if (pendingProcess.current !== null) instance.setProcess(pendingProcess.current);
        } catch {
          setFailed(true);
        }
      })
      .catch(() => setFailed(true));
    return () => {
      live = false;
      instance?.dispose();
      scene.current = null;
    };
    // Options are fixed for the life of the stage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scene.current?.setFlavor(flavor);
  }, [flavor]);

  useEffect(() => {
    if (size !== undefined) scene.current?.setSize(size);
  }, [size]);

  const boxKey = boxFlavors?.join() ?? "";
  useEffect(() => {
    if (boxKey) scene.current?.setFillerFlavors(boxKey.split(","));
  }, [boxKey]);

  useEffect(() => {
    if (!boxCount) return;
    pendingBox.current = boxCount;
    scene.current?.setBoxSize(boxCount);
  }, [boxCount]);

  return (
    <div
      ref={host}
      role="img"
      aria-label={label}
      className={cn("relative transition-opacity duration-700", ready || failed ? "opacity-100" : "opacity-0", className)}
    >
      {failed && fallback}
    </div>
  );
});
