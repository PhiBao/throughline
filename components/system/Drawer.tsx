"use client";

import { useEffect, useRef } from "react";

export function Drawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-[480px] translate-x-full border-0 border-l border-line bg-paper-raised p-0 text-ink opacity-0 shadow-[0_24px_64px_rgba(33,28,21,0.18)] transition-[transform,opacity] duration-200 ease-out backdrop:bg-[rgba(33,28,21,0.35)] open:translate-x-0 open:opacity-100"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <h2 className="title pr-4">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-[3px] px-1 text-ink-muted hover:text-ink"
          >
            ✕
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </dialog>
  );
}
