import { render, screen } from '@testing-library/react';

import { Button } from '../button';

test('renders its child element in place of a button when asChild is set', () => {
  render(
    <Button asChild variant="outline">
      <a href="/">다시 확인</a>
    </Button>,
  );

  const link = screen.getByRole('link', { name: '다시 확인' });

  expect(link).toHaveAttribute('href', '/');
  expect(link).toHaveClass('border-input');
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
