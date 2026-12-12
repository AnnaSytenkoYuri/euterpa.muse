"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import css from "./ScrollToTop.module.css";

export default function ScrollToTop() {
  const t = useTranslations("ScrollToTop");
  const [isVisible, setIsVisible] = useState(false);
  // const [isNearFooter, setIsNearFooter] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 350);
    };

    window.addEventListener("scroll", toggleVisibility);

    return () =>
      window.removeEventListener("scroll", toggleVisibility);
  }, []);


  // useEffect(() => {
  //   const footer = document.querySelector("footer");
  
  //   if (!footer) return;
  
  //   const observer = new IntersectionObserver(
  //     ([entry]) => {
  //       setIsNearFooter(entry.isIntersecting);
  //     },
  //     {
  //       threshold: 0.1,
  //     }
  //   );
  
  //   observer.observe(footer);
  
  //   return () => {
  //     observer.disconnect();
  //   };
  // }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <div className="container">

    <button
      className={`${css.button} ${
        isVisible ? css.visible : css.hidden
      }`}
      onClick={scrollToTop}
      aria-label={t("label")}
    >
      ↑ 
    </button>
    </div>
  );
}