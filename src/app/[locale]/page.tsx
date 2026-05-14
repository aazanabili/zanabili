import { getPublicData } from "@/backend/actions/home";
import { getSiteConfig } from "@/backend/actions/site-config";
import { ContactForm } from "@/frontend/components/ContactForm";
import { NavbarContainer } from "@/frontend/components/NavbarContainer";
import { Footer } from "@/frontend/components/Footer";
import { SpotlightCard } from "@/frontend/components/SpotlightCard";
import { CookieConsent } from "@/frontend/components/CookieConsent";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { HeroHeader } from "@/frontend/components/HeroHeader";
import { ContactInfoCard } from "@/frontend/components/ContactInfoCard";

import { SocialProof } from "@/frontend/components/SocialProof";
import { TestimonialsSection } from "@/frontend/components/TestimonialsSection";
import { getTestimonials } from "@/backend/actions/testimonials";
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
  const { skills } = await getPublicData(locale);
  const heroConfig = await getSiteConfig('hero');
  const socialProofConfig = await getSiteConfig('social_proof');
  const testimonials = await getTestimonials({ publishedOnly: true }).catch(() => []);

  const t = await getTranslations({ locale, namespace: 'HomePage' });
  const tCommon = await getTranslations({ locale, namespace: 'Navigation' });

  // Fallback precedence: DB (localized) -> DB (en) -> i18n file
  const heroTitle = heroConfig?.content?.title?.[locale] || heroConfig?.content?.title?.['en'] || t('title');
  const heroSubtitle = heroConfig?.content?.subtitle?.[locale] || heroConfig?.content?.subtitle?.['en'] || t('description');
  const availabilityStatus = (heroConfig?.content?.availabilityStatus as 'available' | 'busy' | 'limited') || 'available';

  // Social Proof stats — configurable from admin via SiteConfig('social_proof'), with sensible defaults
  const spContent = socialProofConfig?.content || {};
  const socialProofStats = [
    {
      value: Number(spContent.yearsExperience ?? 5),
      suffix: "+",
      label: locale === 'ar' ? 'سنوات خبرة' : locale === 'de' ? 'Jahre Erfahrung' : 'Years of Experience',
    },
    {
      value: Number(spContent.projectsCompleted ?? 30),
      suffix: "+",
      label: locale === 'ar' ? 'مشروع مكتمل' : locale === 'de' ? 'Projekte abgeschlossen' : 'Projects Completed',
    },
    {
      value: Number(spContent.clientSatisfaction ?? 98),
      suffix: "%",
      label: locale === 'ar' ? 'رضا العملاء' : locale === 'de' ? 'Kundenzufriedenheit' : 'Client Satisfaction',
    },
  ];

  return (
    <main className="flex min-h-screen flex-col items-center">
      <NavbarContainer />

      {/* Hero Section */}
      <section id="about" className="w-full relative min-h-[80vh] flex flex-col justify-center items-center overflow-hidden pt-24 md:pt-32">
        {/* Abstract Light Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/20 blur-[120px] rounded-full -z-10 opacity-30 animate-pulse"></div>

        <div className="relative py-24 md:py-32 flex flex-col items-center text-center px-6 max-w-7xl mx-auto z-10 space-y-12">
          <HeroHeader
            title={heroTitle}
            subtitle={heroSubtitle}
            availabilityStatus={availabilityStatus}
          />
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce text-gray-500">
          <ArrowRight className="rotate-90" />
        </div>
      </section>

      {/* Social Proof Section */}
      <SocialProof stats={socialProofStats} />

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
                      <Image src={skill.image} alt={skillName} width={64} height={64} className="w-full h-full object-cover" />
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



      {/* Testimonials Section */}
      {testimonials.length > 0 && (
        <TestimonialsSection testimonials={testimonials} locale={locale} />
      )}

      {/* Contact Section */}
      <section id="contact" className="w-full py-12 md:py-24 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">{tCommon('contact')}</h2>
          <div className="flex flex-col md:flex-row gap-8 justify-center items-start">
            <ContactInfoCard />
            <ContactForm />
          </div>
        </div>
      </section>

      <Footer />
      <CookieConsent />
    </main>
  );
}
