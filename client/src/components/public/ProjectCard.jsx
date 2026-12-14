import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Badge } from '../common/Badge.jsx';
import { getOptimizedImageUrl } from '../../utils/cloudinary.js';

export function ProjectCard({ project }) {
  const optimizedCover = getOptimizedImageUrl(project.coverImage, {
    width: 800,
    height: 480,
    crop: 'fill'
  });

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/90 shadow-card hover:shadow-elevated transition-all duration-300 overflow-hidden flex flex-col">
      {/* Cover Image Container */}
      <Link 
        to={`/work/${project.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={optimizedCover}
          alt={`Screenshot of ${project.title}`}
          loading="lazy"
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-ink-900/10 group-hover:bg-transparent transition-colors" />
      </Link>

      {/* Content */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
        <div>
          {/* Tech Badges */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {project.technologies?.slice(0, 4).map((tech) => (
              <Badge key={tech} variant="tech" size="xs">
                {tech}
              </Badge>
            ))}
            {project.technologies?.length > 4 && (
              <Badge variant="default" size="xs">
                +{project.technologies.length - 4}
              </Badge>
            )}
          </div>

          {/* Project Title */}
          <h3 className="text-xl font-bold text-ink-900 group-hover:text-brand-blue transition-colors mb-2">
            <Link to={`/work/${project.slug}`} className="focus:outline-none focus:underline">
              {project.title}
            </Link>
          </h3>

          {/* Short Description */}
          <p className="text-sm text-surface-muted leading-relaxed line-clamp-3 mb-6">
            {project.shortDescription}
          </p>
        </div>

        {/* Read Case Study Link */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Link
            to={`/work/${project.slug}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-brand-blue group-hover:text-blue-700 transition-colors"
          >
            <span>Read case study</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
          {project.featured && (
            <span className="text-[11px] font-bold text-brand-orange uppercase tracking-wider bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
              Featured
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
