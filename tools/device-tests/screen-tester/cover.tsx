"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { leaveScreen } from "../_kit/full-screen";

/** Covers the whole window with a picture until it is closed with Escape or by leaving the full screen. */
export const Cover = ({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) => {
  const cover = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = cover.current;
    dialog?.showModal();
    let wasFull = Boolean(document.fullscreenElement);
    /** Closes the picture together with the full screen. */
    const onChange = () => {
      if (document.fullscreenElement) wasFull = true;
      else if (wasFull) onClose();
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      dialog?.close();
      leaveScreen();
    };
  }, [onClose]);
  return createPortal(
    <dialog
      ref={cover}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-black p-0"
    >
      {children}
    </dialog>,
    document.body,
  );
};
