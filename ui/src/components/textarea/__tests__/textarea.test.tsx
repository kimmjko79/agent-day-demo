import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as React from 'react';

import { Textarea } from '../textarea';

test('keeps line breaks the person types and starts with four rows', async () => {
  const ref = React.createRef<HTMLTextAreaElement>();
  render(<Textarea ref={ref} aria-label="Notes" />);

  await userEvent.type(
    screen.getByRole('textbox', { name: 'Notes' }),
    'one{enter}two',
  );

  expect(ref.current).toHaveValue('one\ntwo');
  expect(ref.current).toHaveAttribute('rows', '4');
});
