import Image from "next/image";
import css from "./Philosophy.module.css";
import { useTranslations } from "next-intl";

export default function Philosophy() {

  const t = useTranslations("Philosophy");
  return (
    <section className={css.section}>
      <div className="container">
        <div className={css.contentContainer}>
          <div className={css.phylosophyCard}>
            <p className={css.upTitle}>{t("upTitle")}</p>
            <h2 className={css.title}>{t("title")}</h2>
            <p className={css.text}>
            {t("paragraph1")}
            </p>

            <p className={css.text}>
            {t("paragraph2")}
            </p>

            <p className={css.text}>
            {t("paragraph3")}
            </p>
          </div>

          <Image
            src="/images/About_Gallery_2.webp"
            alt={t("imageAlt")}
            width={1400}
            height={2101}
            sizes="(min-width: 1440px) 500px, (min-width: 768px) 700px, (min-width: 375px) 335px, calc(100vw - 40px)"
            className={css.image}
          />
        </div>
      </div>
    </section>
  );
}
