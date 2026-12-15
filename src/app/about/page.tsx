import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Button,
  Caption,
  Card,
  CardMedia,
  DS_ICONS,
  Heading,
  Icon,
  Link,
  PageHero,
  Text,
  type IconName,
} from '@/components/design-system';
import container from '@/app/container.module.css';
import aboutStyles from './about.module.css';
import type { ReactNode } from 'react';
import NextLink from 'next/link';
import Image from 'next/image';

export const metadata = {
  title: 'About FitMySpace - Our Story',
  description:
    'Learn about FitMySpace, a modern search engine for finding home organization products.',
};

const STORYBOOK_URL = 'https://mariana-martins.github.io/FitMySpace/';

interface Fact {
  term: string;
  detail: string;
}

const features: { icon: IconName; title: string; description: string }[] = [
  {
    icon: 'search',
    title: 'Smart Search',
    description: 'Find organizers across multiple stores in one unified search experience.',
  },
  {
    icon: 'home',
    title: 'Room-Based Filtering',
    description: 'Tailored results for Kitchen, Pantry, Bathroom, Closet, and more.',
  },
  {
    icon: 'heart',
    title: 'Accessible by Design',
    description: 'Keyboard paths, screen-reader names and colour contrast held to WCAG 2.2 AA.',
  },
  {
    icon: 'sparkles',
    title: 'Beautiful Aesthetic',
    description: 'A clean, clutter-free UI with a modern, premium feel.',
  },
  {
    icon: 'zap',
    title: 'Fast & Reliable',
    description: 'Powered by Next.js and TanStack Query for a seamless browsing experience.',
  },
  {
    icon: 'store',
    title: 'Multi-Store Support',
    description: 'Compare products from your favorite home organization stores.',
  },
];

// Written out by hand; about.test.tsx fails when a component or pattern joins and these fall behind.
const designSystemStats: { value: string; label: string; detail: string }[] = [
  {
    value: '33',
    label: 'Components',
    detail: 'Each with stories, interaction tests and an automated accessibility check.',
  },
  {
    value: '22',
    label: 'Patterns',
    detail: 'Recipes that compose the components into page sections, tasks and pages.',
  },
  {
    value: '3',
    label: 'Token tiers',
    detail: 'Literal values, semantic roles and component tokens, built by Style Dictionary.',
  },
  {
    value: 'AA',
    label: 'WCAG 2.2',
    detail: 'Radix UI primitives carry the hardest behaviour: dialogs, menus and selects.',
  },
];

const sampleImages = [
  { src: '/images/products/02-rainbow-drawer-dividers.webp', name: 'Rainbow Drawer Dividers' },
  { src: '/images/products/06-under-sink-storage-system.webp', name: 'Under-Sink Storage System' },
  { src: '/images/products/12-living-room-storage-basket-set.webp', name: 'Storage Basket Set' },
  { src: '/images/products/14-garage-wall-storage-system.webp', name: 'Garage Wall Storage' },
];

const imageFacts: Fact[] = [
  { term: 'Model', detail: 'FLUX.2 [klein] 4B — mflux 4-bit quantized.' },
  { term: 'Runtime', detail: 'MLX-Serve, on a local machine: nothing leaves it.' },
  { term: 'Workflow', detail: 'Claude Code in the terminal drafts and refines each prompt.' },
  { term: 'Output', detail: '20 images, 512×512, in WebP, free of real brands.' },
];

const techStack: Fact[] = [
  { term: 'Next.js 16', detail: 'Framework' },
  { term: 'TypeScript', detail: 'Language' },
  { term: 'CSS Modules', detail: 'Styling' },
  { term: 'Radix UI', detail: 'Primitives' },
  { term: 'TanStack Query', detail: 'Data fetching' },
  { term: 'Jest, Playwright & MSW', detail: 'Testing' },
];

/** Every section opens the same way: a centred heading and one short paragraph under it. */
function SectionHeader({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={aboutStyles['section-header']}>
      <Heading level={2} size="md" id={id}>
        {title}
      </Heading>
      <Text size="lg" className={aboutStyles.subtle}>
        {children}
      </Text>
    </div>
  );
}

/** A term over its detail. */
function FactContent({ fact }: { fact: Fact }) {
  return (
    <>
      <dt>
        <Text as="span">{fact.term}</Text>
      </dt>
      <dd>
        <Text as="span" size="sm" className={aboutStyles.subtle}>
          {fact.detail}
        </Text>
      </dd>
    </>
  );
}

/**
 * Short facts on the same columns as the grid above them: plain under the sample images, each in
 * an outlined card, centred, for the stack.
 */
function FactList({
  facts,
  label,
  columns,
  carded = false,
}: {
  facts: Fact[];
  label: string;
  columns: 'three' | 'four';
  carded?: boolean;
}) {
  const gridClass = [
    aboutStyles.grid,
    aboutStyles[`grid-${columns}`],
    columns === 'three' ? aboutStyles['grid-pair'] : '',
    carded ? aboutStyles['grid-cards'] : '',
  ].join(' ');

  return (
    <dl aria-label={label} className={gridClass}>
      {facts.map((fact) =>
        carded ? (
          <Card
            key={fact.term}
            asChild
            appearance="outline"
            padding="sm"
            className={aboutStyles.centred}
          >
            <div>
              <FactContent fact={fact} />
            </div>
          </Card>
        ) : (
          <div key={fact.term} className={aboutStyles.fact}>
            <FactContent fact={fact} />
          </div>
        ),
      )}
    </dl>
  );
}

export default function AboutPage() {
  return (
    <div className={container.page}>
      <Breadcrumb className={aboutStyles.breadcrumb}>
        <BreadcrumbItem>
          <BreadcrumbLink asChild home>
            <NextLink href="/">Home</NextLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink asChild aria-current="page">
            <NextLink href="/about">About</NextLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>

      <PageHero
        title="About FitMySpace"
        description="An organized home leads to an organized mind. FitMySpace makes it effortless to find the right storage across stores, room by room, with a minimal interface and precise filters. A portfolio project: nothing here is for sale, and every listing is invented."
        className={aboutStyles.hero}
      />

      <section aria-labelledby="key-features" className={aboutStyles.section}>
        <SectionHeader id="key-features" title="Key Features">
          What the search does for the person looking.
        </SectionHeader>
        {/* `role="list"` is written out on purpose: with `list-style: none`, Safari stops
            announcing a list and how long it is. */}
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
        <ul
          role="list"
          aria-labelledby="key-features"
          className={`${aboutStyles.grid} ${aboutStyles['grid-three']} ${aboutStyles['grid-cards']}`}
        >
          {features.map((feature) => (
            <Card key={feature.title} asChild padding="lg" className={aboutStyles.centred}>
              <li>
                <span className={aboutStyles.medallion}>
                  <Icon size="md">{DS_ICONS[feature.icon].icon}</Icon>
                </span>
                <Heading level={3} size="sm">
                  {feature.title}
                </Heading>
                <Text size="sm" className={aboutStyles.subtle}>
                  {feature.description}
                </Text>
              </li>
            </Card>
          ))}
        </ul>
      </section>

      <section aria-labelledby="design-system" className={aboutStyles.section}>
        <SectionHeader id="design-system" title="Design System">
          Every button, card, field and dialog here comes from Nook UI, an in-house design system
          documented in a public Storybook and indexed for coding agents in llms.txt.
        </SectionHeader>
        <dl
          aria-label="The design system in numbers"
          className={`${aboutStyles.grid} ${aboutStyles['grid-four']} ${aboutStyles['grid-cards']}`}
        >
          {designSystemStats.map((stat) => (
            <Card key={stat.label} asChild padding="md" className={aboutStyles.centred}>
              <div>
                <dt>
                  <Text as="span">{stat.label}</Text>
                </dt>
                <dd className={aboutStyles['stat-value']}>{stat.value}</dd>
                <dd>
                  <Text as="span" size="sm" className={aboutStyles.subtle}>
                    {stat.detail}
                  </Text>
                </dd>
              </div>
            </Card>
          ))}
        </dl>
        <div className={aboutStyles['section-footer']}>
          <Link appearance="standalone" href={STORYBOOK_URL} opensInNewTab>
            Browse the Storybook
          </Link>
        </div>
      </section>

      <section aria-labelledby="product-images" className={aboutStyles.section}>
        <SectionHeader id="product-images" title="Product Images">
          The product photographs are not photographs. Each one was generated with AI, on a local
          machine, from a prompt written for that product alone.
        </SectionHeader>
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- see the list above */}
        <ul
          role="list"
          aria-label="Sample images"
          className={`${aboutStyles.grid} ${aboutStyles['grid-four']}`}
        >
          {sampleImages.map((sample) => (
            <li key={sample.src}>
              <figure className={aboutStyles.figure}>
                <CardMedia aspectRatio="square">
                  {/* The caption names the product, so the picture itself stays silent. */}
                  <Image
                    src={sample.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 240px, (min-width: 640px) 25vw, 50vw"
                  />
                </CardMedia>
                <figcaption>
                  <Caption className={aboutStyles.subtle}>{sample.name}</Caption>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <FactList facts={imageFacts} label="How the images are made" columns="four" />
      </section>

      <section aria-labelledby="technology-stack" className={aboutStyles.section}>
        <SectionHeader id="technology-stack" title="Technology Stack">
          The tools under the interface, from the framework to the tests that guard it.
        </SectionHeader>
        <FactList facts={techStack} label="Technology Stack" columns="three" carded />
      </section>

      {/* The closing band: the page's one brand tint, and the way back into the product. */}
      <section aria-labelledby="find-what-fits" className={aboutStyles.closing}>
        <Heading level={2} size="md" id="find-what-fits">
          Find What Fits
        </Heading>
        <Text size="lg" className={aboutStyles.subtle}>
          Search the catalogue room by room, or see what arrived most recently.
        </Text>
        <div className={aboutStyles.actions}>
          <Button asChild>
            <NextLink href="/">Start searching</NextLink>
          </Button>
          <Link appearance="standalone" asChild>
            <NextLink href="/recent">See Recent Arrivals</NextLink>
          </Link>
        </div>
      </section>
    </div>
  );
}
