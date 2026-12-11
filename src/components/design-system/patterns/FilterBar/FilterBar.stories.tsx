import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
} from '../../ui/Sheet';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverFooter,
  PopoverTitle,
  PopoverTrigger,
} from '../../ui/Popover';
import { SAMPLE_PRODUCTS, SAMPLE_ROOMS, SampleProductGrid, figmaDesign } from '../../docs';
import type { SampleProduct, SampleRoom } from '../../docs';
import { expect, waitFor, within } from 'storybook/test';
import { Select, SelectItem } from '../../ui/Select';
import { Label, Text } from '../../ui/Typography';
import type { CSSProperties, Ref } from 'react';
import type { IconName } from '../../ui/Icon';
import { Checkbox } from '../../ui/Checkbox';
import preview from '#.storybook/preview';
import { Button } from '../../ui/Button';
import { useRef, useState } from 'react';
import { Chip } from '../../ui/Chip';

/* ---------------------------------------------------------------
 * Filter bar (pattern)
 *
 * Its description is in FilterBar.mdx, the Docs page the Storybook MCP prints.
 * --------------------------------------------------------------- */

const meta = preview.meta({
  title: 'Design System/Patterns/Page Sections/Filter Bar',
});

const ROOM_ICONS: Record<SampleRoom, IconName> = {
  Bathroom: 'bath',
  Bedroom: 'bed',
  Kitchen: 'cooking-pot',
  'Living room': 'sofa',
};

const SORT_LABELS = {
  relevance: 'Relevance',
  'price-ascending': 'Price: low to high',
  'price-descending': 'Price: high to low',
} as const;
type SortOrder = keyof typeof SORT_LABELS;

function filterAndSort(rooms: SampleRoom[], sortOrder: SortOrder): SampleProduct[] {
  const filtered = rooms.length
    ? SAMPLE_PRODUCTS.filter((product) => rooms.includes(product.room))
    : SAMPLE_PRODUCTS;
  if (sortOrder === 'relevance') return filtered;
  const direction = sortOrder === 'price-ascending' ? 1 : -1;
  return [...filtered].sort(
    (first, second) => (first.priceInCents - second.priceInCents) * direction,
  );
}

function countProducts(count: number) {
  return `${count} ${count === 1 ? 'product' : 'products'}`;
}

function toggle(rooms: SampleRoom[], room: SampleRoom, isSelected: boolean) {
  return isSelected ? [...rooms, room] : rooms.filter((selectedRoom) => selectedRoom !== room);
}

const stackedFieldStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--ds-semantic-spacing-gap-sm)',
};

/* The filter row is a two-row grid: the labels share the first row and the controls the
   second, centred on each other, so the shorter chips sit on the middle of the taller
   select while both labels stay level. Each field spans both rows through `subgrid`. */
const filterRowStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'auto 14rem',
  gridTemplateRows: 'auto auto',
  justifyContent: 'start',
  columnGap: 'var(--ds-semantic-spacing-gap-xl)',
  rowGap: 'var(--ds-semantic-spacing-gap-sm)',
  alignItems: 'center',
};

const filterRowFieldStyle: CSSProperties = {
  display: 'grid',
  gridRow: 'span 2',
  gridTemplateRows: 'subgrid',
  alignItems: 'center',
};

interface RoomChipsProps {
  labelId: string;
  selectedRooms: SampleRoom[];
  onChange: (rooms: SampleRoom[]) => void;
  firstChipRef?: Ref<HTMLButtonElement>;
  /** Overrides the stacked label-over-chips layout, e.g. to join the filter row grid. */
  style?: CSSProperties;
}

function RoomChips({ labelId, selectedRooms, onChange, firstChipRef, style }: RoomChipsProps) {
  return (
    <div style={style ?? stackedFieldStyle}>
      <Label id={labelId} size="sm">
        Filter by room
      </Label>
      <div
        role="group"
        aria-labelledby={labelId}
        style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-semantic-spacing-gap-sm)' }}
      >
        {SAMPLE_ROOMS.map((room, index) => (
          <Chip
            key={room}
            ref={index === 0 ? firstChipRef : undefined}
            size="sm"
            icon={ROOM_ICONS[room]}
            selected={selectedRooms.includes(room)}
            onSelectedChange={(isSelected) => onChange(toggle(selectedRooms, room, isSelected))}
          >
            {room}
          </Chip>
        ))}
      </div>
    </div>
  );
}

interface SortSelectProps {
  id: string;
  value: SortOrder;
  onChange: (sortOrder: SortOrder) => void;
  style?: CSSProperties;
}

function SortSelect({ id, value, onChange, style }: SortSelectProps) {
  return (
    <div style={style ?? stackedFieldStyle}>
      <Label as="label" htmlFor={id} size="sm">
        Sort by
      </Label>
      <Select
        id={id}
        size="sm"
        iconStart="arrow-up-down"
        value={value}
        onValueChange={(nextValue) => onChange(nextValue as SortOrder)}
      >
        {(Object.keys(SORT_LABELS) as SortOrder[]).map((sortOrder) => (
          <SelectItem key={sortOrder} value={sortOrder}>
            {SORT_LABELS[sortOrder]}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}

/* ---------------------------------------------------------------
 * Filter bar
 * --------------------------------------------------------------- */

function FilterBarRecipe() {
  const [selectedRooms, setSelectedRooms] = useState<SampleRoom[]>([]);
  const [sortOrder, setSortOrder] = useState<SortOrder>('relevance');
  const firstChipRef = useRef<HTMLButtonElement>(null);
  const products = filterAndSort(selectedRooms, sortOrder);

  function clearFilters() {
    setSelectedRooms([]);
    // The button is about to disappear: hand the focus to the start of the filters.
    firstChipRef.current?.focus();
  }

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-semantic-spacing-gap-xl)' }}
    >
      <div style={filterRowStyle}>
        <RoomChips
          labelId="room-filter-label"
          selectedRooms={selectedRooms}
          onChange={setSelectedRooms}
          firstChipRef={firstChipRef}
          style={filterRowFieldStyle}
        />
        <SortSelect
          id="sort-products"
          value={sortOrder}
          onChange={setSortOrder}
          style={filterRowFieldStyle}
        />
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--ds-semantic-spacing-gap-lg)',
          minBlockSize: '2rem',
        }}
      >
        <Text as="p" size="sm" role="status" style={{ margin: 0 }}>
          {countProducts(products.length)}
        </Text>
        {selectedRooms.length > 0 && (
          <Button variant="secondary" appearance="ghost" size="xs" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      <SampleProductGrid products={products} />
    </div>
  );
}

/**
 * Pick "Kitchen" and "Bathroom": the count drops to 8 and the grid follows. Sort by price, then
 * press "Clear filters": every product comes back and the focus lands on the first chip.
 */
export const FilterBar = meta.story({
  name: 'Filter Bar (A11y)',
  render: FilterBarRecipe,
  parameters: {
    design: figmaDesign('79:2554'),
    docs: {
      source: {
        code: `<Label id="room-filter-label" size="sm">Filter by room</Label>
<div role="group" aria-labelledby="room-filter-label">
  {rooms.map((room, index) => (
    <Chip
      key={room}
      ref={index === 0 ? firstChipRef : undefined}
      size="sm"
      icon={roomIcons[room]}
      selected={selectedRooms.includes(room)}
      onSelectedChange={(isSelected) => toggleRoom(room, isSelected)}
    >
      {room}
    </Chip>
  ))}
</div>

<Label as="label" htmlFor="sort-products" size="sm">Sort by</Label>
<Select id="sort-products" size="sm" iconStart="arrow-up-down" value={sort} onValueChange={setSort}>
  <SelectItem value="relevance">Relevance</SelectItem>
  <SelectItem value="price-ascending">Price: low to high</SelectItem>
</Select>

<Text as="p" size="sm" role="status">{products.length} products</Text>
{selectedRooms.length > 0 && (
  <Button
    variant="secondary"
    appearance="ghost"
    size="xs"
    onClick={() => {
      clearRooms();
      firstChipRef.current?.focus();
    }}
  >
    Clear filters
  </Button>
)}`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Filter by room' })).toBeInTheDocument();
    await expect(canvas.getByRole('status')).toHaveTextContent('16 products');
    await expect(canvas.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * Filter Bar (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const FilterBarInteraction = FilterBar.extend({
  name: 'Filter Bar (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Kitchen' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Bathroom' }));
    await expect(canvas.getByRole('button', { name: 'Kitchen' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('8 products');

    await userEvent.click(canvas.getByRole('button', { name: 'Clear filters' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('16 products');
    await expect(canvas.getByRole('button', { name: 'Bathroom' })).toHaveFocus();
  },
});

/* ---------------------------------------------------------------
 * Store filter in a popover (on a wide screen)
 * --------------------------------------------------------------- */

const SAMPLE_STORES = [...new Set(SAMPLE_PRODUCTS.map((product) => product.store))];

function filterByRoomAndStore(rooms: SampleRoom[], stores: string[]) {
  return SAMPLE_PRODUCTS.filter(
    (product) =>
      (rooms.length === 0 || rooms.includes(product.room)) &&
      (stores.length === 0 || stores.includes(product.store)),
  );
}

function toggleStore(stores: string[], store: string, isChecked: boolean) {
  return isChecked ? [...stores, store] : stores.filter((selectedStore) => selectedStore !== store);
}

function StorePopoverRecipe() {
  const [selectedRooms, setSelectedRooms] = useState<SampleRoom[]>([]);
  const [selectedStores, setSelectedStores] = useState<string[]>([]);
  const products = filterByRoomAndStore(selectedRooms, selectedStores);
  const storesLabel = selectedStores.length ? `Stores (${selectedStores.length})` : 'Stores';

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-semantic-spacing-gap-xl)' }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          gap: 'var(--ds-semantic-spacing-gap-xl)',
        }}
      >
        <RoomChips
          labelId="room-filter-popover-label"
          selectedRooms={selectedRooms}
          onChange={setSelectedRooms}
        />

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="secondary"
              appearance={selectedStores.length ? 'fill' : 'outline'}
              size="sm"
              icon="chevron-down"
              iconPosition="end"
            >
              {storesLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Stores</PopoverTitle>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--ds-semantic-spacing-gap-lg)',
              }}
            >
              {SAMPLE_STORES.map((store) => (
                <Checkbox
                  key={store}
                  size="md"
                  label={store}
                  checked={selectedStores.includes(store)}
                  onCheckedChange={(checked) =>
                    setSelectedStores(toggleStore(selectedStores, store, checked === true))
                  }
                />
              ))}
            </div>
            <PopoverFooter>
              <Button
                variant="secondary"
                appearance="ghost"
                size="sm"
                disabled={selectedStores.length === 0}
                onClick={() => setSelectedStores([])}
              >
                Clear
              </Button>
              <PopoverClose asChild>
                <Button variant="primary" appearance="fill" size="sm">
                  Done
                </Button>
              </PopoverClose>
            </PopoverFooter>
          </PopoverContent>
        </Popover>
      </div>

      <Text as="p" size="sm" role="status" style={{ margin: 0 }}>
        {countProducts(products.length)}
      </Text>

      <SampleProductGrid products={products} />
    </div>
  );
}

/**
 * On a wide screen, a filter with more options than fit as chips goes behind a button. Press
 * "Stores": the panel opens below it, the focus moves to the first store, and each store applies
 * at once — the count changes while the panel is open, and the grid behind it stays in view. The
 * button then says how many stores are chosen and fills in, so the filter shows when the panel is
 * closed.
 */
export const StoreFilterInAPopover = meta.story({
  name: 'Store Filter in a Popover (A11y)',
  render: StorePopoverRecipe,
  parameters: {
    docs: {
      source: {
        code: `<Popover>
  <PopoverTrigger asChild>
    <Button variant="secondary" appearance={stores.length ? 'fill' : 'outline'} size="sm"
      icon="chevron-down" iconPosition="end">
      {stores.length ? \`Stores (\${stores.length})\` : 'Stores'}
    </Button>
  </PopoverTrigger>
  <PopoverContent>
    <PopoverTitle>Stores</PopoverTitle>
    {allStores.map((store) => (
      <Checkbox key={store} size="md" label={store}
        checked={stores.includes(store)}
        onCheckedChange={(checked) => setStores(toggleStore(stores, store, checked === true))} />
    ))}
    <PopoverFooter>
      <Button variant="secondary" appearance="ghost" size="sm" onClick={() => setStores([])}>Clear</Button>
      <PopoverClose asChild>
        <Button variant="primary" appearance="fill" size="sm">Done</Button>
      </PopoverClose>
    </PopoverFooter>
  </PopoverContent>
</Popover>

<Text as="p" size="sm" role="status">{countProducts(products.length)}</Text>`,
      },
      story: { height: '640px' },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Stores' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('16 products');
  },
});

export const StoreFilterInAPopoverInteraction = StoreFilterInAPopover.extend({
  name: 'Store Filter in a Popover (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Stores' }));

    const firstStore = await page.findByRole('checkbox', { name: SAMPLE_STORES[0] });
    await expect(firstStore).toHaveFocus();
    await userEvent.click(firstStore);
    await expect(canvas.getByRole('status')).toHaveTextContent('4 products');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(canvas.getByRole('button', { name: 'Stores (1)' })).toHaveFocus();
  },
});

/* ---------------------------------------------------------------
 * Filters in a sheet (on a phone)
 * --------------------------------------------------------------- */

function FilterSheetRecipe() {
  const [appliedRooms, setAppliedRooms] = useState<SampleRoom[]>([]);
  const [appliedSort, setAppliedSort] = useState<SortOrder>('relevance');
  const [draftRooms, setDraftRooms] = useState<SampleRoom[]>([]);
  const [draftSort, setDraftSort] = useState<SortOrder>('relevance');
  const [sheetOpen, setSheetOpen] = useState(false);
  const products = filterAndSort(appliedRooms, appliedSort);
  const draftCount = filterAndSort(draftRooms, draftSort).length;

  function handleOpenChange(isOpen: boolean) {
    // Every opening starts from the filters in use, so a closed draft is thrown away.
    if (isOpen) {
      setDraftRooms(appliedRooms);
      setDraftSort(appliedSort);
    }
    setSheetOpen(isOpen);
  }

  function applyFilters() {
    setAppliedRooms(draftRooms);
    setAppliedSort(draftSort);
    setSheetOpen(false);
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-semantic-spacing-gap-lg)',
        width: '22rem',
        maxWidth: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text as="p" size="sm" role="status" style={{ margin: 0 }}>
          {countProducts(products.length)}
        </Text>

        <Sheet open={sheetOpen} onOpenChange={handleOpenChange}>
          <SheetTrigger asChild>
            <Button variant="secondary" appearance="outline" size="sm" icon="sliders-horizontal">
              {appliedRooms.length ? `Filters (${appliedRooms.length})` : 'Filters'}
            </Button>
          </SheetTrigger>

          <SheetContent side="end" size="sm" initialFocus="first" closeLabel="Close filters">
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Nothing changes until you show the products.</SheetDescription>
            <SheetBody>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--ds-semantic-spacing-gap-xl)',
                }}
              >
                <RoomChips
                  labelId="sheet-room-filter-label"
                  selectedRooms={draftRooms}
                  onChange={setDraftRooms}
                />
                <SortSelect id="sheet-sort-products" value={draftSort} onChange={setDraftSort} />
              </div>
            </SheetBody>
            <SheetFooter>
              <Button
                variant="secondary"
                appearance="ghost"
                size="md"
                disabled={draftRooms.length === 0}
                onClick={() => setDraftRooms([])}
              >
                Clear filters
              </Button>
              <Button variant="primary" appearance="fill" size="md" onClick={applyFilters}>
                {`Show ${countProducts(draftCount)}`}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <SampleProductGrid products={products} />
    </div>
  );
}

/**
 * The same controls on a phone, behind a "Filters" button, in a `Sheet` that slides in from the
 * end edge. Inside, the choices are a draft: the main button counts what they would show ("Show 8
 * products") and only that button applies them. The trigger then says how many filters are on, and
 * the focus returns to it.
 */
export const FiltersInASheet = meta.story({
  name: 'Filters in a Sheet (A11y)',
  render: FilterSheetRecipe,
  parameters: {
    docs: {
      source: {
        code: `<Sheet open={sheetOpen} onOpenChange={openWithFiltersInUse}>
  <SheetTrigger asChild>
    <Button variant="secondary" appearance="outline" size="sm" icon="sliders-horizontal">
      {rooms.length ? \`Filters (\${rooms.length})\` : 'Filters'}
    </Button>
  </SheetTrigger>

  <SheetContent side="end" size="sm" initialFocus="first" closeLabel="Close filters">
    <SheetTitle>Filters</SheetTitle>
    <SheetDescription>Nothing changes until you show the products.</SheetDescription>
    <SheetBody>
      {/* The same chips and sort order, bound to the draft */}
    </SheetBody>
    <SheetFooter>
      <Button variant="secondary" appearance="ghost" size="md" onClick={clearDraft}>
        Clear filters
      </Button>
      <Button variant="primary" appearance="fill" size="md" onClick={applyDraft}>
        Show {draftCount} products
      </Button>
    </SheetFooter>
  </SheetContent>
</Sheet>`,
      },
      story: { height: '640px' },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Filters' })).toBeEnabled();
    await expect(canvas.getByRole('status')).toHaveTextContent('16 products');
  },
});

/* ---------------------------------------------------------------
 * Filters in a Sheet (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const FiltersInASheetInteraction = FiltersInASheet.extend({
  name: 'Filters in a Sheet (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));

    await userEvent.click(await page.findByRole('button', { name: 'Kitchen' }));
    await expect(page.getByRole('button', { name: 'Show 4 products' })).toBeInTheDocument();
    // A draft: the page behind the sheet has not changed yet. The modal sheet hides that page from
    // assistive technology while it is open, hence `hidden: true`.
    await expect(canvas.getByRole('status', { hidden: true })).toHaveTextContent('16 products');

    await userEvent.click(page.getByRole('button', { name: 'Show 4 products' }));
    await waitFor(() => expect(page.queryByRole('dialog')).not.toBeInTheDocument());
    const trigger = canvas.getByRole('button', { name: 'Filters (1)' });
    await expect(trigger).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('4 products');
  },
});
