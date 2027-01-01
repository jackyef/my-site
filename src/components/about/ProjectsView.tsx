import { ArrowUpRightIcon, GithubIcon } from 'lucide-react';

import {
  MessyCarousel,
  MessyCarouselItem,
} from '@/components/about/MessyCarousel';
import { Card } from '@/components/common/Card';
import { Chip } from '@/components/common/Chip';
import { PageHeader } from '@/components/common/PageHeader';
import RepoList from '@/components/GitHub/repo-list.json';
import { projects } from '@/constants/projects';

export function ProjectsView() {
  return (
    <div className="page-pad">
      {/* h2, not h1: /about renders all four sections at once and
          scrolls between them, so only the bio at the top is the
          page heading. */}
      <PageHeader
        level={2}
        eyebrow="Projects"
        title={
          <>
            Things I&apos;ve <em>built.</em>
          </>
        }
      />

      <MessyCarousel>
        {projects.map((project, i) => (
          <MessyCarouselItem key={project.name} index={i} className="w-[260px]">
            <Card hover className="overflow-hidden">
              <div className="card-preview h-[140px] bg-(--color-surface-hover) overflow-hidden">
                <img
                  src={project.coverImage}
                  alt={project.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="px-[14px] py-[12px] flex flex-col flex-1">
                <div className="text-base font-bold text-(--color-content-primary) mb-1 leading-snug">
                  {project.name}
                </div>
                <div className="text-sm text-(--color-content-tertiary) leading-[1.4] mb-[10px]">
                  {project.description}
                </div>
                <div className="flex gap-2 mt-auto">
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-(--color-accent-text) no-underline font-medium hover:underline"
                  >
                    <ArrowUpRightIcon size={12} aria-hidden="true" />
                    Visit
                  </a>
                  {project.repo && (
                    <a
                      href={project.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-(--color-content-tertiary) no-underline font-medium hover:text-(--color-content-primary)"
                    >
                      <GithubIcon size={12} aria-hidden="true" />
                      Source
                    </a>
                  )}
                </div>
              </div>
            </Card>
          </MessyCarouselItem>
        ))}
      </MessyCarousel>

      {/* OSS */}
      <div className="flex flex-col gap-3">
        {RepoList.map((repo) => (
          <Card
            key={repo.title}
            hover
            className="flex items-start justify-between gap-4 px-[18px] py-4"
          >
            <div className="flex-1">
              <div className="text-base font-bold text-(--color-content-primary) mb-1 font-mono">
                {repo.title}
              </div>
              <div className="text-sm text-(--color-content-tertiary) leading-[1.5] mb-[10px]">
                {repo.description}
              </div>
              <div className="flex flex-wrap gap-[5px]">
                {repo.tags.map((tag) => (
                  <Chip key={tag} size="xs" variant="muted">
                    {tag}
                  </Chip>
                ))}
              </div>
            </div>

            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-(--color-content-tertiary) no-underline font-medium hover:text-(--color-accent-text) shrink-0"
              aria-label={`${repo.title} on GitHub`}
              title="View on GitHub"
            >
              <GithubIcon size={14} aria-hidden="true" />
              <ArrowUpRightIcon size={12} aria-hidden="true" />
            </a>
          </Card>
        ))}
      </div>
    </div>
  );
}
