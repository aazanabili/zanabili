# Graph Report - .  (2026-06-16)

## Corpus Check
- 198 files · ~126,814 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 753 nodes · 1733 edges · 50 communities (39 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 40 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Admin UI Components|Admin UI Components]]
- [[_COMMUNITY_Server Actions & Backend|Server Actions & Backend]]
- [[_COMMUNITY_NPM Dependencies|NPM Dependencies]]
- [[_COMMUNITY_Admin Editor Forms & Managers|Admin Editor Forms & Managers]]
- [[_COMMUNITY_Homepage Shell & Layout|Homepage Shell & Layout]]
- [[_COMMUNITY_Project Dialogs & Forms|Project Dialogs & Forms]]
- [[_COMMUNITY_Static Assets & Concepts|Static Assets & Concepts]]
- [[_COMMUNITY_Blog & Project Detail Pages|Blog & Project Detail Pages]]
- [[_COMMUNITY_Contact Form & Email System|Contact Form & Email System]]
- [[_COMMUNITY_TypeScript Configuration|TypeScript Configuration]]
- [[_COMMUNITY_shadcnui Component Registry|shadcn/ui Component Registry]]
- [[_COMMUNITY_About Personal Details & Services|About Personal Details & Services]]
- [[_COMMUNITY_3D Background & Admin Layout|3D Background & Admin Layout]]
- [[_COMMUNITY_About Page Route|About Page Route]]
- [[_COMMUNITY_Design System & Architecture Docs|Design System & Architecture Docs]]
- [[_COMMUNITY_Blog Posts API & Messages|Blog Posts API & Messages]]
- [[_COMMUNITY_Session & Navigation|Session & Navigation]]
- [[_COMMUNITY_Dev Dependencies|Dev Dependencies]]
- [[_COMMUNITY_Services Section & Spotlight Cards|Services Section & Spotlight Cards]]
- [[_COMMUNITY_SEO Analysis Script|SEO Analysis Script]]
- [[_COMMUNITY_Blog Card Components|Blog Card Components]]
- [[_COMMUNITY_Contact Info Card|Contact Info Card]]
- [[_COMMUNITY_Translation Scripts|Translation Scripts]]
- [[_COMMUNITY_Package.json Core Config|Package.json Core Config]]
- [[_COMMUNITY_Error Boundary|Error Boundary]]
- [[_COMMUNITY_Project CTA & Projects Page|Project CTA & Projects Page]]
- [[_COMMUNITY_Service Catalog Models|Service Catalog Models]]
- [[_COMMUNITY_Deploy Script|Deploy Script]]
- [[_COMMUNITY_Tech Stack 3D Visualization|Tech Stack 3D Visualization]]
- [[_COMMUNITY_Architecture Overview Docs|Architecture Overview Docs]]
- [[_COMMUNITY_i18n & Localization System|i18n & Localization System]]
- [[_COMMUNITY_Hero 3D Container|Hero 3D Container]]
- [[_COMMUNITY_Philosophy 3D Container|Philosophy 3D Container]]
- [[_COMMUNITY_TechStack 3D Container|TechStack 3D Container]]
- [[_COMMUNITY_Docker Deployment|Docker Deployment]]
- [[_COMMUNITY_JWT Authentication|JWT Authentication]]
- [[_COMMUNITY_Service Model|Service Model]]
- [[_COMMUNITY_Next.js Configuration|Next.js Configuration]]
- [[_COMMUNITY_Design Color Tokens|Design Color Tokens]]
- [[_COMMUNITY_ESLint Configuration|ESLint Configuration]]
- [[_COMMUNITY_PostCSS Configuration|PostCSS Configuration]]
- [[_COMMUNITY_PRD API Endpoints|PRD API Endpoints]]
- [[_COMMUNITY_File Type SVG Icon|File Type SVG Icon]]

## God Nodes (most connected - your core abstractions)
1. `cn()` - 68 edges
2. `dbConnect()` - 58 edges
3. `requireAuth()` - 42 edges
4. `Button()` - 42 edges
5. `translateLocalizedField()` - 23 edges
6. `Input()` - 21 edges
7. `getSiteConfig()` - 20 edges
8. `Card()` - 18 edges
9. `CardHeader()` - 18 edges
10. `CardTitle()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `i18n System (en/ar/de, next-intl)` --semantically_similar_to--> `Localization System (en/ar/de, next-intl, RTL, AI fallback)`  [INFERRED] [semantically similar]
  AGENTS.md → prd.md
- `Globe/earth icon SVG (i18n locale selector)` --conceptually_related_to--> `i18n System (en/ar/de, next-intl)`  [INFERRED]
  public/globe.svg → AGENTS.md
- `JWT Auth with jose (HS256, 1-day, HTTP-only cookie)` --semantically_similar_to--> `Authentication Flow (password-only, JWT HS256, 1-day, HTTP-only cookie)`  [INFERRED] [semantically similar]
  AGENTS.md → prd.md
- `Next.js / Vercel logo SVG` --conceptually_related_to--> `Technology Stack (Next.js 16, React 19, TypeScript, MongoDB, Tailwind v4)`  [INFERRED]
  public/next.svg → prd.md
- `Core Web Vitals (FCP 0.5s, LCP 2.0s, TBT 50ms, CLS 0, SI 1.3s)` --conceptually_related_to--> `Public Website Features (hero, services, projects, skills, blog, contact, 3D)`  [INFERRED]
  zanabili.dev_20260606_145852_report.md → prd.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Design System Named Rules (One Accent, Glass-Only Depth, One-Family, Signal-Only Shadow)** — design_one_accent_rule, design_glass_only_depth_rule, design_one_family_rule, design_signal_only_shadow_rule [EXTRACTED 1.00]
- **MongoDB Mongoose Data Models (Project, Skill, BlogPost, Service, SiteConfig, ContactLog)** — prd_database_models, prd_public_features, prd_admin_dashboard, agents_server_actions_pattern [INFERRED 0.85]
- **Docker-Based Deployment System (multi-stage build, docker compose, deploy.sh, volumes, healthchecks)** — agents_docker_deployment, docker_compose_services, readme_deploy_script [EXTRACTED 1.00]

## Communities (50 total, 11 thin omitted)

### Community 0 - "Admin UI Components"
Cohesion: 0.05
Nodes (73): TimelineItem(), TimelineItemProps, SectionWrapper(), SectionWrapperProps, AdminDashboardClientProps, BlogManager(), BlogManagerProps, SortOption (+65 more)

### Community 1 - "Server Actions & Backend"
Cohesion: 0.06
Nodes (74): translateFieldAction(), changeAdminPassword(), loginAdmin(), logoutAdmin(), exportBackup(), restoreBackup(), createPost(), deletePost() (+66 more)

### Community 2 - "NPM Dependencies"
Cohesion: 0.03
Nodes (69): dependencies, bcryptjs, class-variance-authority, clsx, date-fns, @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities (+61 more)

### Community 3 - "Admin Editor Forms & Managers"
Cohesion: 0.09
Nodes (37): AboutManager(), uploadImage(), PostEditorDialog(), PostEditorDialogProps, ResizableImageComponent(), ResizeHandle, ResizableYoutubeComponent(), ResizeHandle (+29 more)

### Community 4 - "Homepage Shell & Layout"
Cohesion: 0.09
Nodes (17): getPublicData(), ContactForm, ContactFormContainer(), CookieConsent(), availabilityConfig, HeroHeader(), HeroHeaderProps, SocialProof() (+9 more)

### Community 5 - "Project Dialogs & Forms"
Cohesion: 0.19
Nodes (16): AddProjectDialog(), EditProjectDialog(), ProjectForm(), AddServiceDialog(), EditServiceDialog(), ServiceForm(), AddSkillDialog(), EditSkillDialog() (+8 more)

### Community 6 - "Static Assets & Concepts"
Cohesion: 0.08
Nodes (25): Browser Window UI Element, CMS Uploaded Media Assets, Vercel Deployment Platform, Vercel Logo SVG, Browser Window Icon SVG, Portfolio Upload Image (OIP), Portfolio Upload Image (OIP), Portfolio Upload Image (OIP) (+17 more)

### Community 7 - "Blog & Project Detail Pages"
Cohesion: 0.13
Nodes (18): getPostBySlug(), getProjectBySlug(), backLabel, BlogPostPage(), ctaBtn, ctaHeading, ctaSub, estimateReadingTime() (+10 more)

### Community 8 - "Contact Form & Email System"
Cohesion: 0.16
Nodes (16): sendContactEmail(), ContactLogSchema, IContactLog, FormControl(), FormDescription(), FormField(), FormFieldContext, FormFieldContextValue (+8 more)

### Community 9 - "TypeScript Configuration"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 10 - "shadcn/ui Component Registry"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 11 - "About Personal Details & Services"
Cohesion: 0.18
Nodes (11): PersonalDetails(), PersonalDetailsProps, getCatalogMeta(), getServiceCatalog(), sanitize(), CatalogSection(), CatalogSectionProps, loc() (+3 more)

### Community 12 - "3D Background & Admin Layout"
Cohesion: 0.16
Nodes (10): DynamicThreeBackground(), ThreeBackground, geistMono, geistSans, metadata, ScrollToTop(), ThemeProvider(), cairo (+2 more)

### Community 13 - "About Page Route"
Cohesion: 0.22
Nodes (10): About(), formatContent(), getLoc(), ProfileHero(), ProfileHeroProps, getSiteConfig(), Footer(), LocaleSwitcher() (+2 more)

### Community 14 - "Design System & Architecture Docs"
Cohesion: 0.14
Nodes (16): Server Actions Pattern (mutations in backend/actions), Cairo Typography System (display/headline/title/body/label), The Spec Sheet Design System, The Glass-Only Depth Rule (backdrop-blur, no structural shadow), The One-Family Rule (all public type is Cairo), The Signal-Only Shadow Rule (shadows for state, not structure), Spotlight Cards (mouse-tracking radial gradient overlay), Admin Dashboard (7 tabs: messages, skills, projects, services, blog, about, settings) (+8 more)

### Community 15 - "Blog Posts API & Messages"
Cohesion: 0.23
Nodes (11): getPosts(), deleteMessage(), getMessages(), toggleReadStatus(), getProjects(), getSkills(), getTestimonials(), AdminDashboardClient() (+3 more)

### Community 16 - "Session & Navigation"
Cohesion: 0.23
Nodes (8): decrypt(), key, SessionPayload, { Link, redirect, usePathname, useRouter }, routing, config, intlMiddleware, proxy()

### Community 17 - "Dev Dependencies"
Cohesion: 0.15
Nodes (13): devDependencies, baseline-browser-mapping, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @tailwindcss/typography, tw-animate-css (+5 more)

### Community 18 - "Services Section & Spotlight Cards"
Cohesion: 0.24
Nodes (8): getServices(), ServicesSection(), SpotlightCard(), SpotlightCardProps, IconMap, iconNames, IconPicker(), IconPickerProps

### Community 19 - "SEO Analysis Script"
Cohesion: 0.27
Nodes (11): analyze_with_lighthouse(), ensure_report_dir(), extract_info(), generate_ai_prompt(), main(), print_report(), تحليل موقع باستخدام Lighthouse CLI, توليد أمر AI لتحسين الموقع (+3 more)

### Community 20 - "Blog Card Components"
Cohesion: 0.24
Nodes (8): BlogCard(), BlogCardProps, BlogPost, BlogList(), BlogListProps, Badge(), BadgeProps, badgeVariants

### Community 21 - "Contact Info Card"
Cohesion: 0.29
Nodes (9): buildWhatsAppUrl(), ContactInfoCard(), ContactInfoData, DAY_ORDER, DayKey, DaySchedule, DEFAULT_HOURS, getTodayKey() (+1 more)

### Community 22 - "Translation Scripts"
Cohesion: 0.29
Nodes (9): translateObject(), deepMerge(), envLocalPath, envPath, getMissingKeys(), isObject(), main(), messagesDir (+1 more)

### Community 23 - "Package.json Core Config"
Cohesion: 0.20
Nodes (9): name, private, scripts, build, dev, lint, start, translate:messages (+1 more)

### Community 24 - "Error Boundary"
Cohesion: 0.25
Nodes (3): ErrorBoundary, ErrorBoundaryProps, ErrorBoundaryState

### Community 25 - "Project CTA & Projects Page"
Cohesion: 0.33
Nodes (4): labels, ProjectCTA(), ProjectCTAProps, ProjectsPage()

### Community 26 - "Service Catalog Models"
Cohesion: 0.29
Nodes (6): IServiceCatalog, IServiceCategory, IServiceItem, ServiceCatalogSchema, ServiceCategorySchema, ServiceItemSchema

### Community 27 - "Deploy Script"
Cohesion: 0.60
Nodes (5): error(), info(), success(), warn(), deploy.sh script

### Community 29 - "Architecture Overview Docs"
Cohesion: 0.40
Nodes (5): Next.js 16 App Router Architecture, Three-Layer Source Layout (app/backend/frontend), Technology Stack (Next.js 16, React 19, TypeScript, MongoDB, Tailwind v4), LLM-readable site summary (core pages, tech stack), Next.js / Vercel logo SVG

### Community 30 - "i18n & Localization System"
Cohesion: 0.50
Nodes (4): AI Translation via Google Gemini, i18n System (en/ar/de, next-intl), Localization System (en/ar/de, next-intl, RTL, AI fallback), Globe/earth icon SVG (i18n locale selector)

### Community 38 - "Docker Deployment"
Cohesion: 0.67
Nodes (3): Docker Primary Deployment (multi-stage, standalone output), Docker Compose Services (app + mongodb), deploy.sh (one-command deploy, update, backup, restore)

### Community 39 - "JWT Authentication"
Cohesion: 0.67
Nodes (3): JWT Auth with jose (HS256, 1-day, HTTP-only cookie), Authentication Flow (password-only, JWT HS256, 1-day, HTTP-only cookie), Security Measures (bcrypt, JWT, rate limiting, DOMPurify, security headers)

## Knowledge Gaps
- **282 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+277 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `Admin UI Components` to `Admin Editor Forms & Managers`, `Project Dialogs & Forms`, `Contact Form & Email System`, `Services Section & Spotlight Cards`, `Blog Card Components`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Why does `dbConnect()` connect `Server Actions & Backend` to `Homepage Shell & Layout`, `Blog & Project Detail Pages`, `Contact Form & Email System`, `About Personal Details & Services`, `About Page Route`, `Blog Posts API & Messages`, `Services Section & Spotlight Cards`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Why does `Button()` connect `Admin UI Components` to `Admin Editor Forms & Managers`, `Homepage Shell & Layout`, `Project Dialogs & Forms`, `Blog & Project Detail Pages`, `Contact Form & Email System`, `3D Background & Admin Layout`, `Blog Posts API & Messages`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _291 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin UI Components` be split into smaller, more focused modules?**
  _Cohesion score 0.05307125307125307 - nodes in this community are weakly interconnected._
- **Should `Server Actions & Backend` be split into smaller, more focused modules?**
  _Cohesion score 0.06315789473684211 - nodes in this community are weakly interconnected._
- **Should `NPM Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.028985507246376812 - nodes in this community are weakly interconnected._