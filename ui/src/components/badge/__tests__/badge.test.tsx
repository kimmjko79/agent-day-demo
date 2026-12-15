import { render, screen } from '@testing-library/react';

import { Badge } from '../badge';

test.each([
  ['default', 'bg-primary'],
  ['secondary', 'bg-secondary'],
  ['destructive', 'bg-destructive'],
  ['outline', 'text-foreground'],
] as const)('shows the %s variant with its colour', (variant, colour) => {
  render(<Badge variant={variant}>Status</Badge>);

  expect(screen.getByText('Status')).toHaveClass(colour);
});
