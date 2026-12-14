import {
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  Button,
  CardMedia,
  Heading,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from '@/components/design-system';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import styles from './ProductDetail.module.css';
import { ROOM_LABELS } from '@/lib/constants';
import { formatPrice } from '@/lib/utils';
import { type Product } from '@/types';
import NextLink from 'next/link';
import Image from 'next/image';

export interface ProductDetailProps {
  product: Product;
}

type Measurement = { label: string; value: string };

/*
 * One column on a phone; from 640px (semantic.breakpoint.sm) the picture takes two fifths of the
 * row, and from 1024px (semantic.breakpoint.lg) half of it, inside the page's 1280px container.
 */
const PICTURE_SIZES = '(min-width: 1024px) 544px, (min-width: 640px) 40vw, 100vw';

/** The measurements a product carries: length, width and height, each only when present. */
function getMeasurements(product: Product): Measurement[] {
  const { dimensions } = product;
  if (!dimensions) return [];

  const { length, width, height, unit } = dimensions;
  const measurements: Measurement[] = [];
  if (length != null) measurements.push({ label: 'Length', value: `${length}${unit}` });
  if (width != null) measurements.push({ label: 'Width', value: `${width}${unit}` });
  if (height != null) measurements.push({ label: 'Height', value: `${height}${unit}` });
  return measurements;
}

function MeasurementList({ measurements }: { measurements: Measurement[] }) {
  return (
    <dl className={styles.measurements}>
      {measurements.map((measurement) => (
        <div key={measurement.label} className={styles.measurement}>
          <dt>
            <Label size="sm">{measurement.label}</Label>
          </dt>
          <dd>
            <Text as="span" size="sm">
              {measurement.value}
            </Text>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/*
 * The product page, as the Product Details and Product Page Header patterns compose it:
 * the breadcrumb and the one heading, the picture in a CardMedia, the room and the store
 * as Badges, the price, the two actions, and the description and the measurements in two
 * tabs. "Continue Shopping" is the app's own — the pattern shows a Save toggle the app does not
 * have yet.
 */
export function ProductDetail({ product }: ProductDetailProps) {
  const measurements = getMeasurements(product);

  const description = (
    <Text as="p" size="md">
      {product.description}
    </Text>
  );

  return (
    <div className={styles.page}>
      {/* Product Page Header: the trail back, then the one heading that names the product */}
      <div className={styles.header}>
        <Breadcrumb>
          <BreadcrumbItem>
            <BreadcrumbLink asChild home>
              <NextLink href="/">Home</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink asChild aria-current="page">
              <NextLink href={`/products/${product.id}`}>{product.name}</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </Breadcrumb>
        <Heading level={1} size="lg">
          {product.name}
        </Heading>
      </div>

      <div className={styles.content}>
        <CardMedia aspectRatio="square">
          <Image
            src={product.image}
            alt=""
            fill
            fetchPriority="high"
            sizes={PICTURE_SIZES}
            unoptimized={product.image.startsWith('data:')}
          />
        </CardMedia>

        <div className={styles.facts}>
          <div className={styles.badges}>
            <Badge variant="primary" appearance="soft" size="md">
              {ROOM_LABELS[product.room]}
            </Badge>
            <Badge variant="secondary" appearance="soft" size="md" shape="rounded">
              {product.store.name}
            </Badge>
          </div>

          <p className={styles.price}>{formatPrice(product.price, product.currency)}</p>

          <div className={styles.actions}>
            {product.store.url && (
              <Button
                asChild
                variant="primary"
                appearance="fill"
                size="md"
                icon="arrow-up-right"
                iconPosition="end"
              >
                <a href={product.store.url} target="_blank" rel="noopener noreferrer">
                  Buy at {product.store.name}
                  <VisuallyHidden> (opens in a new tab)</VisuallyHidden>
                </a>
              </Button>
            )}
            <Button asChild variant="secondary" appearance="outline" size="md">
              <NextLink href="/">Continue Shopping</NextLink>
            </Button>
          </div>

          {measurements.length > 0 ? (
            <Tabs defaultValue="details">
              <TabsList aria-label="Product information" size="sm">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="measurements">Measurements</TabsTrigger>
              </TabsList>
              <TabsContent value="details">{description}</TabsContent>
              <TabsContent value="measurements">
                <MeasurementList measurements={measurements} />
              </TabsContent>
            </Tabs>
          ) : (
            description
          )}
        </div>
      </div>
    </div>
  );
}
