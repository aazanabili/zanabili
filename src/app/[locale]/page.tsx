import { getPublicData } from "@/backend/actions/home";
import { getSiteConfig } from "@/backend/actions/site-config";
import { ContactForm } from "@/frontend/components/ContactForm";
import { Navbar } from "@/frontend/components/Navbar";
import { Footer } from "@/frontend/components/Footer";
import { SpotlightCard } from "@/frontend/components/SpotlightCard";
import { CookieConsent } from "@/frontend/components/CookieConsent";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Button } from "@/frontend/components/ui/button";
import { ArrowRight, Github, ExternalLink } from "lucide-react";
import Link from "next/link";

import { ServicesSection } from "@/frontend/components/ServicesSection";
import { Hero3DContainer } from "@/frontend/components/3d/Hero3DContainer";
// const HeroGeometry = dynamic(() => import("@/frontend/components/3d/HeroGeometry").then(mod => mod.HeroGeometry), { ssr: false });

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'HomePage' });
  return {
    title: t('title'),
    description: t('description')
  };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { skills, projects } = await getPublicData(locale);
  const heroConfig = await getSiteConfig('hero');

  const t = await getTranslations({ locale, namespace: 'HomePage' });
  const tCommon = await getTranslations({ locale, namespace: 'Navigation' });

  // Fallback precedence: DB (localized) -> DB (en) -> i18n file
  const heroTitle = heroConfig?.content?.title?.[locale] || heroConfig?.content?.title?.['en'] || t('title');
  const heroSubtitle = heroConfig?.content?.subtitle?.[locale] || heroConfig?.content?.subtitle?.['en'] || t('description');

  return (
    <main className="flex min-h-screen flex-col items-center">
      <Navbar />

      {/* Hero Section */}
      <section id="about" className="w-full relative min-h-[60vh] flex flex-col justify-center overflow-hidden">
        <Hero3DContainer />
        {/* <HeroGeometry /> */}
        {/* Abstract Background Element (optional) */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background opacity-70"></div>

        {/* No local bg here, using global */}
        <div className="relative py-24 md:py-32 flex flex-col items-center text-center px-4 max-w-5xl mx-auto z-10 space-y-8">
          <h1 className={`text-5xl md:text-7xl font-extrabold ${locale === 'ar' ? 'leading-relaxed pb-4' : 'tracking-tight'} bg-clip-text text-transparent bg-gradient-to-br from-foreground via-foreground/80 to-primary/50 mb-2 drop-shadow-sm animate-in fade-in slide-in-from-bottom-6 duration-1000`}>
            {heroTitle}
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground/80 max-w-3xl leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            {heroSubtitle}
          </p>
          <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
            {/* Action buttons could go here if prompted, keeping clean for now */}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <ServicesSection locale={locale} />

      {/* Projects Section */}
      <section id="projects" className="w-full py-12 md:py-24 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">{tCommon('projects')}</h2>
          <div className="flex flex-wrap justify-center gap-8">
            {projects.length === 0 ? (
              <p className="text-center w-full text-muted-foreground">No projects added yet.</p>
            ) : projects.map((project: any) => {
              // Localized Title
              const projectTitle = project.title?.[locale] || project.title?.['en'] || (typeof project.title === 'string' ? project.title : "Project");
              // Localized Description
              const projectDesc = project.description?.[locale] || project.description?.['en'] || (typeof project.description === 'string' ? project.description : "No description");
              const projectSlug = project.slug || project._id;

              return (
                <SpotlightCard key={project._id} className="flex flex-col h-full w-full md:w-[22rem] lg:w-[24rem] group border border-neutral-200 dark:border-neutral-800">
                  <Link href={`/${locale}/projects/${projectSlug}`} className="block">
                    <div className="relative aspect-video w-full overflow-hidden bg-neutral-900">
                      {/* Project Image */}
                      {project.image ? (
                        <img
                          src={project.image}
                          alt={projectTitle}
                          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-neutral-700 font-mono">
                          {projectTitle}
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="p-6 flex flex-col flex-grow">
                    <Link href={`/${locale}/projects/${projectSlug}`}>
                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{projectTitle}</h3>
                    </Link>
                    <div
                      className="text-muted-foreground mb-4 flex-grow text-sm prose dark:prose-invert max-w-none line-clamp-4"
                      dangerouslySetInnerHTML={{ __html: projectDesc }}
                    />
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.tech_stack.map((tech: string) => (
                        <span key={tech} className="px-2 py-1 bg-neutral-800 rounded text-xs text-neutral-300">
                          {tech}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-4 mt-auto">
                      {project.repo_url && (
                        <a href={project.repo_url} target="_blank" className="flex items-center gap-2 hover:text-primary">
                          <Github size={16} /> Code
                        </a>
                      )}
                      {project.live_url && (
                        <a href={project.live_url} target="_blank" className="flex items-center gap-2 hover:text-primary">
                          <ExternalLink size={16} /> Live
                        </a>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              )
            })}
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="w-full py-12 md:py-24 px-4 bg-neutral-100/50 dark:bg-neutral-950/50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">{tCommon('skills')}</h2>
          <div className="flex flex-wrap justify-center gap-6">
            {skills.length === 0 ? (
              <p className="text-center w-full text-muted-foreground">No skills added yet.</p>
            ) : skills.map((skill: any) => {
              // Localized Name: Try localized object -> legacy string
              const skillName = skill.name?.[locale] || skill.name?.['en'] || (typeof skill.name === 'string' ? skill.name : "Skill");

              // Localized Description
              const skillDesc = skill.description?.[locale] || skill.description?.['en'] || (typeof skill.description === 'string' ? skill.description : null);

              return (
                <SpotlightCard key={skill._id} className="p-3 flex flex-col items-center justify-center text-center w-32 md:w-36 bg-white/40 dark:bg-neutral-900/40 backdrop-blur-md border-neutral-200 dark:border-neutral-800 hover:border-indigo-500/50 transition-all duration-300">
                  <div className="relative mx-auto w-12 h-12 flex items-center justify-center bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden mb-3 shadow-md group-hover:scale-110 transition-transform duration-300 ring-2 ring-neutral-200 dark:ring-neutral-700/50">
                    {skill.image ? (
                      <img src={skill.image} alt={skillName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-xl font-bold text-neutral-500">{skillName.substring(0, 2)}</div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm leading-tight">{skillName}</h3>
                    {skillDesc ? (
                      <div
                        className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1 prose-sm dark:prose-invert"
                        dangerouslySetInnerHTML={{ __html: skillDesc }}
                      />
                    ) : null}
                  </div>
                  <div className="w-full bg-neutral-800 h-0.5 rounded-full overflow-hidden mt-2">
                    <div className="bg-primary h-full" style={{ width: `${skill.proficiency}%` }} />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{skill.proficiency}%</span>
                </SpotlightCard>
              )
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="w-full py-12 md:py-24 px-4">
        <div className="container mx-auto flex flex-col items-center">
          <ContactForm />
        </div>
      </section>

      <Footer />
      <CookieConsent />
    </main>
  );
}
