import { getTranslations } from "next-intl/server";
import Header from "@/components/Header/Header";

export default async function EventsPage() {
    const t = await getTranslations("EventsPage");

    return (
        <>
        <Header variant="light" />
        <main>
        <section>
            <div className="container">
            <h1>{t("title")}</h1>
            <p>{t("comingSoon")}</p>
            </div>
        </section>
        </main>
        </>
    );
}
