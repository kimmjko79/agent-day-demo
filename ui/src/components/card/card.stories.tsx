import { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Button } from '../button';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card';

const meta: Meta<typeof Card> = {
  component: Card,
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {
  render: () => (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>Title</CardTitle>
        <CardDescription>A short description of the content.</CardDescription>
      </CardHeader>
      <CardContent className="text-2xl font-semibold">1,234</CardContent>
      <CardFooter>
        <Button variant="outline" size="sm">
          Action
        </Button>
      </CardFooter>
    </Card>
  ),
};
