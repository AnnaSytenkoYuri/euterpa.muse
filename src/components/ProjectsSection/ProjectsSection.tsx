import Image from "next/image";
import css from "./ProjectsSection.module.css";
// import Link from "next/link";
import { Link } from "../../../i18n/navigation";
import { useTranslations } from "next-intl";

export default function ProjectsSection() {
  const t = useTranslations("Projects");

  return (
    <section className={css.projectsSection} id="projects">
      <div className="container">
        <div className={css.projectsSectionContent}>
          <p className={css.projectUpTitle}>{t("upTitle")}</p>
          <h2 className={css.projectTitle}>{t("title")}</h2>
          <div className={css.projectsCardsContainer}>
            <div className={css.projectCard}>
              <Image
                src="/images/band-at-work1.png"
                alt={t("imageAltBand")}
                width={712}
                height={534}
                sizes="(min-width: 1440px) 434px, (min-width: 768px) 347px, (min-width: 375px) 335px, calc(100vw - 40px)"
                className={css.projectImage}
              />
              <div className={css.overlay}>
                <h3 className={css.cardTitle}>BAND AT WORK</h3>
                <p className={css.cardCategory}>{t("category")}</p>
                <a 
                href="https://www.facebook.com/share/1GN3TKNs8Z/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                className={css.learnBtn}>
                  <span>{t("learnMore")}</span>
                  <svg
                    width="12"
                    height="10"
                    viewBox="0 0 12 10"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7.1 9.5L11.5 5L7.1 0.5M11.5 5H0.5"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>
            </div>
            <div className={css.projectCard}>
              <Image
                src="/images/TatYana1.png"
                alt={t("imageAltTatyana")}
                width={726}
                height={540}
                sizes="(min-width: 1440px) 434px, (min-width: 768px) 347px, (min-width: 375px) 335px, calc(100vw - 40px)"
                className={css.projectImage}
              />
              <div className={css.overlay}>
                <h3 className={css.cardTitle}>TatYANa</h3>
                <p className={css.cardCategory}>{t("category")}</p>
               
                  <Link href="/projects/tatyana" className={css.learnBtn}>
                  <span>{t("learnMore")}</span>
                 
                  <svg
                    width="12"
                    height="10"
                    viewBox="0 0 12 10"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7.1 9.5L11.5 5L7.1 0.5M11.5 5H0.5"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  </Link>
              </div>
            </div>
            <div className={css.projectCard}>
              <Image
                src="/images/hardy1.png"
                alt={t("imageAltHardy")}
                width={723}
                height={543}
                sizes="(min-width: 1440px) 434px, (min-width: 768px) 347px, (min-width: 375px) 335px, calc(100vw - 40px)"
                className={css.projectImage}
              />
              <div className={css.overlay}>
                <h3 className={css.cardTitle}>Hardy</h3>
                <p className={css.cardCategory}>{t("category")}</p>
                <a 
                href="https://www.instagram.com/hardy_orchestra_choir?igsh=c2QyZTUzMDI2NWFwç"
                target="_blank"
                rel="noopener noreferrer"
                className={css.learnBtn}>
                  <span>{t("learnMore")}</span>
                  <svg
                    width="12"
                    height="10"
                    viewBox="0 0 12 10"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7.1 9.5L11.5 5L7.1 0.5M11.5 5H0.5"
                      stroke="white"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
