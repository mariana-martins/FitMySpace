import type { UserEventObject } from 'storybook/test';
import { expect, within } from 'storybook/test';
import { Label, Text } from '../Typography';
import { LabelledField } from '../../docs';
import preview from '#.storybook/preview';
import { Select, SelectItem } from './';

const STORE_OPTIONS = (
  <>
    <SelectItem value="ikea">IKEA</SelectItem>
    <SelectItem value="muji">Muji</SelectItem>
    <SelectItem value="the-container-store">The Container Store</SelectItem>
  </>
);

const meta = preview.meta({
  title: 'Design System/Components/Forms/Select',
  component: Select,
  tags: ['autodocs'],
  args: {
    placeholder: 'Choose a store',
    size: 'md',
    children: STORE_OPTIONS,
  },
  parameters: {
    docs: {
      description: {
        component:
          'The `Select` component is the bare single-choice field, built on Radix Select: a trigger drawn as the field box, with a chevron and an optional start icon, and a styled list of `SelectItem` options. It has no label of its own; for form fields use `SelectField`. Every example below gives it one, because a form control always needs a visible label.\n\n' +
          '### Best Practices\n' +
          '- **Visible label:** Use `SelectField` for form fields. Use the bare `Select` only for layouts it does not cover, such as an inline "Sort by", and still tie it to visible text: a `<Label as="label" htmlFor>` or `aria-labelledby` pointing at a visible heading. Never rely on `aria-label` or the placeholder alone: the placeholder disappears once an option is chosen.\n' +
          '- **When to use:** One choice from about 5 to 15 options. For 2 to 4 options, radio buttons show every choice at once; for very long lists, a searchable field works better.\n' +
          '- **Placeholder:** Use `placeholder` for the prompt ("Choose a store"). It is not an option and cannot be picked again, so a filter that can mean "everything" needs an explicit "All stores" item.\n' +
          '- **Short options:** Keep option text short and sorted in a predictable order (alphabetical, or by size).\n' +
          '- **No multiple:** For several choices, use Checkboxes or Chips; `multiple` is not supported.\n\n' +
          '### Key Features\n' +
          '- **Radix Select** — arrows, Home/End, type-ahead and Escape work in the list; focus returns to the trigger, and a hidden native `<select>` submits the value inside a `<form>`.\n' +
          '- **Styled list** — the list opens below the trigger, as wide as it, with a check mark on the chosen option and a pale brand highlight.\n' +
          '- **Same box as Input** — border, focus halo, sizes (40/48/56px) and colours match `Input`, so the two line up in a form.\n' +
          '- **Width from its parent** — like a native `<select>`, it has no width of its own: a field column or a grid cell that stretches its children makes it fill the space, and anywhere else it is as wide as its value. Give it a width (a class, or the column it sits in) when its options differ in length, so it does not change size on each choice (see Width in a Layout).\n' +
          '- **Placeholder** — shown in the placeholder colour until a value is chosen.\n' +
          '- **Decorative icons** — the chevron and `iconStart` are hidden from screen readers.\n' +
          '- **Pass-through** — state props (`value`, `onValueChange`, `name`, `required`…) go to the Radix root and the rest (`id`, `aria-*`…) to the trigger; `ref` points to the trigger `<button>`.\n\n' +
          '### Patterns\n' +
          '- [Filter Bar](?path=/docs/design-system-patterns-page-sections-filter-bar--docs) — room filters, a sort order and a count, inline or in a dialog on a phone.',
      },
    },
  },
});

/** Opens a select and clicks an option. The list renders in a portal, outside the canvas. */
async function chooseOption(
  userEvent: UserEventObject,
  canvasElement: HTMLElement,
  trigger: HTMLElement,
  optionName: string,
) {
  await userEvent.click(trigger);
  const page = within(canvasElement.ownerDocument.body);
  await userEvent.click(await page.findByRole('option', { name: optionName }));
}

/* ---------------------------------------------------------------
 * Default (with controls)
 * --------------------------------------------------------------- */

export const Default = meta.story({
  args: {
    placeholder: 'Choose a store',
    size: 'md',
    invalid: false,
    disabled: false,
    required: false,
    children: STORE_OPTIONS,
  },
  argTypes: {
    placeholder: {
      control: 'text',
      description: 'Prompt shown while nothing is chosen. It is not an option.',
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'Visual size: height, padding, font size and icon size. Defaults to `md`.',
    },
    invalid: {
      control: 'boolean',
      description:
        'Marks the value invalid. Pair it with a visible error message (`SelectField` does this).',
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the select.',
    },
    required: {
      control: 'boolean',
      description:
        'Marks the select as required (`aria-required`); inside a form, the hidden native select validates it.',
    },
    iconStart: {
      control: false,
      description: 'Decorative icon before the value. Hidden from screen readers.',
    },
    children: {
      control: false,
      description: 'The `SelectItem` and `SelectGroup` elements.',
    },
  },
  render: (args) => (
    <div style={{ width: '22rem', maxWidth: '100%' }}>
      <LabelledField label="Store" size={args.size}>
        {(fieldId) => <Select {...args} id={fieldId} />}
      </LabelledField>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: 'Use the controls below to experiment with all possible combinations of props.',
      },
    },
  },
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Store' });
    await expect(select).toHaveTextContent('Choose a store');
  },
});

/* ---------------------------------------------------------------
 * Default: interaction (test only)
 * --------------------------------------------------------------- */

export const DefaultInteraction = Default.extend({
  name: 'Default: Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const select = canvas.getByRole('combobox', { name: 'Store' });
    await expect(select).toHaveTextContent('Choose a store');
    await chooseOption(userEvent, canvasElement, select, 'Muji');
    await expect(select).toHaveTextContent('Muji');
  },
});

/* ---------------------------------------------------------------
 * All sizes
 * --------------------------------------------------------------- */

export const AllSizes = meta.story({
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '22rem',
        maxWidth: '100%',
      }}
    >
      <LabelledField label="Large" size="lg">
        {(fieldId) => (
          <Select id={fieldId} size="lg" placeholder="56px field">
            {STORE_OPTIONS}
          </Select>
        )}
      </LabelledField>
      <LabelledField label="Medium" size="md">
        {(fieldId) => (
          <Select id={fieldId} size="md" placeholder="48px field">
            {STORE_OPTIONS}
          </Select>
        )}
      </LabelledField>
      <LabelledField label="Small" size="sm">
        {(fieldId) => (
          <Select id={fieldId} size="sm" placeholder="40px field">
            {STORE_OPTIONS}
          </Select>
        )}
      </LabelledField>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The select comes in 3 sizes with the same heights as `Input`, so a select and a text field of the same size line up. Size `md` is the default standard size. Match the `Label` size to the field.',
      },
      source: {
        code: `<Label as="label" htmlFor="store" size="lg">Store</Label>\n<Select id="store" size="lg">…</Select>`,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Large' })).toBeInTheDocument();
    await expect(canvas.getByRole('combobox', { name: 'Small' })).toBeInTheDocument();
  },
});

/* ---------------------------------------------------------------
 * With icons
 * --------------------------------------------------------------- */

export const WithIcon = meta.story({
  name: 'With Icons',
  render: () => (
    <div style={{ width: '22rem', maxWidth: '100%' }}>
      <LabelledField label="Store">
        {(fieldId) => (
          <Select id={fieldId} placeholder="Choose a store" iconStart="store">
            {STORE_OPTIONS}
          </Select>
        )}
      </LabelledField>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'An icon before the value hints at what the list holds. It is decorative and hidden from screen readers; the visible label gives the select its name.',
      },
      source: {
        code: `<Label as="label" htmlFor="store">Store</Label>\n<Select id="store" placeholder="Choose a store" iconStart="store">\n  <SelectItem value="ikea">IKEA</SelectItem>\n  …\n</Select>`,
      },
    },
  },
});

/* ---------------------------------------------------------------
 * Disabled and invalid
 * --------------------------------------------------------------- */

export const Disabled = meta.story({
  name: 'Disabled and Invalid',
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '22rem',
        maxWidth: '100%',
      }}
    >
      <LabelledField label="Delivery store">
        {(fieldId) => (
          <Select id={fieldId} defaultValue="ikea" disabled>
            {STORE_OPTIONS}
          </Select>
        )}
      </LabelledField>
      <LabelledField label="Pickup store">
        {(fieldId) => (
          <>
            <Select
              id={fieldId}
              placeholder="Choose a store"
              invalid
              aria-describedby={`${fieldId}-error`}
            >
              {STORE_OPTIONS}
            </Select>
            <Text
              as="p"
              size="sm"
              id={`${fieldId}-error`}
              style={{ margin: 0, color: 'var(--ds-semantic-colour-text-utility-error-base)' }}
            >
              Error: Choose the store where you will collect the order.
            </Text>
          </>
        )}
      </LabelledField>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'A `disabled` select cannot be focused or opened. An `invalid` select shows the error colour, but the bare `Select` does not draw a message and cannot require one: render it yourself and link it with `aria-describedby`, as here. In a form, use `SelectField`: it draws the message, links it, and TypeScript requires an `error` whenever `invalid` is `true`.',
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Delivery store' })).toBeDisabled();
    const pickupStore = canvas.getByRole('combobox', { name: 'Pickup store' });
    await expect(pickupStore).toHaveAttribute('aria-invalid', 'true');
    await expect(pickupStore).toHaveAccessibleDescription(
      'Error: Choose the store where you will collect the order.',
    );
  },
});

/* ---------------------------------------------------------------
 * Width in a Layout
 * --------------------------------------------------------------- */

export const WidthInLayout = meta.story({
  name: 'Width in a Layout',
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '22rem',
        maxWidth: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          padding: '0.75rem',
          border: '1px dashed var(--ds-semantic-colour-border-default-base)',
          alignItems: 'flex-start',
        }}
      >
        <Label as="label" htmlFor="width-start" size="sm">
          Aligned to the start
        </Label>
        <Select id="width-start" size="sm" defaultValue="ikea">
          {STORE_OPTIONS}
        </Select>
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          padding: '0.75rem',
          border: '1px dashed var(--ds-semantic-colour-border-default-base)',
        }}
      >
        <Label as="label" htmlFor="width-stretch" size="sm">
          Stretched by its column
        </Label>
        <Select id="width-stretch" size="sm" defaultValue="ikea">
          {STORE_OPTIONS}
        </Select>
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The select has no width of its own, like a native `<select>`. In a column that aligns its children to the start, such as a filter beside the results, it is as wide as its value; in a column that stretches them, such as a form field, it fills the column. To keep one width whatever is chosen, give it a width: a class on the select, or the column it sits in. The dashed lines mark the columns.',
      },
      source: {
        code: `<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>\n  <Label as="label" htmlFor="store" size="sm">Store</Label>\n  <Select id="store" size="sm" defaultValue="ikea">…</Select>\n</div>`,
      },
    },
  },
  play: async ({ canvas }) => {
    const startAligned = canvas.getByRole('combobox', { name: 'Aligned to the start' });
    const stretched = canvas.getByRole('combobox', { name: 'Stretched by its column' });
    const startColumn = startAligned.parentElement;
    const stretchColumn = stretched.parentElement;
    if (!startColumn || !stretchColumn) throw new Error('The selects have no column');

    // The space inside a column: its width less its padding.
    function innerWidth(column: HTMLElement) {
      const { paddingInlineStart, paddingInlineEnd } = getComputedStyle(column);
      return column.clientWidth - parseFloat(paddingInlineStart) - parseFloat(paddingInlineEnd);
    }

    // Only the stretched one fills its column: the other keeps the width of its value.
    await expect(stretched.getBoundingClientRect().width).toBeCloseTo(innerWidth(stretchColumn), 0);
    await expect(startAligned.getBoundingClientRect().width).toBeLessThan(
      innerWidth(startColumn) / 2,
    );
  },
});

/* ---------------------------------------------------------------
 * Interactive Pseudo States
 * --------------------------------------------------------------- */

export const PseudoStates = meta.story({
  name: 'Interactive Pseudo States',
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '22rem',
        maxWidth: '100%',
      }}
    >
      <LabelledField label="Default">
        {(fieldId) => (
          <Select id={fieldId} placeholder="Choose a store">
            {STORE_OPTIONS}
          </Select>
        )}
      </LabelledField>
      <LabelledField label="Hover">
        {(fieldId) => (
          <Select id={fieldId} placeholder="Choose a store" className="pseudo-hover">
            {STORE_OPTIONS}
          </Select>
        )}
      </LabelledField>
      <LabelledField label="Focus">
        {(fieldId) => (
          <Select id={fieldId} placeholder="Choose a store" className="pseudo-focus-visible">
            {STORE_OPTIONS}
          </Select>
        )}
      </LabelledField>
      <LabelledField label="Invalid + focus">
        {(fieldId) => (
          <Select
            id={fieldId}
            placeholder="Choose a store"
            invalid
            className="pseudo-focus-visible"
          >
            {STORE_OPTIONS}
          </Select>
        )}
      </LabelledField>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Demonstrates the interactive states of the trigger using the `storybook-addon-pseudo-states` plugin. Only the edge of the field changes:\n\n' +
          '- **Default** — a 1px neutral border.\n' +
          '- **Hover** — the border turns darker, a hint that the field can be opened. Invalid, disabled and open fields keep their own border.\n' +
          '- **Focus** — keyboard focus (`:focus-visible`) thickens the border to 2px in the brand colour, adds a pale brand halo around the field and colours the chevron. The open list uses the same look, so focus stays visible while people pick an option.\n' +
          '- **Invalid + focus** — the same 2px edge and halo in the error colour, so the field still reads as invalid while focused.\n\n' +
          '`className` goes to the trigger `<button>`. You can also use the toolbar above the canvas to toggle these states globally on any component.',
      },
    },
    pseudo: {
      hover: ['.pseudo-hover'],
      focusVisible: ['.pseudo-focus-visible'],
    },
  },
});

/* ---------------------------------------------------------------
 * Sort menu (recipe)
 * --------------------------------------------------------------- */

export const SortMenu = meta.story({
  name: 'Sort Menu (A11y)',
  render: () => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        width: '24rem',
        maxWidth: '100%',
      }}
    >
      <Label as="label" htmlFor="sort-results" size="sm" style={{ whiteSpace: 'nowrap' }}>
        Sort by
      </Label>
      <Select
        id="sort-results"
        size="sm"
        defaultValue="relevance"
        iconStart="arrow-up-down"
        style={{ flex: 1 }}
      >
        <SelectItem value="relevance">Relevance</SelectItem>
        <SelectItem value="price-ascending">Price: low to high</SelectItem>
        <SelectItem value="price-descending">Price: high to low</SelectItem>
        <SelectItem value="newest">Newest</SelectItem>
      </Select>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'A recipe for a results toolbar: the bare `Select` next to a short inline label. The `Label` uses `htmlFor`, so the select is named "Sort by" and clicking the label focuses it. The select takes the rest of the row (`flex: 1`), so it keeps its width whichever order is chosen. No placeholder: a sort order always has a value.',
      },
      source: {
        code: `<Label as="label" htmlFor="sort-results" size="sm">Sort by</Label>\n<Select id="sort-results" size="sm" defaultValue="relevance" iconStart="arrow-up-down" style={{ flex: 1 }}>\n  <SelectItem value="relevance">Relevance</SelectItem>\n  <SelectItem value="price-ascending">Price: low to high</SelectItem>\n  …\n</Select>`,
      },
    },
  },
  play: async ({ canvas }) => {
    const sort = canvas.getByRole('combobox', { name: 'Sort by' });
    await expect(sort).toHaveTextContent('Relevance');
  },
});

/* ---------------------------------------------------------------
 * Sort Menu (A11y): interaction (test only)
 * --------------------------------------------------------------- */

export const SortMenuInteraction = SortMenu.extend({
  name: 'Sort Menu (A11y): Interaction (Test Only)',
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const sort = canvas.getByRole('combobox', { name: 'Sort by' });
    await expect(sort).toHaveTextContent('Relevance');
    await chooseOption(userEvent, canvasElement, sort, 'Newest');
    await expect(sort).toHaveTextContent('Newest');
  },
});
