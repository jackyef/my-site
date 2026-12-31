import { ArrowUpRightIcon, HeadphonesIcon, MapPinIcon } from 'lucide-react';
import { useState } from 'react';

import { Card } from '@/components/common/Card';
import { TextLink } from '@/components/common/TextLink';
import { projects } from '@/constants/projects';

const selected = [
  {
    name: 'Tranquil',
    description: 'Mix ambient sounds for work or rest.',
    Icon: HeadphonesIcon,
  },
  {
    name: 'Kotla',
    description: 'Guess an Indonesian city, one letter at a time.',
    Icon: MapPinIcon,
  },
];

function ProjectCover({ src, Icon }: { src: string; Icon: typeof MapPinIcon }) {
  const [error, setError] = useState(false);
  return (
    <div className="aspect-[2/1] relative grid place-items-center overflow-hidden bg-(--color-bg-active) text-(--color-accent-text)">
      <Icon size={42} strokeWidth={1.25} aria-hidden />
      {!error && (
        <img
          src={src}
          alt=""
          loading="lazy"
          width={600}
          height={300}
          onError={() => setError(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}

export function SelectedProjects() {
  return (
    <section aria-labelledby="selected-projects" className="latest-pad">
      <div className="flex items-center justify-between gap-2 mb-2">
        <h2 id="selected-projects" className="eyebrow">
          Selected projects
        </h2>
        <TextLink
          standalone
          href="/about#projects"
          className="inline-flex min-h-11 items-center text-[13px]"
        >
          All projects →
        </TextLink>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {selected.map(({ name, description, Icon }) => {
          const project = projects.find((item) => item.name === name);
          if (!project) return null;
          return (
            <a
              key={name}
              href={project.url}
              className="project-link group rounded-xl no-underline"
              onPointerMove={(event) => {
                if (event.pointerType !== 'mouse') return;
                const link = event.currentTarget;
                const box = link.getBoundingClientRect();
                const x = (event.clientX - box.left) / box.width - 0.5;
                const y = (event.clientY - box.top) / box.height - 0.5;
                link.style.setProperty('--tilt-x', -y * 5 + 'deg');
                link.style.setProperty('--tilt-y', x * 5 + 'deg');
              }}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Card className="overflow-hidden h-full">
                <ProjectCover src={project.coverImage} Icon={Icon} />
                <div className="px-4 py-3">
                  <h3 className="flex items-center justify-between gap-3 font-semibold text-[15px] text-(--color-ink) group-hover:text-(--color-accent-text)">
                    {name}
                    <ArrowUpRightIcon size={16} aria-hidden />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </h3>
                  <p className="text-[13px] text-(--color-ink-3) mt-1">
                    {description}
                  </p>
                </div>
              </Card>
            </a>
          );
        })}
      </div>
    </section>
  );
}
