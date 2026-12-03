'use client';

import { SearchField } from '@/components/design-system';
import { useSearch } from '@/hooks/useSearch';
import { useState } from 'react';

export type SearchBarProps = React.HTMLAttributes<HTMLDivElement>;

export function SearchBar({ className, ...props }: SearchBarProps) {
  const { currentQuery, handleSearch } = useSearch();
  const [draft, setDraft] = useState(currentQuery);
  const [shownQuery, setShownQuery] = useState(currentQuery);

  if (currentQuery !== shownQuery) {
    setShownQuery(currentQuery);
    setDraft(currentQuery);
  }

  function handleValueChange(value: string) {
    setDraft(value);
    if (value === '' && currentQuery !== '') handleSearch('');
  }

  return (
    <div className={className} {...props}>
      <SearchField
        label="Search products"
        placeholder="Search for home organization products..."
        name="query"
        value={draft}
        onValueChange={handleValueChange}
        onSearch={handleSearch}
      />
    </div>
  );
}
