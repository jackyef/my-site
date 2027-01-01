import { ArrowUpRightIcon, ChevronDownIcon } from 'lucide-react';

import { Chip } from '@/components/common/Chip';
import { PageHeader } from '@/components/common/PageHeader';
import { TODAY, getTimeDifference } from '@/lib/datetime';

import { timelineEvents } from './careerEvents';
import styles from './CareerView.module.css';

const companies = {
  'Sticker Mule': 'https://www.stickermule.com',
  Tokopedia: 'https://www.tokopedia.com',
};

const month = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

type Role = (typeof timelineEvents)[number];

// Only merge consecutive roles. A return to an employer starts a new tenure.
const groups: Role[][] = [];
for (const role of timelineEvents) {
  const previous = groups[groups.length - 1];
  if (previous && role.company === previous[0].company) previous.push(role);
  else groups.push([role]);
}

function period(from: Date, to: Date) {
  const start = month.format(from);
  const end = to >= TODAY ? 'Present' : month.format(to);
  return start === end ? start : start + ' – ' + end;
}

function RoleDetails({ role }: { role: Role }) {
  return (
    <details className={styles.role}>
      <summary>
        <span className={styles.title}>{role.title}</span>
        <span className={styles.date}>{period(role.from, role.to)}</span>
        <ChevronDownIcon size={17} aria-hidden />
      </summary>
      <div className={styles.description}>
        {role.description && (
          <p className={styles.context}>{role.description}</p>
        )}
        {role.details}
      </div>
    </details>
  );
}

export function CareerView() {
  return (
    <div className="page-pad">
      <PageHeader
        level={2}
        eyebrow="Career"
        title={
          <>
            Work <em>history.</em>
          </>
        }
      />
      <div className={styles.history}>
        {groups.map((roles) => {
          const { company, to } = roles[0];
          const from = roles[roles.length - 1].from;
          const standalone = !company && roles.length === 1;
          return (
            <div
              key={from.getTime()}
              className={standalone ? styles.break : styles.group}
            >
              {!standalone && (
                <header>
                  <h3>
                    {company ? (
                      <a
                        href={companies[company]}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {company}
                        <ArrowUpRightIcon size={18} aria-hidden />
                      </a>
                    ) : (
                      'Early career'
                    )}
                  </h3>
                  {to >= TODAY && <Chip variant="highlight">Current</Chip>}
                  <span className={styles.tenure}>
                    {period(from, to)} · {getTimeDifference(from, to)}
                  </span>
                </header>
              )}
              {roles.map((role) => (
                <RoleDetails key={role.from.getTime()} role={role} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
