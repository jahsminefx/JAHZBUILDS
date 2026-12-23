import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ExternalLink, 
  CheckCircle, 
  Layers, 
  AlertTriangle, 
  Cpu, 
  TrendingUp, 
  ArrowUpRight 
} from 'lucide-react';
import { IoLogoGithub } from 'react-icons/io5';
import { Container } from '../../components/common/Container.jsx';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { LoadingSpinner } from '../../components/common/LoadingState.jsx';
import { Modal } from '../../components/common/Modal.jsx';
import { SEO } from '../../components/common/SEO.jsx';
import { useProjectDetail } from '../../hooks/useProjects.js';
import { getOptimizedImageUrl } from '../../utils/cloudinary.js';

export function CaseStudyPage() {
  const { slug } = useParams();
  const { data: project, isLoading, error } = useProjectDetail(slug);
  const [selectedImage, setSelectedImage] = useState(null);

  if (isLoading) {
    return (
      <div className="py-32 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <>
        <SEO title="Case Study Not Found" description="The requested case study could not be found." noindex />
        <Container size="narrow" className="py-24 text-center">
          <h2 className="text-2xl font-bold text-ink-900 mb-3">Case study not found</h2>
          <p className="text-surface-muted mb-8">
            The requested project might have been moved or is currently in draft mode.
          </p>
          <Button to="/work" variant="primary">
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to portfolio
          </Button>
        </Container>
      </>
    );
  }

  const optimizedHero = getOptimizedImageUrl(project.coverImage, {
    width: 1920,
    crop: 'limit'
  });

  const canonicalUrl = `https://jahzbuilds.com/work/${project.slug}`;

  return (
    <>
      <SEO
        title={project.title}
        description={project.shortDescription}
        canonical={canonicalUrl}
        image={project.coverImage}
        imageAlt={`${project.title} case study preview`}
        type="article"
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Article',
              headline: project.title,
              description: project.shortDescription,
              image: project.coverImage,
              url: canonicalUrl,
              mainEntityOfPage: canonicalUrl,
              author: {
                '@type': 'Person',
                name: 'Jahsmine Aninta',
                url: 'https://jahzbuilds.com/about'
              },
              publisher: {
                '@type': 'Organization',
                name: 'JahzBuilds',
                logo: {
                  '@type': 'ImageObject',
                  url: 'https://jahzbuilds.com/JahzBuildslogo.png'
                }
              },
              ...(project.publishedAt ? { datePublished: project.publishedAt } : {}),
              ...(project.updatedAt ? { dateModified: project.updatedAt } : {})
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jahzbuilds.com/' },
                { '@type': 'ListItem', position: 2, name: 'Work', item: 'https://jahzbuilds.com/work' },
                { '@type': 'ListItem', position: 3, name: project.title, item: canonicalUrl }
              ]
            }
          ]
        }}
      />

      <article className="py-12 sm:py-20">
        <Container>
          {/* Back Button */}
          <Link
            to="/work"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-ink-900 transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all projects</span>
          </Link>

          {/* Header Title & Excerpt */}
          <div className="max-w-4xl space-y-4 mb-10">
            <div className="flex flex-wrap gap-2 mb-2">
              {project.technologies?.map((tech) => (
                <Badge key={tech} variant="tech" size="sm">
                  {tech}
                </Badge>
              ))}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink-900 tracking-tight leading-tight">
              {project.title}
            </h1>

            <p className="text-lg sm:text-xl text-surface-muted leading-relaxed">
              {project.shortDescription}
            </p>

            {/* Live Links */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              {project.liveUrl && (
                <Button href={project.liveUrl} variant="primary" size="sm">
                  <span>View Live Deployment</span>
                  <ExternalLink className="w-4 h-4 ml-1" />
                </Button>
              )}
              {project.repositoryUrl && (
                <Button href={project.repositoryUrl} variant="outline" size="sm">
                  <IoLogoGithub className="w-4 h-4 mr-1.5" />
                  <span>Source Code</span>
                </Button>
              )}
            </div>
          </div>

          {/* Cover Hero Banner - Displays full screenshot with natural aspect ratio without cropping */}
          <div 
            className="w-full rounded-2xl overflow-hidden border border-slate-200/90 shadow-elevated mb-16 bg-slate-900/5 cursor-pointer group relative flex items-center justify-center"
            onClick={() => setSelectedImage({ url: project.coverImage, caption: `${project.title} - Cover Preview` })}
            title="Click to expand full size"
          >
            <img
              src={optimizedHero}
              alt={project.title}
              className="w-full h-auto max-h-[85vh] object-contain block mx-auto transition-transform duration-300 group-hover:scale-[1.008]"
            />
            <div className="absolute bottom-3 right-3 px-3 py-1.5 bg-ink-900/80 hover:bg-ink-900 text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 shadow-md backdrop-blur-xs">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Expand full screenshot</span>
            </div>
          </div>

          {/* Structured Case Study Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-5xl">
            {/* Main Content Column */}
            <div className="lg:col-span-8 space-y-12">
              {/* Overview */}
              <section className="space-y-4">
                <div className="flex items-center gap-2.5 text-brand-blue font-bold text-sm uppercase tracking-wider">
                  <Layers className="w-4 h-4" />
                  <span>Project Overview</span>
                </div>
                <div className="prose prose-slate max-w-none text-ink-800 leading-relaxed text-base whitespace-pre-line">
                  {project.overview}
                </div>
              </section>

              {/* Challenge */}
              <section className="space-y-4 pt-8 border-t border-slate-200">
                <div className="flex items-center gap-2.5 text-amber-600 font-bold text-sm uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4" />
                  <span>The Challenge</span>
                </div>
                <div className="prose prose-slate max-w-none text-ink-800 leading-relaxed text-base whitespace-pre-line">
                  {project.challenge}
                </div>
              </section>

              {/* Solution & Architecture */}
              <section className="space-y-4 pt-8 border-t border-slate-200">
                <div className="flex items-center gap-2.5 text-brand-blue font-bold text-sm uppercase tracking-wider">
                  <Cpu className="w-4 h-4" />
                  <span>Architectural Solution</span>
                </div>
                <div className="prose prose-slate max-w-none text-ink-800 leading-relaxed text-base whitespace-pre-line">
                  {project.solution}
                </div>
              </section>

              {/* Outcomes */}
              <section className="space-y-4 pt-8 border-t border-slate-200">
                <div className="flex items-center gap-2.5 text-emerald-600 font-bold text-sm uppercase tracking-wider">
                  <TrendingUp className="w-4 h-4" />
                  <span>Key Outcomes</span>
                </div>
                <div className="p-6 rounded-xl bg-emerald-50/50 border border-emerald-100 text-emerald-950 leading-relaxed text-base whitespace-pre-line">
                  {project.outcome}
                </div>
              </section>

              {/* Gallery Images */}
              {project.images && project.images.length > 0 && (
                <section className="space-y-6 pt-8 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-ink-900">Project Gallery</h3>
                    <span className="text-xs text-slate-400">Click any image to expand</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {project.images.map((img) => (
                      <div
                        key={img.id}
                        onClick={() => setSelectedImage(img)}
                        className="group rounded-xl overflow-hidden border border-slate-200 bg-slate-900/5 cursor-pointer shadow-xs hover:shadow-card transition-all flex flex-col"
                      >
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 flex items-center justify-center">
                          <img
                            src={img.url}
                            alt={img.caption || 'Project visual'}
                            loading="lazy"
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        {img.caption && (
                          <div className="p-3 bg-white text-xs font-medium text-ink-700 border-t border-slate-100">
                            {img.caption}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar Meta Column */}
            <div className="lg:col-span-4 space-y-8">
              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Technologies
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies?.map((tech) => (
                      <Badge key={tech} variant="tech" size="sm">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Scope of Work
                  </h4>
                  <p className="text-sm font-semibold text-ink-900">
                    Full-Stack Engineering & Deployment
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Inquire About This Stack
                  </h4>
                  <Button
                    to={`/contact?service=${encodeURIComponent(project.title)}`}
                    variant="orange"
                    size="sm"
                    className="w-full justify-center"
                  >
                    Start a project like this
                    <ArrowUpRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </article>

      {/* Image Zoom Modal */}
      {selectedImage && (
        <Modal
          isOpen={!!selectedImage}
          onClose={() => setSelectedImage(null)}
          title={selectedImage.caption || 'Project Preview'}
          maxWidth="max-w-4xl"
        >
          <img
            src={selectedImage.url}
            alt={selectedImage.caption || 'Preview'}
            className="w-full rounded-lg max-h-[75vh] object-contain mx-auto"
          />
        </Modal>
      )}
    </>
  );
}
