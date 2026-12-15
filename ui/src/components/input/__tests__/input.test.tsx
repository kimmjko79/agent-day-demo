import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';

import { Input } from '../input';

test('forwards its ref and the typed value to the native input', async () => {
  const ref = React.createRef<HTMLInputElement>();
  render(<Input ref={ref} aria-label="Name" />);

  await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Lee');

  expect(ref.current).toHaveValue('Lee');
  expect(ref.current).toHaveAttribute('type', 'text');
});
