import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Caption,
  Card,
  DS_ICONS,
  Heading,
  Icon,
  Text,
  type IconName,
} from '@/components/design-system';
import heroStyles from '@/app/hero.module.css';
import aboutStyles from './about.module.css';
import Link from 'next/link';

export const metadata = {
  title: 'About FitMySpace - Our Story',
  description:
    'Learn about FitMySpace, a modern search engine for finding home organization products.',
};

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
    description: 'Built with Radix UI Primitives to meet WCAG accessibility standards.',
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

const techStack = [
  { name: 'Next.js 16', category: 'Framework' },
  { name: 'TypeScript', category: 'Language' },
  { name: 'CSS Modules', category: 'Styling' },
  { name: 'Radix UI', category: 'Components' },
  { name: 'TanStack Query', category: 'Data Fetching' },
  { name: 'Jest & MSW', category: 'Testing' },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:px-10 lg:px-20 xl:px-24">
      {/* Breadcrumb Navigation */}
      <Breadcrumb className="max-w-3xl mx-auto mb-8">
        <BreadcrumbItem>
          <BreadcrumbLink asChild home>
            <Link href="/">Home</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink asChild aria-current="page">
            <Link href="/about">About</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>

      {/* Hero Section */}
      <section className="text-center max-w-2xl mx-auto mb-16 flex flex-col items-center gap-4">
        <Heading level={1} displaySize="md">
          About FitMySpace
        </Heading>
        <Text size="lg" className={heroStyles.lead}>
          A modern, high-performance search engine designed to help you discover the perfect home
          organization products across multiple stores.
        </Text>
      </section>

      {/* Mission Section */}
      <section className="max-w-3xl mx-auto mb-16">
        <div className={aboutStyles.mission}>
          <Heading level={2} size="md" className={aboutStyles['mission-title']}>
            Our Mission
          </Heading>
          <Text size="lg" className={aboutStyles.subtle}>
            We believe that an organized home leads to an organized mind. FitMySpace makes it
            effortless to find the right storage solutions, combining a minimalist design with
            powerful filtering capabilities so you can organize your home room by room with ease.
          </Text>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-5xl mx-auto mb-16 flex flex-col gap-10">
        <Heading level={2} id="key-features" className="text-center">
          Key Features
        </Heading>
        {/* `role="list"` is written out on purpose: with `list-style: none`, Safari stops
            announcing a list and how long it is. */}
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
        <ul
          role="list"
          aria-labelledby="key-features"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <Card key={feature.title} asChild>
              <li>
                <div className={heroStyles.medallion}>
                  <Icon size="lg">{DS_ICONS[feature.icon].icon}</Icon>
                </div>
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

      {/* Tech Stack Section */}
      <section className="max-w-3xl mx-auto flex flex-col gap-10">
        <Heading level={2} id="technology-stack" className="text-center">
          Technology Stack
        </Heading>
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- see the list above */}
        <ul
          role="list"
          aria-labelledby="technology-stack"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3"
        >
          {techStack.map((tech) => (
            <Card
              key={tech.name}
              asChild
              appearance="outline"
              padding="sm"
              className={aboutStyles['tech-tile']}
            >
              <li>
                <Text>{tech.name}</Text>
                <Caption className={aboutStyles.subtle}>{tech.category}</Caption>
              </li>
            </Card>
          ))}
        </ul>
      </section>
    </div>
  );
}
