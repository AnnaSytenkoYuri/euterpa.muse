"use client";
import Image from "next/image";
import css from "./Gallery.module.css";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

const galleryItems = [
  {
    id: 1,
    imageUrl: "/images/About_Gallery_1.webp",
    width: 1400,
    height: 933,
    objectPosition: "center 40%",
  },
  {
    id: 2,
    imageUrl: "/images/About_Gallery_2.webp",
    width: 1400,
    height: 2101,
    objectPosition: "center 35%",
  },
  {
    id: 3,
    imageUrl: "/images/About_Gallery_3.webp",
    width: 966,
    height: 1600,
    objectPosition: "center 32%",
  },
];

export default function Gallery() {
  const t = useTranslations("Gallery");
  const galleryRef = useRef<HTMLUListElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const gallery = galleryRef.current;

    if (!gallery) return;

    const update = () => {
      setCanScroll(gallery.scrollWidth - gallery.clientWidth > 1);
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(gallery);

    return () => observer.disconnect();
  }, []);

  const scrollGallery = (direction: "left" | "right") => {
    const gallery = galleryRef.current;

    if (!gallery) return;

    const firstItem = gallery.querySelector("li");

    if (!firstItem) return;

    const itemWidth = firstItem.getBoundingClientRect().width;
    const gap = 12;

    gallery.scrollBy({
      left: direction === "left" ? -(itemWidth + gap) : itemWidth + gap,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  const handleScroll = () => {
    const gallery = galleryRef.current;

    if (!gallery) return;

    const firstItem = gallery.querySelector("li");

    if (!firstItem) return;

    const itemWidth = firstItem.getBoundingClientRect().width;
    const gap = 12;

    const index = Math.round(gallery.scrollLeft / (itemWidth + gap));

    setActiveSlide(index);
  };

  const scrollToSlide = (index: number) => {
    const gallery = galleryRef.current;

    if (!gallery) return;

    const firstItem = gallery.querySelector("li");

    if (!firstItem) return;

    const itemWidth = firstItem.getBoundingClientRect().width;
    const gap = 12;

    gallery.scrollTo({
      left: index * (itemWidth + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <section className={css.gallerySection}>
      <div className="container">
        <div className={css.header}>
          <h2 className={css.title}>{t("title")}</h2>
          <p className={css.text}>{t("subtitle")}</p>
          <div
            className={`${css.controls} ${canScroll ? "" : css.controlsHidden}`}
            aria-hidden={canScroll ? undefined : true}
          >
            <button
              type="button"
              className={css.arrowBtn}
              onClick={() => scrollGallery("left")}
              aria-label={t("previous")}
            >
              ‹
            </button>
            <button
              type="button"
              className={css.arrowBtn}
              onClick={() => scrollGallery("right")}
              aria-label={t("next")}
            >
              ›
            </button>
          </div>
        </div>
        <ul
          ref={galleryRef}
          className={css.galleryList}
          onScroll={handleScroll}
        >
          {galleryItems.map((item, index) => (
            <li key={item.id} className={css.galleryItem}>
              <Image
                src={item.imageUrl}
                alt={index === 0 ? t("imageAlt", { index: index + 1 }) : ""}
                width={item.width}
                height={item.height}
                sizes="(min-width: 1440px) 420px, (min-width: 768px) 584px, (min-width: 375px) 260px, calc(0.88 * (100vw - 80px))"
                className={css.galleryImage}
                style={{ objectPosition: item.objectPosition }}
              />
            </li>
          ))}
        </ul>

        <div className={css.dots}>
          {galleryItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={t("goToImage", { index: index + 1 })}
              onClick={() => scrollToSlide(index)}
              className={`${css.dot} ${
                activeSlide === index ? css.activeDot : ""
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
