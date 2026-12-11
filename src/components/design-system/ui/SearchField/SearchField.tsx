'use client';

import { UTILITY_VARIANT_ICONS, UTILITY_VARIANT_LABELS, joinIds } from '../../utils';
import { useControllableState } from '@radix-ui/react-use-controllable-state';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { useComposedRefs } from '@radix-ui/react-compose-refs';
import styles from './SearchField.module.css';
import type { SubmitEvent, Ref } from 'react';
import { Label, Text } from '../Typography';
import { DS_ICONS, Icon } from '../Icon';
import { useId, useRef } from 'react';
import { Button } from '../Button';
import { Input } from '../Input';
import clsx from 'clsx';

import type { SearchFieldProps } from './SearchField.types';

/* ---------------------------------------------------------------
 * SearchField
 *
 * A <form role="search"> named by its visible label, so the search
 * landmark has the same name people see. DOM order is label → field
 * (input, then Clear) → Search button → hint → error, so the hint is
 * read before the error. As in TextField, the error has no live
 * region: on submit, the page moves focus back to the field.
 *
 * The browser's own clear control of type="search" is hidden in CSS,
 * so there is a single, labelled Clear button.
 * --------------------------------------------------------------- */

/**
 * The `SearchField` component is a complete search form: a visible `label`, a search input with a Clear button, a Search button and an optional `hint`. It renders a `<form role="search">` named by its label, so screen readers can jump to it as a search landmark.
 *
 * ### Best Practices
 * - **Keep the label visible:** It names the field and the search landmark. Use the placeholder only for examples of what to type.
 * - **Let the URL hold the query:** Without `onSearch`, the form submits natively: `action="/" method="get"` sends `?q=…`, works without JavaScript, and lets people share and go back to a search. With Next.js, read `q` from the search params and pass it as `defaultValue`.
 * - **Use `onSearch` for client-side routing:** It receives the trimmed query and stops the native submit, e.g. to call `router.push`.
 * - **One search per page area:** For two search forms on a page, give each a distinct label so the landmarks can be told apart.
 * - **Announce the results:** After a search, update a results summary inside a live region that is already on the page, such as "12 products for basket".
 * - **Errors are for the query only:** Use `invalid` and `error` when people must change what they typed, such as a query that is too short. No matches or a failed request belong in the results area.
 *
 * ### Key Features
 * - **Search landmark** — `<form role="search">` named by the visible label through `aria-labelledby`.
 * - **Clear button** — appears while there is text, has its own name ("Clear search"), empties the field and returns focus to it. The browser's own clear control is hidden, so there is only one.
 * - **Controlled or uncontrolled** — `value` / `onValueChange` or `defaultValue`, through Radix `useControllableState`.
 * - **Mobile keyboards** — `type="search"` and `enterKeyHint="search"` show a Search key; Enter submits.
 * - **Errors** — the `TextField` pattern: TypeScript requires an `error` message whenever `invalid` is `true`; the field gets `aria-invalid` and the error style, and the message, prefixed with a screen-reader-only "Error:", is linked after the hint.
 * - **Passing an error** — `invalid` and `error` go together or not at all: a plain `boolean` does not type-check. With a message that may be empty, spread them: `{...(error ? { invalid: true, error } : { invalid: false })}`.
 * - **3 sizes** — `sm`, `md` and `lg`, the `Input` and `Button` heights, so the field and its button always line up.
 * - **Pass-through** — every other `<form>` prop (`action`, `method`, `onSubmit`…) goes to the `<form>`; `ref` points to the search `<input>`.
 *
 * ### Patterns
 * - [Product Search](?path=/docs/design-system-patterns-tasks-product-search--docs) — the field above the products it finds, and what the page says when it finds some, none, or cannot search.
 * - [Search Results Page](?path=/docs/design-system-patterns-pages-search-results-page--docs) — the whole page: search, filters, one summary line, the products and the pages.
 *
 * @summary Complete search form: label, input with Clear, Search button, search landmark.
 * @import import { SearchField } from '@/components/design-system';
 */
export function SearchField({ ref, ...props }: SearchFieldProps & { ref?: Ref<HTMLInputElement> }) {
  const {
    label,
    hint,
    size = 'md',
    value: valueProp,
    defaultValue = '',
    onValueChange,
    onSearch,
    onClear,
    name = 'q',
    placeholder,
    submitLabel = 'Search',
    clearLabel = 'Clear search',
    disabled = false,
    invalid = false,
    error,
    id,
    className,
    onSubmit,
    ...formProps
  } = props;

  const [query, setQuery] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue,
    onChange: onValueChange,
    caller: 'SearchField',
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const composedInputRef = useComposedRefs(ref, inputRef);

  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = `${inputId}-label`;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(invalid && error && error.trim().length > 0);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    onSubmit?.(event);
    if (event.defaultPrevented || !onSearch) return;
    event.preventDefault();
    onSearch(query.trim());
  };

  const handleClear = () => {
    setQuery('');
    onClear?.();
    inputRef.current?.focus();
  };

  const clearButton =
    query && !disabled ? (
      <Button
        type="button"
        variant="secondary"
        appearance="ghost"
        size="xs"
        icon="x"
        aria-label={clearLabel}
        onClick={handleClear}
      />
    ) : undefined;

  return (
    <form
      role="search"
      aria-labelledby={labelId}
      className={clsx(styles.root, className)}
      onSubmit={handleSubmit}
      {...formProps}
    >
      <Label as="label" id={labelId} htmlFor={inputId} size={size} className={styles.label}>
        {label}
      </Label>

      <div className={styles.row}>
        <Input
          ref={composedInputRef}
          id={inputId}
          type="search"
          name={name}
          size={size}
          value={query}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          enterKeyHint="search"
          iconStart="search"
          endAction={clearButton}
          className={styles.field}
          invalid={hasError}
          aria-describedby={joinIds(hint ? hintId : undefined, hasError ? errorId : undefined)}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button type="submit" variant="primary" appearance="fill" size={size} disabled={disabled}>
          {submitLabel}
        </Button>
      </div>

      {hint && (
        <Text as="p" size="sm" id={hintId} className={styles.hint}>
          {hint}
        </Text>
      )}

      {hasError && (
        <p className={styles.error}>
          <Icon className={styles['error-icon']}>{DS_ICONS[UTILITY_VARIANT_ICONS.error].icon}</Icon>
          <span id={errorId}>
            <VisuallyHidden>{`${UTILITY_VARIANT_LABELS.error}: `}</VisuallyHidden>
            {error}
          </span>
        </p>
      )}
    </form>
  );
}
