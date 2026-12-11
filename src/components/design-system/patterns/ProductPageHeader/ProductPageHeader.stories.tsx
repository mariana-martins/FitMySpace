import { Breadcrumb, BreadcrumbItem, BreadcrumbLink } from '../../ui/Breadcrumb';
import { Heading } from '../../ui/Typography';
import preview from '#.storybook/preview';
import { expect } from 'storybook/test';

/* ---------------------------------------------------------------
 * Product page header (pattern)
 *
 * Its description is in ProductPageHeader.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Product Page Header',
});

/* ---------------------------------------------------------------
 * Product page header
 * --------------------------------------------------------------- */

/**
 * A five-step trail in a narrow column: it wraps onto a second line and never scrolls sideways.
 */
export const ProductPageHeader = meta.story({
  name: 'Product Page Header (A11y)',
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-md)',
        width: '22rem',
        maxWidth: '100%',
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
          <BreadcrumbLink href="#bathroom">Bathroom</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#wall-shelves">Wall shelves & caddies</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbLink href="#bamboo-shower-caddy" aria-current="page">
            Bamboo shower caddy
          </BreadcrumbLink>
        </BreadcrumbItem>
      </Breadcrumb>
      <Heading level={1} size="lg" style={{ margin: 0 }}>
        Bamboo shower caddy
      </Heading>
    </div>
  ),
  parameters: {
    docs: {
      source: {
        code: `<Breadcrumb>\n  {crumbs.map((crumb, index) => (\n    <BreadcrumbItem key={crumb.href}>\n      <BreadcrumbLink\n        asChild\n        home={index === 0}\n        aria-current={index === crumbs.length - 1 ? 'page' : undefined}\n      >\n        <NextLink href={crumb.href}>{crumb.label}</NextLink>\n      </BreadcrumbLink>\n    </BreadcrumbItem>\n  ))}\n</Breadcrumb>\n<Heading level={1} size="lg">{product.name}</Heading>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Bamboo shower caddy',
    );
    await expect(canvas.getByRole('link', { name: 'Bamboo shower caddy' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
});
