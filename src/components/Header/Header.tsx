"use client";
import { Link } from "../../../i18n/navigation";
import css from "./Header.module.css";
import { useCallback, useEffect, useRef, useState } from "react";
import Modal, { type ModalOverflowSnapshot } from "../Modal/Modal";
import BookingForm from "../BookingForm/BookingForm";
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher";
import { useTranslations } from "next-intl";

const MENU_FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getMenuFocusable(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>(MENU_FOCUSABLE_SELECTOR),
  ).filter(
    (element) =>
      !element.hasAttribute("disabled") &&
      element.getAttribute("aria-hidden") !== "true" &&
      element.tabIndex !== -1 &&
      element.getClientRects().length > 0,
  );
}

type InertSnapshot = {
  element: HTMLElement;
  inert: boolean;
};

function applyMenuInert(menu: HTMLElement) {
  const targets: HTMLElement[] = [];

  for (const child of Array.from(document.body.children)) {
    if (!(child instanceof HTMLElement) || child.contains(menu)) {
      continue;
    }
    targets.push(child);
  }

  const headerContainer = menu.parentElement;
  if (headerContainer) {
    for (const sibling of Array.from(headerContainer.children)) {
      if (!(sibling instanceof HTMLElement) || sibling === menu) {
        continue;
      }
      targets.push(sibling);
    }
  }

  return targets.map((element) => {
    const snapshot = { element, inert: element.inert };
    element.inert = true;
    return snapshot;
  });
}

function restoreInertSnapshots(snapshots: InertSnapshot[]) {
  for (const snapshot of snapshots) {
    snapshot.element.inert = snapshot.inert;
  }
}

type HeaderVariant = "dark" | "light";

type HeaderProps = {
  variant?: HeaderVariant;
};

export default function Header({ variant = "dark" }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [menuScrollLock, setMenuScrollLock] =
    useState<ModalOverflowSnapshot | null>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const handoffToModalRef = useRef(false);
  const menuOverflowRef = useRef({ body: "", html: "" });
  const menuInertRef = useRef<InertSnapshot[]>([]);

  const t = useTranslations("Header");

  const closeModal = () => {
    setIsModalOpen(false);
    setMenuScrollLock(null);
  };

  const getBurgerRestoreTarget = useCallback(() => burgerRef.current, []);

  const openBookingFromDesktop = () => {
    setMenuScrollLock(null);
    setIsModalOpen(true);
  };

  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const restoreMenuInert = () => {
    restoreInertSnapshots(menuInertRef.current);
    menuInertRef.current = [];
  };

  const openBookingFromMenu = () => {
    handoffToModalRef.current = true;
    restoreMenuInert();
    setMenuScrollLock({
      body: menuOverflowRef.current.body,
      html: menuOverflowRef.current.html,
    });
    setIsModalOpen(true);
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const burgerButton = burgerRef.current;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    menuOverflowRef.current = {
      body: previousBodyOverflow,
      html: previousHtmlOverflow,
    };
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const menu = menuRef.current;
    if (menu) {
      menuInertRef.current = applyMenuInert(menu);
    }

    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const menu = menuRef.current;
      if (!menu) {
        return;
      }

      const focusable = getMenuFocusable(menu);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !menu.contains(active)) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
        return;
      }

      if (active === last || !menu.contains(active)) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      const handoffToModal = handoffToModalRef.current;
      handoffToModalRef.current = false;

      if (handoffToModal) {
        return;
      }

      restoreMenuInert();
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;

      if (burgerButton?.isConnected) {
        burgerButton.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  return (
    <>
    <header
      className={
        variant === "light" ? `${css.header} ${css.onLight}` : css.header
      }
    >
      <div className="container">
        <div className={css.headerContainer}>
          <Link href="/" className={css.logo}>
            <p className={css.logoText}>euterpa.muse</p>
          </Link>

          {/* Desktop nav */}
          <div className={css.rightSide}>
            <nav className={css.desktopNav}>
              <ul className={css.navList}>
                <li className={css.navItem}>
                  <Link href="/" className={css.navLink} prefetch={false}>
                  {t("home")}
                  </Link>
                </li>
                <li className={css.navItem}>
                  <Link href="/about" className={css.navLink} prefetch={false}>
                  {t("about")}
                  </Link>
                </li>
                <li className={css.navItem}>
                  <Link
                    href="/#projects"
                    className={css.navLink}
                    prefetch={false}
                  >
                   {t("projects")}
                  </Link>
                </li>
                <li className={css.navItem}>
                  <Link href="/#vocal" className={css.navLink} prefetch={false}>
                   {t("vocal")}
                  </Link>
                </li>
                <li className={css.navItem}>
                  <Link href="/#events" className={css.navLink} prefetch={false}>
                  {t("events")}
                  </Link>
                </li>
                <li className={css.navItem}>
                  <Link
                    href="/#contacts"
                    className={css.navLink}
                    prefetch={false}
                  >
                    {t("contacts")}
                  </Link>
                </li>
              </ul>
            </nav>
            <button className={css.bookBtn} onClick={openBookingFromDesktop}>{t("bookLesson")}</button>
            <div className={css.languages}>
            <LanguageSwitcher tone={variant === "light" ? "light" : "dark"} />
            </div>
          </div>

          {/* Burger */}
          <button
            ref={burgerRef}
            type="button"
            className={css.burgerBtn}
            aria-label={t("openMenu")}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            onClick={toggleMenu}
          >
            <svg
              width="18"
              height="13"
              viewBox="0 0 18 13"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M0.916748 0.916687H16.5001"
                stroke="currentColor"
                strokeWidth="1.83333"
                strokeLinecap="round"
              />
              <path
                d="M0.916748 6.41669H16.5001"
                stroke="currentColor"
                strokeWidth="1.83333"
                strokeLinecap="round"
              />
              <path
                d="M1.2085 11.9167H16.7918"
                stroke="currentColor"
                strokeWidth="1.83333"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Mobile Menu */}

          {isOpen && (
            <div
              ref={menuRef}
              id="mobile-menu"
              className={css.mobileMenu}
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-menu-title"
            >
              <button
                ref={closeButtonRef}
                type="button"
                className={css.closeBtn}
                aria-label={t("closeMenu")}
                onClick={toggleMenu}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M0.916748 0.916687L11.9358 11.9358"
                    stroke="white"
                    strokeWidth="1.83333"
                    strokeLinecap="round"
                  />
                  <path
                    d="M1.12451 12.1442L12.1436 1.12515"
                    stroke="white"
                    strokeWidth="1.83333"
                    strokeLinecap="round"
                  />
                </svg>
              </button>

              <div className={css.menuHeader}>
                <p id="mobile-menu-title" className={css.menuTitle}>
                  {t("menu")}
                </p>
              </div>

              <nav>
                <ul className={css.mobileNavList}>
                  <li className={css.navItem}>
                    <Link
                      href="/"
                      className={css.navLink}
                      onClick={toggleMenu}
                      prefetch={false}
                    >
                      {t("home")}
                    </Link>
                  </li>
                  <li className={css.navItem}>
                    <Link
                      href="/about"
                      className={css.navLink}
                      onClick={toggleMenu}
                      prefetch={false}
                    >
                      {t("about")}
                    </Link>
                  </li>
                  <li className={css.navItem}>
                    <Link
                      href="/#projects"
                      className={css.navLink}
                      onClick={toggleMenu}
                      prefetch={false}
                    >
                      {t("projects")}
                    </Link>
                  </li>
                  <li className={css.navItem}>
                    <Link
                      href="/#vocal"
                      className={css.navLink}
                      onClick={toggleMenu}
                      prefetch={false}
                    >
                      {t("vocal")}
                    </Link>
                  </li>
                  <li className={css.navItem}>
                    <Link
                      href="/#events"
                      className={css.navLink}
                      onClick={toggleMenu}
                      prefetch={false}
                    >
                      {t("events")}
                    </Link>
                  </li>
                  <li className={css.navItem}>
                    <Link
                      href="/#contacts"
                      className={css.navLink}
                      onClick={toggleMenu}
                      prefetch={false}
                    >
                      {t("contacts")}
                    </Link>
                  </li>
                </ul>
              </nav>
              <button className={css.bookBtn} onClick={openBookingFromMenu}>{t("bookLesson")}</button>
              <div className={css.languages}>
              <LanguageSwitcher />
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
       {isModalOpen && (
            <Modal
              onClose={closeModal}
              previousOverflow={menuScrollLock}
              getRestoreTarget={
                menuScrollLock ? getBurgerRestoreTarget : undefined
              }
            >
              <BookingForm onClose={closeModal}/>
            </Modal>
          )}
          </>
  );
}
