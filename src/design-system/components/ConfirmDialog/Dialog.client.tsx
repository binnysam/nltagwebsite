"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/design-system/primitives";
import { cx } from "@/lib/cx";
import { IconButton } from "../Button";
import styles from "./confirm-dialog.module.css";

export interface DialogProps {
  open: boolean;
  /** Called for Escape and the close button. */
  onClose: () => void;
  title: string;
  /** One or two sentences under the title. */
  lead?: ReactNode;
  children?: ReactNode;
  /** Buttons, main action first. */
  actions?: ReactNode;
  /** For forms and picture lists. */
  wide?: boolean;
}

/**
 * Modal dialog on the native <dialog>: focus moves in (to the first field, if there is one), Tab
 * stays inside, Escape closes and focus returns to the control that opened it. On phones it sits at
 * the foot of the screen. It is placed at the end of the page, so it may hold its own form.
 */
export function Dialog({ open, ...rest }: DialogProps) {
  return open ? createPortal(<OpenDialog {...rest} />, document.body) : null;
}

function OpenDialog({ onClose, title, lead, children, actions, wide }: Omit<DialogProps, "open">) {
  const ref = useRef<HTMLDialogElement>(null);
  const leaving = useRef(false);
  const id = useId();
  useLayoutEffect(() => {
    const d = ref.current!;
    leaving.current = false;
    d.showModal();
    d.querySelector<HTMLElement>("input:not([type=hidden], [type=file]), textarea")?.focus();
    // Closed before it is taken off the page, so the browser gives focus back to the opener.
    return () => { leaving.current = true; d.close(); };
  }, []);
  return (
    <dialog ref={ref} className={cx(styles.dialog, wide && styles.wide)} aria-labelledby={`${id}-t`} aria-describedby={lead ? `${id}-l` : undefined} onClose={() => { if (!leaving.current && !ref.current?.open) onClose(); }}>
      <div className={styles.head}>
        <h2 id={`${id}-t`} className={styles.title}>{title}</h2>
        <IconButton label="Close" icon={<Icon name="close" />} className={styles.close} onClick={onClose} />
      </div>
      {lead ? <div id={`${id}-l`} className={styles.message}>{lead}</div> : null}
      {children}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </dialog>
  );
}
