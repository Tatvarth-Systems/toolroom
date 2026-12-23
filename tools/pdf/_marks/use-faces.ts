"use client";

import { useEffect, useMemo, useState } from "react";

import { faceKey, installFace, type Face } from "./fonts";

const installed = new Set<string>();

/** Loads fonts and says when they can be measured and shown. */
export const useFaces = (faces: readonly Face[]): boolean => {
  const [, setCount] = useState(0);
  const wanted = faces.map(faceKey).sort().join();
  // The same faces in another order or object need no new load.
  const list = useMemo(
    () => new Map(faces.map((face) => [faceKey(face), face])),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the key says it all
    [wanted],
  );
  useEffect(() => {
    let live = true;
    for (const [key, face] of list)
      if (!installed.has(key))
        installFace(face).then(
          () => {
            installed.add(key);
            if (live) setCount((count) => count + 1);
          },
          // The fallback font of the browser is shown instead.
          () => undefined,
        );
    return () => {
      live = false;
    };
  }, [list]);
  return [...list.keys()].every((key) => installed.has(key));
};
