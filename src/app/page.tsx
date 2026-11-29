"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Github,
  Linkedin,
  Twitter,
} from "@/components/icons";
import RecentProjects from "@/components/RecentProjects";

interface Experience {
  period: string;
  role: string;
  company: string;
  previousRoles?: string[];
  description: string;
  technologies?: string[];
}

const experiences: Experience[] = [
  {
    period: "Dec, 2025 — May, 2026 :",
    role: "Software Developer Intern",
    company: "CurlShell",
    description:
      "Building scalable backend microservices, high-throughput message queues, and cloud infrastructure optimizations.",
  },
  {
    period: "Apr, 2025 — Dec, 2025 :",
    role: "Founder",
    company: "Prismas",
    description:
      "Leading engineering for enterprise-grade ERP, CRM, and HRMS applications serving startups and enterprises.",
  },
  {
    period: "Jan, 2023 — Dec, 2024 :",
    role: "Software Developer",
    company: "Synfuse",
    description:
      "Delivered production web platforms and cross-platform mobile software for enterprise clients.",
  },
  {
    period: "Aug, 2022 — Oct, 2022 :",
    role: "Software Intern",
    company: "Anthaathi Private Limited",
    description:
      "Worked on web application modules and front-end user interface components.",
  },
];

interface Education {
  period: string;
  degree: string;
  institution: string;
  field: string;
}

const education: Education[] = [
  {
    period: "Jul, 2025 — Dec, 2025 :",
    degree: "BCSI Bachelor Of Computer Science (Hons)",
    field: "Computer Engineering",
    institution: "INTI International University",
  },
  {
    period: "Jul, 2023 — Jun, 2026 :",
    degree: "Bachelor of Technology - BTech",
    field: "Artificial Intelligence & Machine Learning",
    institution: "Sanjay Ghodawat University",
  },
  {
    period: "Jul, 2021 — Jun, 2023 :",
    degree: "Diploma",
    field: "Computer Engineering",
    institution: "D. Y. Patil College of Engineering & Technology (DYPCET)",
  },
  {
    period: "Apr, 2020 — Feb, 2021 :",
    degree: "12th, HSC",
    field: "Higher Secondary School Certificate",
    institution: "Private High School and Junior College",
  },
  {
    period: "May, 2018 — Mar, 2019 :",
    degree: "10th, SSC",
    field: "Secondary School Certificate",
    institution: "Private High School",
  },
];

export default function Home() {
  const [activeSection, setActiveSection] = useState<string>("about");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["about", "experience", "education", "projects"];
      const scrollPosition = window.scrollY + 200;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative min-h-screen bg-white selection:bg-neutral-900 selection:text-white">
      {/* Interactive Cursor Spotlight */}
      <div
        className="pointer-events-none fixed inset-0 z-30 transition duration-300"
        style={{
          background: `radial-gradient(600px at ${mousePosition.x}px ${mousePosition.y}px, rgba(0, 0, 0, 0.035), transparent 80%)`,
        }}
      />

      <div className="mx-auto min-h-screen max-w-screen-xl px-6 py-12 font-sans md:px-12 md:py-20 lg:px-24 lg:py-0">
        <div className="lg:flex lg:justify-between lg:gap-4">
          {/* Left Column (Sticky) */}
          <header className="lg:sticky lg:top-0 lg:flex lg:max-h-screen lg:w-1/2 lg:flex-col lg:justify-between lg:py-24">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
                Om Ghante
              </h1>
              <h2 className="mt-3 text-lg font-medium tracking-tight text-neutral-800 sm:text-xl">
                Software Engineer
              </h2>
              <p className="mt-4 max-w-xs leading-normal text-neutral-600 text-balance">
                I build ecosystems,
                <br />
                which are backed by Paper.
              </p>

              {/* In-Page Navigation */}
              <nav
                className="nav hidden lg:block"
                aria-label="In-page jump links"
              >
                <ul className="mt-16 w-max">
                  <li>
                    <a
                      className="group flex items-center py-3"
                      href="#about"
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById("about")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      <span
                        className={`nav-indicator mr-4 h-px transition-all motion-reduce:transition-none ${
                          activeSection === "about"
                            ? "w-16 bg-neutral-900"
                            : "w-8 bg-neutral-300 group-hover:w-16 group-hover:bg-neutral-900"
                        }`}
                      />
                      <span
                        className={`nav-text text-xs font-bold uppercase tracking-widest transition-colors ${
                          activeSection === "about"
                            ? "text-neutral-900"
                            : "text-neutral-500 group-hover:text-neutral-900"
                        }`}
                      >
                        ABOUT
                      </span>
                    </a>
                  </li>
                  <li>
                    <a
                      className="group flex items-center py-3"
                      href="#experience"
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById("experience")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      <span
                        className={`nav-indicator mr-4 h-px transition-all motion-reduce:transition-none ${
                          activeSection === "experience"
                            ? "w-16 bg-neutral-900"
                            : "w-8 bg-neutral-300 group-hover:w-16 group-hover:bg-neutral-900"
                        }`}
                      />
                      <span
                        className={`nav-text text-xs font-bold uppercase tracking-widest transition-colors ${
                          activeSection === "experience"
                            ? "text-neutral-900"
                            : "text-neutral-500 group-hover:text-neutral-900"
                        }`}
                      >
                        EXPERIENCE
                      </span>
                    </a>
                  </li>
                  <li>
                    <a
                      className="group flex items-center py-3"
                      href="#education"
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById("education")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      <span
                        className={`nav-indicator mr-4 h-px transition-all motion-reduce:transition-none ${
                          activeSection === "education"
                            ? "w-16 bg-neutral-900"
                            : "w-8 bg-neutral-300 group-hover:w-16 group-hover:bg-neutral-900"
                        }`}
                      />
                      <span
                        className={`nav-text text-xs font-bold uppercase tracking-widest transition-colors ${
                          activeSection === "education"
                            ? "text-neutral-900"
                            : "text-neutral-500 group-hover:text-neutral-900"
                        }`}
                      >
                        EDUCATION
                      </span>
                    </a>
                  </li>
                  <li>
                    <a
                      className="group flex items-center py-3"
                      href="#projects"
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById("projects")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      <span
                        className={`nav-indicator mr-4 h-px transition-all motion-reduce:transition-none ${
                          activeSection === "projects"
                            ? "w-16 bg-neutral-900"
                            : "w-8 bg-neutral-300 group-hover:w-16 group-hover:bg-neutral-900"
                        }`}
                      />
                      <span
                        className={`nav-text text-xs font-bold uppercase tracking-widest transition-colors ${
                          activeSection === "projects"
                            ? "text-neutral-900"
                            : "text-neutral-500 group-hover:text-neutral-900"
                        }`}
                      >
                        PROJECTS
                      </span>
                    </a>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Social Links Footer */}
            <ul
              className="ml-1 mt-8 flex items-center gap-5"
              aria-label="Social media"
            >
              <li>
                <a
                  className="block text-neutral-500 transition-colors hover:text-neutral-900"
                  href="https://github.com/omghante"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="GitHub (opens in a new tab)"
                >
                  <Github className="h-6 w-6" />
                </a>
              </li>
              <li>
                <a
                  className="block text-neutral-500 transition-colors hover:text-neutral-900"
                  href="https://linkedin.com/in/om-ghante"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="LinkedIn (opens in a new tab)"
                >
                  <Linkedin className="h-6 w-6" />
                </a>
              </li>
              <li>
                <a
                  className="block text-neutral-500 transition-colors hover:text-neutral-900"
                  href="https://x.com/OmGhante"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Twitter / X (opens in a new tab)"
                >
                  <Twitter className="h-6 w-6" />
                </a>
              </li>
            </ul>
          </header>

          {/* Right Column (Scrolling Content) */}
          <main id="content" className="pt-24 lg:w-1/2 lg:py-24">
            {/* About Section */}
            <section
              id="about"
              className="mb-16 scroll-mt-16 md:mb-24 lg:mb-36 lg:scroll-mt-24"
              aria-label="About me"
            >
              <div className="sticky top-0 z-20 -mx-6 mb-4 w-screen bg-white/75 px-6 py-5 backdrop-blur md:-mx-12 md:px-12 lg:sr-only lg:relative lg:top-auto lg:mx-auto lg:w-full lg:px-0 lg:py-0 lg:opacity-0">
                <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-900 lg:sr-only">
                  About
                </h2>
              </div>
              <div className="space-y-4 text-neutral-600 leading-relaxed">
                <p>
                  I&apos;m a software developer with a strong focus on backend systems, cloud architectures, and developer tooling. My journey into programming started with curiosity about how large-scale platforms manage concurrency, reliability, and real-time state, which gradually shaped my interest into distributed systems and production-grade applications. Some started as hackathon projects, some became long-term experiments, and some found their way into real-world usage.
                </p>
                <p>
                  I enjoy taking ideas from a whiteboard, turning them into working systems, and understanding what happens when those systems are pushed beyond their limits. This has led me to work on projects involving asynchronous processing, distributed coordination, automation, and software infrastructure.
                </p>
                <p>
                  Along the way, I&apos;ve contributed to open-source projects in the Node.js and Electron ecosystems, organized developer communities and hackathons, and built products both independently and as part of teams.
                </p>
                <p>
                  Outside of internships and academics, I spend a significant amount of time building side projects, experimenting with new systems, and documenting ideas through technical projects and engineering content.
                </p>
              </div>
            </section>

            {/* Experience Section */}
            <section
              id="experience"
              className="mb-16 scroll-mt-16 md:mb-24 lg:mb-36 lg:scroll-mt-24"
              aria-label="Work experience"
            >
              <div className="sticky top-0 z-20 -mx-6 mb-4 w-screen bg-white/75 px-6 py-5 backdrop-blur md:-mx-12 md:px-12 lg:sr-only lg:relative lg:top-auto lg:mx-auto lg:w-full lg:px-0 lg:py-0 lg:opacity-0">
                <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-900 lg:sr-only">
                  Experience
                </h2>
              </div>

              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
                  Experience
                </h2>
              </div>

              <p className="mb-6 text-sm text-neutral-600">
                Engineering roles and software systems I have built.
              </p>

              <div>
                <ol className="group/list">
                  {experiences.map((exp, index) => (
                    <li key={index} className="mb-12">
                      <div className="group relative grid pb-1 transition-all sm:grid-cols-8 sm:gap-8 md:gap-4 lg:hover:!opacity-100 lg:group-hover/list:opacity-50">
                        <div className="absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-md transition motion-reduce:transition-none lg:-inset-x-6 lg:block lg:group-hover:bg-neutral-100/70 lg:group-hover:shadow-[inset_0_1px_0_0_rgba(0,0,0,0.06)]" />
                        <header
                          className="z-10 mb-2 mt-1 font-mono text-xs text-neutral-400 sm:col-span-3 select-none"
                          aria-label={exp.period}
                        >
                          {exp.period}
                        </header>
                        <div className="z-10 sm:col-span-5">
                          <h3 className="font-medium leading-snug text-neutral-900 text-base">
                            <span>
                              {exp.role} · {exp.company}
                            </span>
                            {exp.previousRoles && exp.previousRoles.length > 0 && (
                              <div className="text-neutral-500 text-sm font-normal mt-0.5 space-y-0.5">
                                {exp.previousRoles.map((prev, pIdx) => (
                                  <div key={pIdx}>{prev}</div>
                                ))}
                              </div>
                            )}
                          </h3>
                          <p className="mt-2 text-sm leading-normal text-neutral-600">
                            {exp.description}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Education Section */}
            <section
              id="education"
              className="mb-16 scroll-mt-16 md:mb-24 lg:mb-36 lg:scroll-mt-24"
              aria-label="Education"
            >
              <div className="sticky top-0 z-20 -mx-6 mb-4 w-screen bg-white/75 px-6 py-5 backdrop-blur md:-mx-12 md:px-12 lg:sr-only lg:relative lg:top-auto lg:mx-auto lg:w-full lg:px-0 lg:py-0 lg:opacity-0">
                <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-900 lg:sr-only">
                  Education
                </h2>
              </div>

              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
                  Education
                </h2>
              </div>

              <p className="mb-6 text-sm text-neutral-600">
                Academic background and computer science qualifications.
              </p>

              <div>
                <ol className="group/list">
                  {education.map((edu, index) => (
                    <li key={index} className="mb-12">
                      <div className="group relative grid pb-1 transition-all sm:grid-cols-8 sm:gap-8 md:gap-4 lg:hover:!opacity-100 lg:group-hover/list:opacity-50">
                        <div className="absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-md transition motion-reduce:transition-none lg:-inset-x-6 lg:block lg:group-hover:bg-neutral-100/70 lg:group-hover:shadow-[inset_0_1px_0_0_rgba(0,0,0,0.06)]" />
                        <header
                          className="z-10 mb-2 mt-1 font-mono text-xs text-neutral-400 sm:col-span-3 select-none"
                          aria-label={edu.period}
                        >
                          {edu.period}
                        </header>
                        <div className="z-10 sm:col-span-5">
                          <h3 className="font-medium leading-snug text-neutral-900 text-base">
                            <span>
                              {edu.degree} · {edu.institution}
                            </span>
                          </h3>
                          <p className="mt-2 text-sm leading-normal text-neutral-600">
                            {edu.field}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Projects Section */}
            <RecentProjects />

            {/* Footer */}
            <footer className="max-w-md pb-16 text-sm text-neutral-500 sm:pb-0">
              <p>
                Discover in-depth technical breakdowns and system architecture specifications in the dedicated{" "}
                <Link
                  href="/docs"
                  className="font-medium text-neutral-800 hover:text-black focus-visible:text-black underline decoration-neutral-300 underline-offset-2 hover:decoration-black"
                >
                  Docs
                </Link>{" "}
                section. Read engineering articles and infrastructure experiments on the{" "}
                <Link
                  href="/blogs"
                  className="font-medium text-neutral-800 hover:text-black focus-visible:text-black underline decoration-neutral-300 underline-offset-2 hover:decoration-black"
                >
                  Blog
                </Link>
                . All content is set in the{" "}
                <span className="font-medium text-neutral-800">Inter</span>{" "}
                typeface.
              </p>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
