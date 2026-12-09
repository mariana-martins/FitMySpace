'use client';

import {
  Button,
  Chip,
  Label,
  Select,
  SelectItem,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
  Text,
  type IconName,
} from '@/components/design-system';
import { useCloseOnWideScreen } from '@/hooks/useCloseOnWideScreen';
import { type SearchParamsObject } from '@/hooks/usePagination';
import { parseSearchFilters } from '@/lib/parseSearchFilters';
import { ITEMS_PER_PAGE, ROOM_LABELS } from '@/lib/constants';
import { useSearchPending } from '@/hooks/useSearchPending';
import { useCachedSearchState } from '@/hooks/useProducts';
import { useOptimistic, useState } from 'react';
import { useSearch } from '@/hooks/useSearch';
import { Room, type Store } from '@/types';

export interface FilterBarProps {
  stores: Pick<Store, 'id' | 'name'>[];
}

const rooms = Object.values(Room);

const ROOM_ICONS: Record<Room, IconName> = {
  [Room.KITCHEN]: 'cooking-pot',
  [Room.PANTRY]: 'wheat',
  [Room.BATHROOM]: 'bath',
  [Room.CLOSET]: 'shirt',
  [Room.OFFICE]: 'lamp-desk',
  [Room.LIVING_ROOM]: 'sofa',
  [Room.BEDROOM]: 'bed',
  [Room.GARAGE]: 'warehouse',
  [Room.LAUNDRY]: 'washing-machine',
};

interface ChosenFilters {
  room: Room | null;
  store: string | null;
}

/**
 * The filters as the person last chose them. The URL is the source of truth, but it changes only
 * once the server has rendered the new results, so the chips and the select show a choice at once
 * and go back to following the URL when the navigation ends.
 */
function useChosenFilters() {
  const { currentRoom, currentStore, setFilters } = useSearch();
  const { startSearch } = useSearchPending();
  const [chosen, setChosen] = useOptimistic<ChosenFilters, Partial<ChosenFilters>>(
    { room: currentRoom, store: currentStore },
    (current, change) => ({ ...current, ...change }),
  );

  function choose(change: Partial<ChosenFilters>) {
    // From the last choice, not the URL: a store picked before the room reached the URL keeps the room.
    const next = { ...chosen, ...change };
    // The shared transition: the chips show the choice at once, and the results are busy from the click.
    startSearch(() => {
      setChosen(change);
      setFilters(next);
    });
  }

  return {
    chosen,
    chooseRoom: (room: Room) => choose({ room: chosen.room === room ? null : room }),
    chooseStore: (storeId: string) => choose({ store: storeId === 'all' ? null : storeId }),
  };
}

interface FilterControlsProps {
  idPrefix: string;
  fieldClassName: string;
  stores: Pick<Store, 'id' | 'name'>[];
  chosen: ChosenFilters;
  onRoomChange: (room: Room) => void;
  onStoreChange: (storeId: string) => void;
}

/** The room chips and the store select. Rendered twice: once in the desktop row, once in the phone sheet. */
function FilterControls({
  idPrefix,
  fieldClassName,
  stores,
  chosen,
  onRoomChange,
  onStoreChange,
}: FilterControlsProps) {
  return (
    <>
      <div className={fieldClassName}>
        <Label id={`${idPrefix}-room-filter-label`} size="sm">
          Filter by room
        </Label>
        <div
          role="group"
          aria-labelledby={`${idPrefix}-room-filter-label`}
          className="flex flex-wrap gap-3 md:max-w-[34rem]"
        >
          {rooms.map((room) => (
            <Chip
              key={room}
              size="sm"
              icon={ROOM_ICONS[room]}
              selected={chosen.room === room}
              onSelectedChange={() => onRoomChange(room)}
            >
              {ROOM_LABELS[room]}
            </Chip>
          ))}
        </div>
      </div>
      <div className={fieldClassName}>
        <Label as="label" htmlFor={`${idPrefix}-store-filter`} size="sm">
          Filter by store
        </Label>
        <Select
          id={`${idPrefix}-store-filter`}
          size="sm"
          className="w-[180px]"
          value={chosen.store || 'all'}
          onValueChange={onStoreChange}
        >
          <SelectItem value="all">All Stores</SelectItem>
          {stores.map((store) => (
            <SelectItem key={store.id} value={store.id}>
              {store.name}
            </SelectItem>
          ))}
        </Select>
      </div>
    </>
  );
}

/** The URL's params in the shape page.tsx hands `SearchResults`, so both name the same query. */
function toSearchParamsObject(searchParams: URLSearchParams): SearchParamsObject {
  const entries = [...new Set(searchParams.keys())].map((key) => {
    const values = searchParams.getAll(key);
    return [key, values.length > 1 ? values : values[0]];
  });
  return Object.fromEntries(entries) as SearchParamsObject;
}

/** The total of the results on the page, or null while they load. Read from the cache `SearchResults` fills. */
function useResultsTotal(): { total: number | null; failed: boolean } {
  const { searchParams } = useSearch();
  const filters = parseSearchFilters(toSearchParamsObject(searchParams), ITEMS_PER_PAGE);
  const state = useCachedSearchState(filters);

  return { total: state?.data?.total ?? null, failed: state?.status === 'error' };
}

function describeTotal(total: number | null, failed: boolean): string {
  if (failed) return '';
  if (total === null) return 'Loading products…';
  if (total === 0) return 'No products';
  return `${total} ${total === 1 ? 'product' : 'products'}`;
}

/**
 * The sheet's count and its way back to the products. The sheet is modal, so the page's own status
 * line is hidden from screen readers while it is open: this one says what each filter leaves.
 */
function FilterSheetFooter() {
  const { total, failed } = useResultsTotal();

  return (
    <SheetFooter>
      <div className="me-auto">
        <Text size="sm" role="status">
          {describeTotal(total, failed)}
        </Text>
      </div>
      <SheetClose asChild>
        <Button size="md">Show products</Button>
      </SheetClose>
    </SheetFooter>
  );
}

export function FilterBar({ stores }: FilterBarProps) {
  const { chosen, chooseRoom, chooseStore } = useChosenFilters();
  const activeFilterCount = Number(Boolean(chosen.room)) + Number(Boolean(chosen.store));
  const controls = { stores, chosen, onRoomChange: chooseRoom, onStoreChange: chooseStore };
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  // Wider than a phone the row of filters shows, so the sheet would be a second copy of it.
  useCloseOnWideScreen(isSheetOpen, () => setIsSheetOpen(false));

  return (
    <>
      {/* On a tablet the store sits under the rooms: beside them, the chips would leave one alone. */}
      <div className="hidden md:flex md:flex-col md:gap-6 lg:grid lg:grid-cols-[1fr_auto] lg:grid-rows-[auto_auto] lg:items-start lg:gap-x-10 lg:gap-y-3">
        <FilterControls
          idPrefix="desktop"
          fieldClassName="flex flex-col items-start gap-3 lg:grid lg:grid-rows-subgrid lg:row-span-2"
          {...controls}
        />
      </div>

      <div className="md:hidden">
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="secondary" appearance="outline" size="sm" icon="sliders-horizontal">
              {activeFilterCount ? `Filters (${activeFilterCount})` : 'Filters'}
            </Button>
          </SheetTrigger>
          <SheetContent side="end" size="sm" initialFocus="first" closeLabel="Close filters">
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Narrow the products by room or store.</SheetDescription>
            <SheetBody>
              <div className="flex flex-col gap-6">
                <FilterControls
                  idPrefix="sheet"
                  fieldClassName="flex flex-col gap-3"
                  {...controls}
                />
              </div>
            </SheetBody>
            <FilterSheetFooter />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
