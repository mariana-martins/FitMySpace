'use client';

import { Label, Select, SelectItem } from '@/components/design-system';
import { RoomFilter } from '@/components/molecules/RoomFilter';
import { useSearch } from '@/hooks/useSearch';
import { type Store } from '@/types';

export interface FilterBarProps {
  stores: Pick<Store, 'id' | 'name'>[];
}

export function FilterBar({ stores }: FilterBarProps) {
  const { currentRoom, currentStore, handleRoomFilter, handleStoreFilter } = useSearch();

  return (
    <div role="group" aria-label="Filter results">
      <RoomFilter currentRoom={currentRoom} onSelect={handleRoomFilter} />
      <div className="flex flex-col items-start gap-2 mt-6">
        <Label as="label" htmlFor="store-filter" size="sm">
          Filter by store
        </Label>
        <Select
          id="store-filter"
          size="sm"
          className="w-[180px]"
          value={currentStore || 'all'}
          onValueChange={handleStoreFilter}
        >
          <SelectItem value="all">All Stores</SelectItem>
          {stores.map((store) => (
            <SelectItem key={store.id} value={store.id}>
              {store.name}
            </SelectItem>
          ))}
        </Select>
      </div>
    </div>
  );
}
