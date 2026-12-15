import { render, screen } from '@testing-library/react';

import { Card, CardContent, CardHeader, CardTitle } from '../card';

test('renders its title and content inside one bordered surface', () => {
  render(
    <Card data-testid="card" className="w-80">
      <CardHeader>
        <CardTitle>Title</CardTitle>
      </CardHeader>
      <CardContent>Body</CardContent>
    </Card>,
  );

  const card = screen.getByTestId('card');

  expect(card).toHaveClass('rounded-lg', 'border', 'w-80');
  expect(card).toContainElement(screen.getByRole('heading', { name: 'Title' }));
  expect(card).toHaveTextContent('Body');
});
