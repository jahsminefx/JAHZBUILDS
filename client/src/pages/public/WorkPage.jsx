import React, { useState } from 'react';
import { Container } from '../../components/common/Container.jsx';
import { SectionHeading } from '../../components/common/SectionHeading.jsx';
import { ProjectCard } from '../../components/public/ProjectCard.jsx';
import { CardSkeleton } from '../../components/common/LoadingState.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { SEO } from '../../components/common/SEO.jsx';
import { usePublicProjects } from '../../hooks/useProjects.js';

export function WorkPage() {
  const [selectedTech, setSelectedTech] = useState('ALL');
  const { data: projects, isLoading } = usePublicProjects();

  // Extract all unique technologies
  const allTechs = projects 
    ? Array.from(new Set(projects.flatMap(p => p.technologies || [])))
    : [];

  const filteredProjects = projects?.filter(p => {
    if (selectedTech === 'ALL') return true;
    return p.technologies?.includes(selectedTech);
  }) || [];

  return (
    <>
      <SEO
        title="Portfolio & Case Studies"
        description="Explore technical case studies of web applications and custom platforms engineered by Jahsmine Aninta."
        canonical="https://jahzbuilds.com/work"
        schema={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: 'Portfolio & Case Studies — JahzBuilds',
              url: 'https://jahzbuilds.com/work',
              description: 'Selected full-stack engineering projects and case studies by Jahsmine Aninta.'
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://jahzbuilds.com/' },
                { '@type': 'ListItem', position: 2, name: 'Work', item: 'https://jahzbuilds.com/work' }
              ]
            }
          ]
        }}
      />

      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Portfolio"
            title="Selected Engineering Projects"
            description="Deep dives into full-stack architecture, performance optimizations, and real-world system solutions."
          />

          {/* Filter Pills */}
          {allTechs.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-10 pb-4 border-b border-slate-200">
              <button
                onClick={() => setSelectedTech('ALL')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  selectedTech === 'ALL'
                    ? 'bg-brand-blue text-white shadow-xs'
                    : 'bg-white text-ink-700 border border-slate-200 hover:border-slate-300'
                }`}
              >
                All Projects
              </button>
              {allTechs.map((tech) => (
                <button
                  key={tech}
                  onClick={() => setSelectedTech(tech)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    selectedTech === tech
                      ? 'bg-brand-blue text-white shadow-xs'
                      : 'bg-white text-ink-700 border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {tech}
                </button>
              ))}
            </div>
          )}

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))
            ) : (
              <div className="col-span-full">
                <EmptyState
                  title="No projects found"
                  description={`No case studies match the filter "${selectedTech}".`}
                  actionLabel="Show all projects"
                  onAction={() => setSelectedTech('ALL')}
                />
              </div>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
