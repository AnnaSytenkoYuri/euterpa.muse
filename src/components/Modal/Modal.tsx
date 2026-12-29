"use client";
import ModalPortal from "./ModalPortal";
import css from "./Modal.module.css";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

const ANIMATION_DURATION = 300;
const BOOKING_MODAL_TITLE_ID = "booking-modal-title";
const DATE_PICKER_LAYER_SELECTOR =
  ".react-datepicker-popper, .react-datepicker__portal";
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export interface ModalOverflowSnapshot {
  body: string;
  html: string;
}

interface ModalProps {
  onClose: () => void;
  labelledBy?: string;
  previousOverflow?: ModalOverflowSnapshot | null;
  getRestoreTarget?: () => HTMLElement | null;
  children: React.ReactNode;
}

interface InertSnapshot {
  element: HTMLElement;
  inert: boolean;
}

function isDatePickerLayer(element: HTMLElement) {
  return (
    element.matches(DATE_PICKER_LAYER_SELECTOR) ||
    element.querySelector(DATE_PICKER_LAYER_SELECTOR) !== null
  );
}

function isFocusable(element: HTMLElement) {
  return (
    !element.hasAttribute("disabled") &&
    element.tabIndex !== -1 &&
    element.closest("[aria-hidden='true']") === null &&
    element.getClientRects().length > 0
  );
}

function getFocusable(containers: HTMLElement[]) {
  const focusable: HTMLElement[] = [];
  const seen = new Set<HTMLElement>();

  for (const container of containers) {
    for (const element of container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)) {
      if (seen.has(element) || !isFocusable(element)) {
        continue;
      }
      seen.add(element);
      focusable.push(element);
    }
  }

  return focusable;
}

function getExternalDatePickerRoots(dialog: HTMLElement) {
  return Array.from(
    document.querySelectorAll<HTMLElement>(DATE_PICKER_LAYER_SELECTOR),
  ).filter((element) => !dialog.contains(element));
}

function markBackgroundInert(overlay: HTMLElement, snapshots: InertSnapshot[]) {
  for (const child of Array.from(document.body.children)) {
    if (!(child instanceof HTMLElement)) {
      continue;
    }
    if (child === overlay || overlay.contains(child) || isDatePickerLayer(child)) {
      continue;
    }
    snapshots.push({ element: child, inert: child.inert });
    child.inert = true;
  }
}

function restoreInert(snapshots: InertSnapshot[]) {
  for (const snapshot of snapshots) {
    snapshot.element.inert = snapshot.inert;
  }
}

let activeModalOwnerId: string | null = null;

function canRestoreFocus(element: HTMLElement | null): element is HTMLElement {
  return (
    element !== null &&
    element.isConnected &&
    !element.hasAttribute("disabled")
  );
}

export default function Modal({
  onClose,
  labelledBy = BOOKING_MODAL_TITLE_ID,
  previousOverflow = null,
  getRestoreTarget,
  children,
}: ModalProps) {
  const ownerId = useId();
  const [isClosing, setIsClosing] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isClosingRef = useRef(false);
  const closeFinishedRef = useRef(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const handleCloseRef = useRef<() => void>(() => {});
  const onCloseRef = useRef(onClose);
  const previousOverflowRef = useRef(previousOverflow);
  const getRestoreTargetRef = useRef(getRestoreTarget);
  const capturedOpenerRef = useRef<HTMLElement | null | undefined>(undefined);
  const t = useTranslations("Modal");

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;

    isClosingRef.current = true;
    setIsClosing(true);

    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      closeFinishedRef.current = true;
      onClose();
    }, ANIMATION_DURATION);
  }, [onClose]);

  useEffect(() => {
    handleCloseRef.current = handleClose;
    onCloseRef.current = onClose;
    previousOverflowRef.current = previousOverflow;
    getRestoreTargetRef.current = getRestoreTarget;
  }, [getRestoreTarget, handleClose, onClose, previousOverflow]);

  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    const dialog = dialogRef.current;
    if (!overlay || !dialog) {
      return;
    }

    if (activeModalOwnerId !== null && activeModalOwnerId !== ownerId) {
      onCloseRef.current();
      return;
    }

    activeModalOwnerId = ownerId;

    const inertSnapshots: InertSnapshot[] = [];
    let previousBodyOverflow = "";
    let previousHtmlOverflow = "";
    let handleKeyDown: ((event: KeyboardEvent) => void) | null = null;

    try {
      if (capturedOpenerRef.current === undefined) {
        const activeElement = document.activeElement;
        capturedOpenerRef.current =
          activeElement instanceof HTMLElement &&
          activeElement !== document.body &&
          activeElement !== document.documentElement &&
          !dialog.contains(activeElement)
            ? activeElement
            : null;
      }

      const savedOverflow = previousOverflowRef.current;
      previousBodyOverflow = savedOverflow?.body ?? document.body.style.overflow;
      previousHtmlOverflow =
        savedOverflow?.html ?? document.documentElement.style.overflow;

      markBackgroundInert(overlay, inertSnapshots);
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";

      dialog.querySelector<HTMLElement>("input[name='name']")?.focus({
        preventScroll: true,
      });

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          const target = event.target;
          const calendarOpen = document.querySelector(DATE_PICKER_LAYER_SELECTOR);
          const targetInDatePicker =
            target instanceof Element &&
            target.closest(
              `${DATE_PICKER_LAYER_SELECTOR}, .react-datepicker-wrapper`,
            ) !== null;

          if (calendarOpen && targetInDatePicker) {
            return;
          }

          event.preventDefault();
          handleCloseRef.current();
          return;
        }

        if (event.key !== "Tab") {
          return;
        }

        const containers = [dialog, ...getExternalDatePickerRoots(dialog)];
        const focusable = getFocusable(containers);

        if (focusable.length === 0) {
          event.preventDefault();
          dialog.focus({ preventScroll: true });
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const inside = containers.some(
          (container) => active instanceof Node && container.contains(active),
        );

        if (event.shiftKey) {
          if (active === first || !inside) {
            event.preventDefault();
            last.focus({ preventScroll: true });
          }
          return;
        }

        if (active === last || !inside) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      };

      handleKeyDown = onKeyDown;
      window.addEventListener("keydown", onKeyDown);

      return () => {
        window.removeEventListener("keydown", onKeyDown);

        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }

        if (activeModalOwnerId !== ownerId) {
          return;
        }

        activeModalOwnerId = null;
        restoreInert(inertSnapshots);
        document.body.style.overflow = previousBodyOverflow;
        document.documentElement.style.overflow = previousHtmlOverflow;

        if (!closeFinishedRef.current) {
          return;
        }

        const capturedOpener = capturedOpenerRef.current ?? null;
        const opener =
          canRestoreFocus(capturedOpener) && !dialog.contains(capturedOpener)
            ? capturedOpener
            : null;
        const fallback = getRestoreTargetRef.current?.() ?? null;
        const element =
          opener ?? (canRestoreFocus(fallback) ? fallback : null);

        if (!element) {
          return;
        }

        queueMicrotask(() => {
          if (canRestoreFocus(element)) {
            element.focus({ preventScroll: true });
          }
        });
      };
    } catch (error) {
      if (handleKeyDown) {
        window.removeEventListener("keydown", handleKeyDown);
      }
      if (activeModalOwnerId === ownerId) {
        activeModalOwnerId = null;
        restoreInert(inertSnapshots);
        document.body.style.overflow = previousBodyOverflow;
        document.documentElement.style.overflow = previousHtmlOverflow;
      }
      throw error;
    }
  }, [ownerId]);

  return (
    <ModalPortal>
      <div ref={overlayRef} className={css.overlay} onClick={handleClose}>
        <div
          ref={dialogRef}
          className={`${css.modal} ${isClosing ? css.closing : ""}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          tabIndex={-1}
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            className={css.closeBtn}
            aria-label={t("close")}
            onClick={handleClose}
          >
            x
          </button>
          {children}
        </div>
      </div>
    </ModalPortal>
  );
}
