import { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Textarea } from './textarea';

const meta: Meta<typeof Textarea> = {
  component: Textarea,
  args: { placeholder: 'Type here' },
};

export default meta;

type Story = StoryObj<typeof Textarea>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Invalid: Story = {
  args: { 'aria-invalid': true },
};
