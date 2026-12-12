import EventsSection from "@/components/EventsSection/EventsSection";
import Header from "@/components/Header/Header";
import HeroSection from "@/components/HeroSection/HeroSection";
import LessonsSection from "@/components/LessonsSection/LessonsSection";
import ProjectsSection from "@/components/ProjectsSection/ProjectsSection";
import css from "./page.module.css";
import LessonPricing from "@/components/LessonPricing/LessonPricing";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <div className={css.heroWrapper}>
          <HeroSection />
        </div>
        <LessonPricing />
        <LessonsSection />
        <ProjectsSection />
        <EventsSection />
      </main>
    </>
  );
}
