import { SAMPLE_PRODUCTS, SampleFooter, SampleProductGrid, SampleSiteHeader } from '../../docs';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink } from '../../ui/Breadcrumb';
import { Heading, Text } from '../../ui/Typography';
import { List, ListItem } from '../../ui/List';
import { SkipLink } from '../../ui/SkipLink';
import type { CSSProperties } from 'react';
import preview from '#.storybook/preview';
import { expect } from 'storybook/test';

/* ---------------------------------------------------------------
 * Page layout (pattern)
 *
 * Its description is in PageLayout.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Pages/Page Layout',
  parameters: {
    layout: 'fullscreen',
  },
});

const columnStyle: CSSProperties = {
  width: '100%',
  maxWidth: 'var(--ds-semantic-size-container-xl)',
  marginInline: 'auto',
  paddingInline: 'var(--ds-semantic-spacing-inset-lg)',
  boxSizing: 'border-box',
};

const SAVED_SPACES = [
  { name: 'Bathroom niche', size: '60 × 30 × 90 cm' },
  { name: 'Under the basin', size: '55 × 40 × 50 cm' },
];

function RoomPage() {
  const bathroomProducts = SAMPLE_PRODUCTS.filter((product) => product.room === 'Bathroom');

  return (
    <div
      style={{
        width: '100%',
        backgroundColor: 'var(--ds-semantic-colour-background-default-base)',
      }}
    >
      <SkipLink />
      <div style={columnStyle}>
        <SampleSiteHeader layout="wide" />
      </div>

      <main
        id="main-content"
        style={{ ...columnStyle, paddingBlock: 'var(--ds-semantic-spacing-inset-xl)' }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--ds-semantic-spacing-section-md)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--ds-semantic-spacing-gap-md)',
            }}
          >
            <Breadcrumb>
              <BreadcrumbItem>
                <BreadcrumbLink href="#home" home>
                  Home
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href="#rooms">Rooms</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href="#bathroom" aria-current="page">
                  Bathroom
                </BreadcrumbLink>
              </BreadcrumbItem>
            </Breadcrumb>
            <Heading level={1} size="lg" style={{ margin: 0 }}>
              Bathroom storage
            </Heading>
            <Text as="p" size="md" style={{ margin: 0, maxWidth: '40rem' }}>
              Shelves, caddies and drawers for small, damp rooms, checked against the spaces you
              saved.
            </Text>
          </div>

          <section
            aria-labelledby="popular-heading"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--ds-semantic-spacing-gap-lg)',
            }}
          >
            <Heading id="popular-heading" level={2} size="md" style={{ margin: 0 }}>
              Popular in bathrooms
            </Heading>
            <SampleProductGrid products={bathroomProducts} headingLevel={3} />
          </section>

          <section
            aria-labelledby="spaces-heading"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--ds-semantic-spacing-gap-lg)',
            }}
          >
            <Heading id="spaces-heading" level={2} size="md" style={{ margin: 0 }}>
              Your saved spaces
            </Heading>
            <div style={{ width: '28rem', maxWidth: '100%' }}>
              <List appearance="outline">
                {SAVED_SPACES.map((space) => (
                  <ListItem key={space.name} icon="ruler" description={space.size}>
                    {space.name}
                  </ListItem>
                ))}
              </List>
            </div>
          </section>
        </div>
      </main>

      <div style={columnStyle}>
        <SampleFooter />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
 * Room page
 * --------------------------------------------------------------- */

/**
 * A whole room page: header, breadcrumb, one heading, two sections and the footer, in one column
 * capped at 1280px, as the app's is.
 */
export const PageLayout = meta.story({
  name: 'Room Page (A11y)',
  render: RoomPage,
  parameters: {
    docs: {
      source: {
        code: `// src/app/layout.tsx
<SkipLink targetId="main-content" />
<SiteHeader />
<main id="main-content" tabIndex={-1}>{children}</main>
<Footer />

// src/app/rooms/[room]/page.tsx — only the main content
<Breadcrumb>…</Breadcrumb>
<Heading level={1} size="lg">Bathroom storage</Heading>
<Text as="p" size="md">Shelves, caddies and drawers for small, damp rooms…</Text>

<section aria-labelledby="popular-heading">
  <Heading id="popular-heading" level={2} size="md">Popular in bathrooms</Heading>
  <ProductGrid products={products} />
</section>

<section aria-labelledby="spaces-heading">
  <Heading id="spaces-heading" level={2} size="md">Your saved spaces</Heading>
  <List appearance="outline">…</List>
</section>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
    await expect(canvas.getByRole('banner')).toBeInTheDocument();
    await expect(canvas.getByRole('main')).toHaveAttribute('id', 'main-content');
    await expect(canvas.getByRole('contentinfo')).toBeInTheDocument();
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    await expect(canvas.getByRole('region', { name: 'Popular in bathrooms' })).toBeInTheDocument();
  },
});
