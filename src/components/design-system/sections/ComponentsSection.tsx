import { useState } from 'react';
import { CircleDotIcon, DownloadIcon, MoonIcon, SunIcon } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Chip } from '@/components/common/Chip';
import { Panel } from '@/components/common/Panel';
import { SectionLabel } from '@/components/common/SectionLabel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { StatusDot } from '@/components/common/StatusDot';
import { Surface } from '@/components/common/Surface';
import { Timeline } from '@/components/common/Timeline';
import { Table } from '@/components/common/Table';
import { Text } from '@/components/common/Text';
import { TextLink } from '@/components/common/TextLink';
import { AnimatedNumber } from '@/components/common/AnimatedNumber';
import { TypewriterText } from '@/components/common/TypewriterText';

import { Block, PropTable, Section, Snippet, type PropRow } from '../Scaffold';

/** One primitive: what it is, what it looks like, and how to call it. */
function Spec({
  name,
  file,
  summary,
  demo,
  props: propRows,
  snippet,
}: {
  name: string;
  file: string;
  summary: string;
  demo: React.ReactNode;
  props?: PropRow[];
  snippet: string;
}) {
  const [tab, setTab] = useState<'props' | 'code'>('props');

  return (
    <div
      id={`component-${name.toLowerCase()}`}
      className="scroll-mt-16 rounded-xl border border-(--color-border) bg-(--color-surface-raised) overflow-hidden"
    >
      <div className="px-5 pt-4 pb-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="text-[17px] font-bold font-serif text-(--color-content-primary) m-0">
            {name}
          </h3>
          <code className="font-mono text-[11px] text-(--color-content-tertiary)">
            {file}
          </code>
        </div>
        <Text variant="body-sm" color="ink-3" className="mt-1 max-w-[70ch]">
          {summary}
        </Text>
      </div>

      {/* Demos sit on the page background, not the panel, so a component's own
          panel colour reads as a distinct layer the way it does in situ. */}
      <div className="border-y border-(--color-border) bg-(--color-surface-page) px-5 py-6">
        {demo}
      </div>

      <div className="px-5 py-3">
        {propRows && (
          <SegmentedControl<'props' | 'code'>
            className="w-44 h-10 pointer-coarse:h-12 mb-3"
            options={[
              { value: 'props', label: 'Props' },
              { value: 'code', label: 'Usage' },
            ]}
            value={tab}
            onChange={setTab}
          />
        )}
        {propRows && tab === 'props' ? (
          <PropTable rows={propRows} />
        ) : (
          <Snippet code={snippet} />
        )}
      </div>
    </div>
  );
}

const Row = ({
  children,
  label,
}: {
  children: React.ReactNode;
  label?: string;
}) => (
  <div className="flex flex-col gap-2">
    {label && <SectionLabel>{label}</SectionLabel>}
    <div className="flex flex-wrap items-center gap-3">{children}</div>
  </div>
);

export function ComponentsSection() {
  const [period, setPeriod] = useState(1);
  const [segment, setSegment] = useState('dim');

  return (
    <Section
      id="components"
      title="Components"
      intro="These are the same components I import on other pages. Try an example or open Usage to copy the code."
    >
      <Spec
        name="Button"
        file="common/Button"
        summary="Use a button for an action. Pass a link component to navigate."
        demo={
          <div className="flex flex-col gap-5">
            <Row label="Variants">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
            </Row>
            <Row label="Sizes">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="icon" variant="secondary" aria-label="Download">
                <DownloadIcon aria-hidden />
              </Button>
            </Row>
          </div>
        }
        props={[
          {
            name: 'variant',
            type: "'primary' | 'secondary' | 'ghost'",
            defaultValue: "'primary'",
            description: 'Visual weight.',
          },
          {
            name: 'size',
            type: "'sm' | 'md' | 'icon'",
            defaultValue: "'md'",
            description:
              'Use a 44px square and an accessible name for icon-only actions. Small and medium labels are 18px and 20px.',
          },
          {
            name: 'as',
            type: 'React.ElementType',
            defaultValue: "'button'",
            description: 'Render as Link, a, or any element.',
          },
        ]}
        snippet={`import Link from 'next/link';
import { Button } from '@/components/common/Button';

<Button variant="secondary" size="sm">Read more</Button>
<Button as={Link} href="/about">About me</Button>`}
      />

      <Spec
        name="Surface"
        file="common/Surface"
        summary="A panel with adjustable corners, shadow and border."
        demo={
          <div className="grid gap-4 sm:grid-cols-3">
            {(['sm', 'md', 'lg'] as const).map((e) => (
              <Surface key={e} elevation={e} className="px-4 py-5 text-center">
                <code className="font-mono text-[12px] text-(--color-content-secondary)">
                  elevation=&quot;{e}&quot;
                </code>
              </Surface>
            ))}
          </div>
        }
        props={[
          {
            name: 'elevation',
            type: "'none' | 'sm' | 'md' | 'lg'",
            defaultValue: "'sm'",
            description: 'Maps to the --shadow-* tokens.',
          },
          {
            name: 'rounded',
            type: "'sm' | 'md' | 'lg' | 'xl'",
            defaultValue: "'lg'",
            description: 'Corner radius.',
          },
          {
            name: 'border',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Hairline in --color-border.',
          },
          {
            name: 'as',
            type: 'React.ElementType',
            defaultValue: "'div'",
            description: 'Semantic override.',
          },
        ]}
        snippet={`import { Surface } from '@/components/common/Surface';

<Surface elevation="md" rounded="xl" as="section">
  …
</Surface>`}
      />

      <Spec
        name="Card"
        file="common/Card"
        summary="Card adds padding to Surface. Enable hover for clickable cards."
        demo={
          <div className="grid gap-4 sm:grid-cols-2">
            <Card padding="md">
              <Text variant="body-sm">padding=&quot;md&quot;</Text>
              <Text variant="caption">Resting card.</Text>
            </Card>
            <Card padding="md" hover>
              <Text variant="body-sm">hover</Text>
              <Text variant="caption">Point at me.</Text>
            </Card>
          </div>
        }
        props={[
          {
            name: 'padding',
            type: "'none' | 'sm' | 'md'",
            defaultValue: "'none'",
            description: 'Inner spacing preset.',
          },
          {
            name: 'hover',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Adds a 1px lift and --shadow-md on hover.',
          },
        ]}
        snippet={`import { Card } from '@/components/common/Card';

<Card padding="md" hover>…</Card>`}
      />

      <Spec
        name="Chip"
        file="common/Chip"
        summary="A short label for a tag or status."
        demo={
          <div className="flex flex-col gap-5">
            <Row label="Variants">
              <Chip>Default</Chip>
              <Chip variant="highlight">Highlight</Chip>
              <Chip variant="muted">Muted</Chip>
            </Row>
            <Row label="Sizes">
              <Chip size="xs">xs</Chip>
              <Chip size="sm">sm</Chip>
              <Chip size="md">md</Chip>
            </Row>
          </div>
        }
        props={[
          {
            name: 'variant',
            type: "'default' | 'highlight' | 'muted'",
            defaultValue: "'default'",
            description: 'Tone.',
          },
          {
            name: 'size',
            type: "'xs' | 'sm' | 'md'",
            defaultValue: "'sm'",
            description: '11px, 12px or 13px.',
          },
        ]}
        snippet={`import { Chip } from '@/components/common/Chip';

<Chip variant="highlight" size="xs">Current</Chip>`}
      />

      <Spec
        name="Panel"
        file="common/Panel"
        summary="I use these callouts in articles. The marker and background carry the colour so the text stays legible."
        demo={
          <div className="space-y-3 [&>div]:my-0">
            <Panel type="info" title="Info">
              <Text variant="body-sm">The transcript stays in this tab.</Text>
            </Panel>
            <Panel type="success" title="Success">
              <Text variant="body-sm">Transcript copied.</Text>
            </Panel>
            <Panel type="warning" title="Warning">
              <Text variant="body-sm">
                Your browser may send audio to a speech service.
              </Text>
            </Panel>
            <Panel type="danger" title="Danger">
              <Text variant="body-sm">Microphone access is blocked.</Text>
            </Panel>
            <Panel type="accent" title="Accent">
              <Text variant="body-sm">You can also dictate in Indonesian.</Text>
            </Panel>
          </div>
        }
        props={[
          {
            name: 'type',
            type: "'info' | 'warning' | 'danger' | 'success' | 'accent'",
            description: 'Picks the border colour, tint, and marker.',
          },
          { name: 'title', type: 'string', description: 'Bold heading line.' },
        ]}
        snippet={`import { Panel } from '@/components/common/Panel';

<Panel type="warning" title="Careful">
  Your browser may send audio to a speech service.
</Panel>`}
      />

      <Spec
        name="Timeline"
        file="common/Timeline"
        summary="Compare durations on one scale. Step through short periods with the arrows."
        demo={
          <Timeline
            id="example"
            items={[
              {
                from: new Date('2020-01-01'),
                to: new Date('2021-12-31'),
                label: 'Engineering',
                period: '2020 – 2021',
              },
              {
                from: new Date('2022-01-01'),
                to: new Date('2024-12-31'),
                label: 'Team lead',
                period: '2022 – 2024',
              },
              {
                from: new Date('2025-01-01'),
                to: new Date('2025-12-31'),
                label: 'Product engineering',
                period: '2025',
              },
            ]}
            selected={period}
            onSelect={setPeriod}
          />
        }
        snippet={`<Timeline id="career" items={periods} selected={index} onSelect={setIndex} />`}
      />

      <Spec
        name="SegmentedControl"
        file="common/SegmentedControl"
        summary="Pick one option. The recessed track follows the theme, and only the current choice is raised."
        demo={
          <div className="max-w-[280px]">
            <SegmentedControl
              options={[
                { value: 'light', label: 'Light', icon: <SunIcon size={13} /> },
                { value: 'dim', label: 'Dim', icon: <MoonIcon size={13} /> },
                {
                  value: 'dark',
                  label: 'Dark',
                  icon: <CircleDotIcon size={13} />,
                },
              ]}
              value={segment}
              onChange={setSegment}
            />
          </div>
        }
        props={[
          {
            name: 'size',
            type: "'compact' | 'touch'",
            defaultValue: "'compact'",
            description: 'Use touch for a 44px minimum segment height.',
          },
          {
            name: 'options',
            type: 'SegmentOption<T>[]',
            description: 'value, plus optional label, icon and title.',
          },
          {
            name: 'value',
            type: 'T | null',
            description: 'null renders nothing as selected.',
          },
          {
            name: 'onChange',
            type: '(value: T) => void',
            description: 'Selection handler.',
          },
        ]}
        snippet={`import { SegmentedControl } from '@/components/common/SegmentedControl';

<SegmentedControl
  options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]}
  value={value}
  onChange={setValue}
/>`}
      />

      <Spec
        name="StatusDot"
        file="common/StatusDot"
        summary="A small dot marks a live status. Turn off the pulse for a static indicator."
        demo={
          <div className="flex flex-wrap items-center gap-6">
            {[
              ['--color-success', 'Available'],
              ['--color-warning', 'Busy'],
              ['--color-danger', 'Offline'],
            ].map(([token, label]) => (
              <span key={token} className="flex items-center gap-2">
                <StatusDot color={`var(${token})`} />
                <Text variant="caption" as="span">
                  {label}
                </Text>
              </span>
            ))}
            <span className="flex items-center gap-2">
              <StatusDot pulse={false} />
              <Text variant="caption" as="span">
                pulse=false
              </Text>
            </span>
          </div>
        }
        props={[
          {
            name: 'color',
            type: 'string',
            defaultValue: 'var(--color-success)',
            description: 'Any CSS colour.',
          },
          {
            name: 'pulse',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Adds .animate-status-pulse.',
          },
        ]}
        snippet={`import { StatusDot } from '@/components/common/StatusDot';

<StatusDot color="var(--color-warning)" />`}
      />

      <Spec
        name="TextLink"
        file="common/TextLink"
        summary="Use TextLink for navigation and fancy-link for links inside a paragraph."
        demo={
          <div className="flex flex-col gap-3">
            <Text variant="body-sm">
              Browse the <TextLink href="/blog">blog archive</TextLink>.
            </Text>
            <Text variant="body-sm">
              See how I use{' '}
              <a href="#patterns" className="fancy-link">
                spacing and borders
              </a>
              .
            </Text>
          </div>
        }
        props={[
          { name: 'href', type: 'string', description: 'Passed to next/link.' },
        ]}
        snippet={`import { TextLink } from '@/components/common/TextLink';

<TextLink href="/blog">All posts &rarr;</TextLink>`}
      />

      <Spec
        name="Table"
        file="common/Table"
        summary="Wide tables scroll inside their panel. Articles use the same table styles."
        demo={
          <Table>
            <Table.THead>
              <Table.Tr>
                <Table.Th>Token</Table.Th>
                <Table.Th>Purpose</Table.Th>
              </Table.Tr>
            </Table.THead>
            <Table.TBody>
              <Table.Tr>
                <Table.Td>--color-ink</Table.Td>
                <Table.Td>Headings</Table.Td>
              </Table.Tr>
              <Table.Tr>
                <Table.Td>--color-ink-2</Table.Td>
                <Table.Td>Body copy</Table.Td>
              </Table.Tr>
            </Table.TBody>
          </Table>
        }
        snippet={`import { Timeline } from '@/components/common/Timeline';
import { Table } from '@/components/common/Table';

<Table>
  <Table.THead><Table.Tr><Table.Th>Name</Table.Th></Table.Tr></Table.THead>
  <Table.TBody><Table.Tr><Table.Td>Value</Table.Td></Table.Tr></Table.TBody>
</Table>`}
      />

      <Spec
        name="AnimatedNumber"
        file="common/AnimatedNumber"
        summary="The digits shuffle while a value loads, then count up to the result."
        demo={
          <div className="flex flex-wrap items-baseline gap-8">
            <span className="text-3xl font-bold text-(--color-content-primary)">
              <AnimatedNumber value={1847} />
            </span>
            <span className="text-3xl font-bold text-(--color-content-decorative)">
              <AnimatedNumber value={undefined} />
            </span>
          </div>
        }
        props={[
          {
            name: 'value',
            type: 'number | undefined | null',
            description: 'Nullish renders the scrambling loading state.',
          },
          {
            name: 'duration',
            type: 'number',
            defaultValue: '1.2',
            description: 'Seconds.',
          },
        ]}
        snippet={`import { AnimatedNumber } from '@/components/common/AnimatedNumber';

<AnimatedNumber value={stats?.rating} />`}
      />

      <Spec
        name="TypewriterText"
        file="common/TypewriterText"
        summary="The text appears one character at a time when it scrolls into view."
        demo={
          <Text variant="body-sm" as="div">
            <TypewriterText text="Good morning, Jakarta." />
          </Text>
        }
        props={[
          { name: 'text', type: 'string', description: 'The full string.' },
          {
            name: 'charSpeed',
            type: 'number',
            defaultValue: '45',
            description: 'Milliseconds per character.',
          },
          {
            name: 'active',
            type: 'boolean',
            description:
              'Bypasses the IntersectionObserver and starts on true.',
          },
        ]}
        snippet={`import { TypewriterText } from '@/components/common/TypewriterText';

<TypewriterText text="Hello there" charSpeed={45} />`}
      />

      <Block
        title="More shared components"
        description="Other shared components and helpers in src/components/common."
      >
        <div className="flex flex-wrap gap-2">
          {[
            'Heading',
            'Text',
            'SectionLabel',
            'PageHeader',
            'Mark',
            'Divider',
            'CodeHighlight',
            'MDX',
          ].map((n) => (
            <Chip key={n} variant="muted" size="sm">
              {n}
            </Chip>
          ))}
        </div>
      </Block>
    </Section>
  );
}
