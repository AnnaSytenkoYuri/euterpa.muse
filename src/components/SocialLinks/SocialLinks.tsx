import { socialLinks } from "@/constants/socialLinks";
import Link from "next/link";
import { useTranslations } from "next-intl";
import css from "./SocialLinks.module.css";


export default function SocialLinks() {
    const t = useTranslations("Social");

    return (
        <ul className={css.socialLinksList}>
        {socialLinks.map((link) => (
            <li key={link.name} className={css.socialLinksItem}>
                <Link
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("visit", { name: link.name })}
            className={css.socialLink}
          >
            {link.icon && <link.icon />}
          </Link>
            </li>
        ))}
        </ul>
    )
}