import { useTranslations } from "next-intl";
import css from "./AboutSection.module.css";

export default function AboutSection() {
  const t = useTranslations("TatyanaAbout");
  return (
    <section className={css.about}>
      <div className="container">
        <div className={css.column}>
          <h2 className={css.title}>{t("title")}</h2>
          <div className={css.rule} aria-hidden="true" />

          <p className={css.lead}>{t("paragraph1")}</p>

          <p className={css.text}>
            {t.rich("paragraph2", {
              tetiana: (chunks) => <strong>{chunks}</strong>,
              jan: (chunks) => <strong>{chunks}</strong>,
            })}
          </p>

          <p className={css.text}>{t("paragraph3")}</p>
          <p className={css.text}>{t("paragraph4")}</p>
          <p className={css.text}>{t("paragraph5")}</p>
        </div>
      </div>
    </section>
  );
}
