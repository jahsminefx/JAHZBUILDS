import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  Clock, 
  Laptop, 
  Wifi, 
  BookOpen, 
  Users, 
  Video, 
  ShieldCheck, 
  Globe, 
  Layout, 
  Terminal, 
  ChevronDown, 
  ChevronUp, 
  Rocket, 
  Code2, 
  Wrench, 
  FileCode, 
  Check, 
  HelpCircle,
  ExternalLink,
  Zap,
  FolderGit2
} from 'lucide-react';
import { IoLogoGithub } from 'react-icons/io5';
import { Container } from '../../components/common/Container.jsx';
import { SectionHeading } from '../../components/common/SectionHeading.jsx';
import { Button } from '../../components/common/Button.jsx';
import { SEO } from '../../components/common/SEO.jsx';
import { TrainingWaitlistForm } from '../../components/public/TrainingWaitlistForm.jsx';
import { useSiteSettings } from '../../hooks/useSettings.js';

export function TrainingPage() {
  const { data: settings } = useSiteSettings();
  const portraitUrl = settings?.about_portrait_url || '';
  const portraitPosition = settings?.about_portrait_position || 'center';

  // Curriculum accordion state
  const [openWeek, setOpenWeek] = useState(1);
  // FAQ accordion state
  const [openFaq, setOpenFaq] = useState(0);

  const outcomes = [
    {
      icon: Globe,
      title: 'A personal portfolio website',
      description: 'A fast, responsive, and beautifully styled showcase for your background, projects, and online presence that you can link on your resume and socials.'
    },
    {
      icon: Layout,
      title: 'A business landing page',
      description: 'A high-conversion commercial page with modern layout, value proposition sections, interactive call-to-actions, and working inquiry forms.'
    },
    {
      icon: IoLogoGithub,
      isCustomIcon: true,
      title: 'A GitHub profile with real projects',
      description: 'Clean repositories with readable commits, well-structured branch management, and clear README documentation showing how your code was constructed.'
    },
    {
      icon: Rocket,
      title: 'A deployed website you can share',
      description: 'Production builds hosted on modern web platforms with fast CDN distribution, custom domains, and mobile optimization so anyone can visit your work.'
    }
  ];

  const differentiators = [
    {
      icon: Code2,
      badge: 'Context-Aware AI',
      title: 'Prompting with context, not guesswork',
      description: 'Learn how to feed LLMs exact file structures, design constraints, and schema rules so you receive production-ready code instead of disjointed fragments.'
    },
    {
      icon: Terminal,
      badge: 'Code Literacy',
      title: 'Reading and understanding the code',
      description: 'Demystify HTML, CSS, JavaScript, and React components. When AI outputs code, you’ll understand what every block does and how it interacts with your system.'
    },
    {
      icon: Wrench,
      badge: 'Debugging Mastery',
      title: 'Troubleshooting errors independently',
      description: 'The real test of a developer is what happens when the terminal turns red. We teach systematic debugging: inspecting browser DevTools, reading stack traces, and fixing issues.'
    },
    {
      icon: FolderGit2,
      badge: 'Production Foundations',
      title: 'Version control and real deployment',
      description: 'Master Git commits, branch workflows, and deployment pipelines. You graduate with real development habits, not just temporary chat prompts.'
    }
  ];

  const curriculum = [
    {
      week: 1,
      title: 'AI tools, prompting, project planning, and setup',
      summary: 'Set up your professional development environment, understand LLM capabilities and limits, and draft your first technical project brief.',
      topics: [
        'Installing VS Code, Node.js, and essential extensions',
        'Understanding how coding LLMs think: context windows, tokens, and instructions',
        'Structuring project requirements and component breakdowns before asking for code',
        'Prompting patterns for UI layout, state logic, and code explanation'
      ],
      outcome: 'Configured local development workspace and a complete project blueprint.'
    },
    {
      week: 2,
      title: 'HTML, CSS, layout, and responsive design',
      summary: 'Master semantic web markup, modern CSS layouts with Flexbox and Grid, and mobile-first responsive architecture.',
      topics: [
        'Semantic HTML5 structure and web accessibility essentials',
        'CSS Flexbox and Grid for bulletproof multi-column layouts',
        'Utility-first styling with modern CSS and Tailwind',
        'Mobile-first responsive design and cross-device testing'
      ],
      outcome: 'A fully responsive personal portfolio layout ready for dynamic content.'
    },
    {
      week: 3,
      title: 'JavaScript fundamentals and debugging',
      summary: 'Build core programming confidence with modern JavaScript, DOM manipulation, event handling, and browser debugging tools.',
      topics: [
        'Variables, functions, arrays, objects, and asynchronous patterns',
        'Interactivity: event listeners, DOM updates, and form inputs',
        'Inspecting the browser DevTools console, network tab, and debugger',
        'Diagnosing syntax errors, runtime bugs, and AI code inconsistencies'
      ],
      outcome: 'Interactive UI components with confident error troubleshooting.'
    },
    {
      week: 4,
      title: 'React, Vite, components, and state',
      summary: 'Transition from vanilla scripts to modern component architecture with React and blazing-fast Vite tooling.',
      topics: [
        'Why modern teams use React: component reusability and declarative UI',
        'Project scaffolding and asset bundling with Vite',
        'Props, JSX, and managing interactive UI state with useState',
        'Organizing files, folders, and shared components cleanly'
      ],
      outcome: 'A dynamic, component-driven web application with reactive state.'
    },
    {
      week: 5,
      title: 'APIs, GitHub, deployment, and backend foundations',
      summary: 'Connect your interface to real-world data, manage code with Git version control, and publish your project to the live web.',
      topics: [
        'Fetching and displaying live data from public REST APIs',
        'Git version control: repository creation, commits, and GitHub syncing',
        'Connecting GitHub repositories to hosting platforms (Vercel / Netlify)',
        'Environment variables, production builds, and custom domain setup'
      ],
      outcome: 'A live, publicly accessible website backed by a GitHub repository.'
    },
    {
      week: 6,
      title: 'Final-project polish, feedback, and demo day',
      summary: 'Refine your flagship project with performance tuning, SEO metadata, constructive peer review, and a live cohort demonstration.',
      topics: [
        'Performance audits, image optimization, and responsive polish',
        'Essential SEO meta tags, Open Graph cards, and favicon setup',
        'Receiving code review and conducting deliberate refactoring',
        'Live cohort demo day: presenting your website and workflow'
      ],
      outcome: 'A polished, production-grade website and recorded demo presentation.'
    }
  ];

  const formatFeatures = [
    {
      icon: Video,
      title: 'Two live 90-minute classes per week',
      description: 'Interactive sessions combining concept walkthroughs, live coding demonstrations, and real-time guided exercises.'
    },
    {
      icon: Wrench,
      title: 'Weekly optional build clinic',
      description: 'Open office hours dedicated to troubleshooting code errors, reviewing pull requests, and unblocking your builds.'
    },
    {
      icon: Code2,
      title: 'Project-based practice',
      description: 'Hands-on assignments that build directly toward your portfolio projects rather than abstract, forgettable exercises.'
    },
    {
      icon: Clock,
      title: 'Session recordings for enrolled students',
      description: 'Revisit any lesson with high-definition video recordings, timestamped chapters, and shared code repository links.'
    },
    {
      icon: Users,
      title: 'Supportive learner community',
      description: 'A focused discussion channel where you can ask questions, share project milestones, and collaborate with peers.'
    },
    {
      icon: Rocket,
      title: 'Final project & demo day',
      description: 'Present your completed web application, receive tailored feedback from the instructor, and celebrate your launch.'
    }
  ];

  const audienceProfiles = [
    {
      title: 'Students exploring technology',
      description: 'Build practical, job-ready project experience that complements your academic study and gives you tangible work to showcase.'
    },
    {
      title: 'Beginners seeking hands-on guidance',
      description: 'Start from fundamental principles without feeling overwhelmed, guided step-by-step through modern development.'
    },
    {
      title: 'Entrepreneurs & creators',
      description: 'Gain the technical literacy needed to build your own landing pages, test MVP ideas quickly, and converse intelligently with developers.'
    },
    {
      title: 'AI tool users hitting blockers',
      description: 'Anyone who can prompt code but gets frustrated when dependencies fail, layouts break on mobile, or deployments throw errors.'
    }
  ];

  const faqs = [
    {
      question: 'Do I need previous coding experience to join?',
      answer: 'No previous professional coding experience is required. The curriculum is specifically structured for students and beginners, beginning with foundational web building blocks (HTML & CSS) before introducing modern frameworks, debugging techniques, and AI-assisted workflows.'
    },
    {
      question: 'Is this training only about writing AI prompts?',
      answer: 'Not at all. While you will master productive AI workflows and prompt engineering, the primary focus is understanding real web engineering: semantic HTML, modern CSS, JavaScript, React components, Git version control, and live deployment. You learn how the code works and how to fix it when things break, rather than copying and pasting blindly.'
    },
    {
      question: 'What if I miss a live session?',
      answer: 'All live classes and build clinics are recorded and uploaded to the student repository within 24 hours. You can watch the replays at your own pace, access the sample code, and ask questions during the weekly build clinics or in the community channel.'
    },
    {
      question: 'What specific projects will I build during the 6 weeks?',
      answer: 'You will build at least two complete web applications: a personal portfolio website and a commercial business landing page. Additionally, you will create a well-documented GitHub profile and deploy your projects to real production URLs on modern hosting platforms.'
    },
    {
      question: 'What equipment and software do I need to participate?',
      answer: 'You only need a working computer or laptop (Windows, macOS, or Linux) with a stable internet connection. All the software tools we use—including VS Code, Node.js, Git, GitHub, and deployment providers—are free. We will guide you through installing everything in Week 1.'
    },
    {
      question: 'When does the first cohort begin, and what are the fees?',
      answer: 'Enrolment for the first cohort is currently opening on a waitlist basis. Waitlist members will receive early-bird access to schedule choices, cohort calendar dates, and registration details 48 hours before general public announcements. Joining the waitlist carries no financial obligation.'
    }
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <SEO
        title="JahzBuilds Academy — Live Online Web Training"
        description="Build real websites with AI without skipping the foundations. A practical 6-week live programme for students, beginners, and creators."
        canonical="https://jahzbuilds.com/training"
        image="https://jahzbuilds.com/og-training.png"
        imageAlt="JahzBuilds Academy — Live Online AI Web Training"
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Course',
              name: 'JahzBuilds Academy — Build Real Websites with AI',
              description: 'A practical 6-week live online programme teaching AI-assisted web development alongside HTML, CSS, JavaScript, React, Git, and deployment fundamentals.',
              url: 'https://jahzbuilds.com/training',
              provider: {
                '@type': 'Organization',
                name: 'JahzBuilds',
                sameAs: 'https://jahzbuilds.com'
              },
              instructor: {
                '@type': 'Person',
                name: 'Jahsmine Aninta',
                url: 'https://jahzbuilds.com/about'
              }
            },
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: faq.answer
                }
              }))
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jahzbuilds.com/' },
                { '@type': 'ListItem', position: 2, name: 'Training', item: 'https://jahzbuilds.com/training' }
              ]
            }
          ]
        }}
      />

      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50/50 border-b border-slate-200/70">
        {/* Subtle grid background */}
        <div 
          className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a08_1px,transparent_1px),linear-gradient(to_bottom,#0f172a08_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"
          aria-hidden="true"
        />

        <Container className="relative">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            
            {/* Eyebrow & Cohort Status Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-brand-blue/20 text-brand-blue text-xs font-bold tracking-wide uppercase shadow-xs">
              <span className="w-2 h-2 rounded-full bg-brand-orange animate-pulse" />
              <span>LIVE ONLINE TRAINING</span>
              <span className="text-slate-300">|</span>
              <span className="text-ink-700 font-semibold lowercase first-letter:uppercase">First cohort · Waitlist open</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-ink-900 tracking-tight leading-[1.12]">
              Build real websites with AI—<br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue via-brand-sky to-brand-blue">
                without skipping the foundations.
              </span>
            </h1>

            {/* Supporting Copy */}
            <p className="text-base sm:text-xl text-surface-muted max-w-2xl mx-auto leading-relaxed">
              Learn a practical AI-assisted development workflow, build projects you can proudly share, and gain the confidence to keep creating after the programme ends.
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Button
                variant="primary"
                size="lg"
                onClick={() => scrollToSection('waitlist')}
                className="w-full sm:w-auto font-bold tracking-wide shadow-md group cursor-pointer"
              >
                Join the waitlist
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={() => scrollToSection('curriculum')}
                className="w-full sm:w-auto font-semibold cursor-pointer"
              >
                Explore the curriculum
              </Button>
            </div>

            {/* Trust Note */}
            <p className="text-xs sm:text-sm text-slate-500 font-medium pt-1">
              ✓ Built for students and beginners. No prior professional experience required.
            </p>

            {/* Journey Visual: Idea -> AI Guidance -> Code -> Live Website */}
            <div className="pt-10 sm:pt-14 max-w-3xl mx-auto">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-elevated">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 text-left flex items-center justify-between">
                  <span>The Academy Workflow Journey</span>
                  <span className="font-mono text-[11px] text-brand-blue lowercase">step-by-step methodology</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-left">
                  {/* Step 1 */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-brand-blue/30 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-blue-100/70 text-brand-blue flex items-center justify-center font-bold text-xs mb-2">
                      01
                    </div>
                    <div className="font-bold text-xs sm:text-sm text-ink-900 mb-1">Idea & Scope</div>
                    <p className="text-[11px] text-surface-muted leading-relaxed">
                      Plan page architecture, user flow, and content requirements before coding.
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-brand-blue/30 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-sky-100 text-brand-sky flex items-center justify-center font-bold text-xs mb-2">
                      02
                    </div>
                    <div className="font-bold text-xs sm:text-sm text-ink-900 mb-1">AI Guidance</div>
                    <p className="text-[11px] text-surface-muted leading-relaxed">
                      Prompt with clear architectural boundaries and exact component constraints.
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-brand-blue/30 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs mb-2">
                      03
                    </div>
                    <div className="font-bold text-xs sm:text-sm text-ink-900 mb-1">Code & Debug</div>
                    <p className="text-[11px] text-surface-muted leading-relaxed">
                      Read, understand, and refine components; diagnose errors using browser DevTools.
                    </p>
                  </div>

                  {/* Step 4 */}
                  <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 hover:border-emerald-300 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs mb-2">
                      04
                    </div>
                    <div className="font-bold text-xs sm:text-sm text-ink-900 mb-1">Live Website</div>
                    <p className="text-[11px] text-surface-muted leading-relaxed">
                      Deploy with Git version control to production URLs you can share worldwide.
                    </p>
                  </div>
                </div>

                {/* Technical Code Strip */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between font-mono text-[11px] text-slate-500 overflow-x-auto">
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-slate-400 ml-1">terminal:</span>
                  </div>
                  <div className="truncate text-ink-700">
                    <span className="text-brand-blue">git</span> commit -m "feat: complete responsive portfolio" && <span className="text-emerald-600">npm run deploy</span>
                  </div>
                  <span className="hidden sm:inline text-emerald-600 font-semibold flex-shrink-0">✓ 100% production ready</span>
                </div>
              </div>
            </div>

          </div>
        </Container>
      </section>

      {/* 2. WHAT LEARNERS WILL BUILD */}
      <section className="py-16 sm:py-24 bg-white">
        <Container>
          <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
              PRACTICAL OUTCOMES
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-ink-900 tracking-tight mt-2">
              Real projects you will launch and share
            </h2>
            <p className="text-surface-muted mt-3 text-sm sm:text-base leading-relaxed">
              No abstract theory or abandoned sandbox exercises. Every module moves you closer to live, functional web platforms you can showcase on your portfolio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {outcomes.map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={idx}
                  className="p-6 sm:p-8 rounded-2xl border border-slate-200/90 bg-white hover:border-brand-blue/30 hover:shadow-card transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center mb-5 group-hover:scale-105 group-hover:bg-brand-blue group-hover:text-white transition-all">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-ink-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-surface-muted text-sm sm:text-base leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. WHAT MAKES THIS DIFFERENT */}
      <section className="py-16 sm:py-24 bg-slate-900 text-white relative overflow-hidden">
        {/* Glow accent */}
        <div 
          className="absolute top-0 right-1/4 w-96 h-96 bg-brand-blue/20 rounded-full blur-3xl pointer-events-none" 
          aria-hidden="true" 
        />
        <div 
          className="absolute bottom-0 left-1/4 w-96 h-96 bg-brand-sky/15 rounded-full blur-3xl pointer-events-none" 
          aria-hidden="true" 
        />

        <Container className="relative">
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-sky">
              THE PHILOSOPHY
            </span>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2 text-white">
              More than prompts. Real building skills.
            </h2>
            <p className="text-slate-300 mt-4 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
              Generating code with AI is easy. Building a maintainable web application that actually works in production requires understanding design, code structure, debugging, version control, and deployment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {differentiators.map((diff, idx) => {
              const Icon = diff.icon;
              return (
                <div
                  key={idx}
                  className="p-6 sm:p-8 rounded-2xl border border-slate-800 bg-slate-800/60 backdrop-blur-xs hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-blue/20 text-brand-sky flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                      {diff.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {diff.title}
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {diff.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Comparison box */}
          <div className="mt-12 max-w-4xl mx-auto p-6 sm:p-8 rounded-2xl border border-slate-800 bg-slate-950/70">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 mb-2">
                  The copy-paste trap
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
                  <li className="flex items-start gap-2">
                    <span className="text-red-400">✕</span> Relying blindly on generated code you cannot read
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400">✕</span> Complete paralysis when a console error appears
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400">✕</span> Fragile local setups that can never be safely deployed
                  </li>
                </ul>
              </div>

              <div className="md:border-l md:border-slate-800 md:pl-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
                  The JahzBuilds Academy standard
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-400">✓</span> Knowing how HTML, CSS, JavaScript & React fit together
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-400">✓</span> Confidently debugging and inspecting errors in DevTools
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-400">✓</span> Managing version control on GitHub and deploying live
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. SIX-WEEK CURRICULUM */}
      <section id="curriculum" className="py-16 sm:py-24 bg-slate-50/70 scroll-mt-20">
        <Container>
          <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
              STEP-BY-STEP SYLLABUS
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-ink-900 tracking-tight mt-2">
              The 6-week curriculum
            </h2>
            <p className="text-surface-muted mt-3 text-sm sm:text-base leading-relaxed">
              Designed to take you from foundational concepts to building, debugging, and deploying production-ready websites.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-3.5">
            {curriculum.map((weekItem) => {
              const isOpen = openWeek === weekItem.week;
              return (
                <div
                  key={weekItem.week}
                  className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenWeek(isOpen ? null : weekItem.week)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-3.5 sm:gap-5">
                      <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0 transition-colors ${
                        isOpen 
                          ? 'bg-brand-blue text-white shadow-xs' 
                          : 'bg-slate-100 text-ink-800'
                      }`}>
                        W{weekItem.week}
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-brand-blue block">
                          Week {weekItem.week}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-ink-900 leading-snug">
                          {weekItem.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex-shrink-0 text-slate-400">
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-brand-blue" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-6 sm:px-6 sm:pb-7 pt-1 border-t border-slate-100 animate-in fade-in duration-200">
                      <p className="text-surface-muted text-xs sm:text-sm leading-relaxed mb-4">
                        {weekItem.summary}
                      </p>

                      <div className="space-y-2 mb-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-ink-800 block">
                          Core Topics Covered:
                        </span>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-ink-700">
                          {weekItem.topics.map((t, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="w-4 h-4 text-brand-blue flex-shrink-0 mt-0.5" />
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-2.5 text-xs sm:text-sm text-brand-blue">
                        <Rocket className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>Practical Milestone:</strong> {weekItem.outcome}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="text-center mt-10">
            <Button
              variant="outline"
              size="md"
              onClick={() => scrollToSection('waitlist')}
              className="cursor-pointer"
            >
              Ready to learn this workflow? Join the waitlist
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </Container>
      </section>

      {/* 5. LEARNING FORMAT */}
      <section className="py-16 sm:py-24 bg-white">
        <Container>
          <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
              HOW WE LEARN
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-ink-900 tracking-tight mt-2">
              The cohort learning format
            </h2>
            <p className="text-surface-muted mt-3 text-sm sm:text-base leading-relaxed">
              Structured to give you live guidance, direct troubleshooting, and the flexibility to catch up around your existing commitments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {formatFeatures.map((fmt, idx) => {
              const Icon = fmt.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-card transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-ink-900 mb-2">
                    {fmt.title}
                  </h3>
                  <p className="text-surface-muted text-xs sm:text-sm leading-relaxed">
                    {fmt.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 6. WHO THIS IS FOR & WHAT YOU NEED */}
      <section className="py-16 sm:py-24 bg-slate-50/70 border-y border-slate-200/70">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start max-w-6xl mx-auto">
            
            {/* Left: Audience Profiles */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                  AUDIENCE FIT
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight mt-2">
                  Who this training is designed for
                </h2>
                <p className="text-surface-muted mt-2 text-sm sm:text-base leading-relaxed">
                  Whether you are starting from complete scratch or want to bridge the gap between AI generation and real engineering.
                </p>
              </div>

              <div className="space-y-4">
                {audienceProfiles.map((aud, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-xl border border-slate-200 bg-white flex items-start gap-3.5 shadow-xs"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-ink-900">
                        {aud.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-surface-muted mt-1 leading-relaxed">
                        {aud.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: What You Need Card */}
            <div className="lg:col-span-5">
              <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 bg-white shadow-elevated">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Prerequisites
                </span>
                <h3 className="text-xl font-extrabold text-ink-900 mb-4">
                  What you need to participate
                </h3>

                <div className="space-y-4 text-xs sm:text-sm text-ink-800 mb-6">
                  <div className="flex items-start gap-3">
                    <Laptop className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">A laptop or desktop computer:</span>
                      <p className="text-surface-muted text-xs mt-0.5">Windows, macOS, or Linux. (Mobile phones/tablets are not suitable for development practice).</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Wifi className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Stable internet connection:</span>
                      <p className="text-surface-muted text-xs mt-0.5">Capable of streaming live 90-minute class sessions and downloading developer packages.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Commitment to practice:</span>
                      <p className="text-surface-muted text-xs mt-0.5">3-4 hours per week outside class to build your assignments and apply the workflow.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-brand-blue flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Curiosity and open mindset:</span>
                      <p className="text-surface-muted text-xs mt-0.5">Eagerness to experiment, ask questions when stuck, and learn by doing.</p>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-surface-muted text-center">
                  <strong>Zero coding credentials required.</strong> We start from the absolute ground up.
                </div>
              </div>
            </div>

          </div>
        </Container>
      </section>

      {/* 7. INSTRUCTOR SECTION */}
      <section className="py-16 sm:py-24 bg-white">
        <Container>
          <div className="max-w-4xl mx-auto rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 p-8 sm:p-12 shadow-card">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
              
              {/* Photo Frame */}
              <div className="md:col-span-5 max-w-xs mx-auto md:max-w-none w-full">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-md group">
                  {portraitUrl ? (
                    <>
                      <img
                        src={portraitUrl}
                        alt="Jahsmine Aninta, instructor and founder of JahzBuilds."
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        style={{ objectPosition: portraitPosition }}
                        loading="lazy"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-300 p-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-brand-blue/20 text-brand-sky flex items-center justify-center font-bold text-xl mb-3">
                        JA
                      </div>
                      <span className="font-bold text-white text-sm">Jahsmine Aninta</span>
                      <span className="text-xs text-slate-400 mt-1">Lead Engineer & Instructor</span>
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-slate-900/95 border border-slate-700/80 text-white backdrop-blur-md">
                    <div className="text-xs font-bold leading-tight">Jahsmine Aninta</div>
                    <div className="text-[11px] text-brand-sky font-medium">Founder & Engineer, JahzBuilds</div>
                  </div>
                </div>
              </div>

              {/* Bio & Philosophy */}
              <div className="md:col-span-7 space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
                  YOUR INSTRUCTOR
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-900 tracking-tight">
                  Learn directly from an active engineer
                </h2>
                <p className="text-surface-muted text-sm sm:text-base leading-relaxed">
                  Jahz is the engineer behind JahzBuilds, focused on building modern, fast, commercially useful digital platforms.
                </p>
                <p className="text-surface-muted text-sm sm:text-base leading-relaxed">
                  Rather than teaching obsolete textbook syntax or selling get-rich prompts, this training teaches the exact modern JavaScript, React, and AI-assisted workflows used daily to deliver commercial software.
                </p>
                <div className="pt-2 flex items-center gap-4">
                  <Link
                    to="/about"
                    className="inline-flex items-center text-xs sm:text-sm font-bold text-brand-blue hover:text-blue-700 transition-colors group"
                  >
                    Read Jahz’s background & engineering philosophy
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </Container>
      </section>

      {/* 8. FAQ SECTION */}
      <section className="py-16 sm:py-24 bg-slate-50/70 border-t border-slate-200/70">
        <Container>
          <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-blue">
              COMMON QUESTIONS
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-ink-900 tracking-tight mt-2">
              Frequently Asked Questions
            </h2>
            <p className="text-surface-muted mt-3 text-sm sm:text-base leading-relaxed">
              Everything you need to know about the format, curriculum, and waitlist application.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm sm:text-base font-bold text-ink-900 leading-snug">
                      {faq.question}
                    </span>
                    <span className="flex-shrink-0 text-slate-400">
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-brand-blue" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-6 sm:px-6 sm:pb-7 text-xs sm:text-sm text-surface-muted leading-relaxed border-t border-slate-100 pt-3 animate-in fade-in duration-200">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 9. WAITLIST SECTION & FORM */}
      <section id="waitlist" className="py-16 sm:py-24 bg-white scroll-mt-20">
        <Container>
          <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-brand-orange/20 text-brand-orange text-xs font-bold tracking-wide uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Cohort 1 Waitlist
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-ink-900 tracking-tight">
              Be first to hear when enrolment opens.
            </h2>
            <p className="text-surface-muted mt-3 text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
              Waitlist members receive first access to next cohort dates, schedule details, and early-bird notifications before general public announcements.
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <TrainingWaitlistForm />
          </div>
        </Container>
      </section>
    </>
  );
}
