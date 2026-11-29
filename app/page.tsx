import Link from "next/link";
import {
  BookOpenIcon,
  ClockIcon,
  Layers3Icon,
  SparklesIcon,
  TerminalIcon,
} from "lucide-react";

import { CourseMaterials } from "@/components/course-materials";
import { estimatedReadMinutes } from "@/lib/course";
import { CourseSyllabus } from "@/components/course-syllabus";
import { LandingCourseProgress } from "@/components/landing-course-progress";
import { LandingHeroIllustration } from "@/components/landing-hero-illustration";
import { StartCourseCta } from "@/components/start-course-cta";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteConfig } from "@/lib/site";

import styles from "./landing.module.css";

export default function Home() {
  return (
    <div className={styles.courseHome}>
      <header className={styles.homeNav}>
        <Link href="/" className={styles.homeLogo}>
          <span className={styles.homeLogoMark}>
            <Layers3Icon aria-hidden />
          </span>
          <span className={styles.homeLogoText}>{siteConfig.shortName}</span>
        </Link>
        <div className={styles.homeNavEnd}>
          <Link href="#path" className={styles.curriculumLink}>
            Curriculum
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className={styles.homeMain} id="main-content" tabIndex={-1}>
        <section className={styles.courseHero}>
          <div className={styles.heroCopy}>
            <div className={styles.courseBadge}>
              <BookOpenIcon aria-hidden />
              INTERACTIVE COURSE
            </div>
            <h1>
              Understanding <span>Distributed Systems</span>
            </h1>
            <p className={styles.courseLead}>
              Six focused chapters on shared ledgers—using blockchain as the
              working example—clear, visual, and hands-on.
            </p>

            <div className={styles.courseStartRow}>
              <StartCourseCta className={styles.courseStart} />
              <LandingCourseProgress />
            </div>
          </div>

          <LandingHeroIllustration />
        </section>

        <section
          className={styles.courseHighlights}
          aria-label="Course highlights"
        >
          <div className={styles.courseBenefits}>
            <div>
              <span>
                <ClockIcon aria-hidden />
              </span>
              <p>
                <strong>{estimatedReadMinutes} minutes</strong>
                <small>Short, focused lessons</small>
              </p>
            </div>
            <div>
              <span>
                <TerminalIcon aria-hidden />
              </span>
              <p>
                <strong>Interactive</strong>
                <small>Diagrams you can change</small>
              </p>
            </div>
            <div>
              <span>
                <SparklesIcon aria-hidden />
              </span>
              <p>
                <strong>Learn by doing</strong>
                <small>Test the rules yourself</small>
              </p>
            </div>
          </div>
        </section>

        <section className={styles.learningPath} id="path">
          <CourseSyllabus />
          <footer className={styles.homeFooter}>
            <p>Built for the curious. No crypto or coding experience required.</p>
            <div>
              <span>© 2026</span>
              <Link href="#path">Course outline</Link>
              <CourseMaterials appearance="link" />
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
