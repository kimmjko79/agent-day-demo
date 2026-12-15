import { Meta, StoryObj } from '@storybook/nextjs-vite';

const colors = [
  'background',
  'foreground',
  'primary',
  'secondary',
  'muted',
  'muted-foreground',
  'accent',
  'destructive',
  'border',
  'input',
  'ring',
];

const Tokens = () => (
  <div className="space-y-10">
    <section>
      <h2 className="mb-4 text-sm font-semibold">Color</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {colors.map((name) => (
          <div key={name} className="space-y-2">
            <div
              className="h-16 rounded-md border border-border"
              style={{ background: `hsl(var(--${name}))` }}
            />
            <p className="font-mono text-xs text-muted-foreground">--{name}</p>
          </div>
        ))}
      </div>
    </section>
    <section>
      <h2 className="mb-4 text-sm font-semibold">Type</h2>
      <div className="space-y-2">
        <p className="text-3xl font-semibold tracking-tight">Display 30</p>
        <p className="text-xl font-semibold tracking-tight">Heading 20</p>
        <p className="text-sm">Body 14</p>
        <p className="text-xs text-muted-foreground">Caption 12</p>
      </div>
    </section>
    <section>
      <h2 className="mb-4 text-sm font-semibold">Radius</h2>
      <div className="flex gap-4">
        {['rounded-sm', 'rounded-md', 'rounded-lg'].map((radius) => (
          <div
            key={radius}
            className={`size-16 border border-border bg-muted ${radius}`}
          />
        ))}
      </div>
    </section>
  </div>
);

const meta: Meta<typeof Tokens> = {
  title: 'Foundations/Tokens',
  component: Tokens,
};

export default meta;

export const Default: StoryObj<typeof Tokens> = {};
