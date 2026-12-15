import * as React from 'react';
import { type UseFormRegisterReturn } from 'react-hook-form';

import { Textarea, type TextareaProps } from '../textarea';

import { FieldWrapper, FieldWrapperPassThroughProps } from './field-wrapper';

export type TextareaFieldProps = TextareaProps &
  FieldWrapperPassThroughProps & {
    registration: Partial<UseFormRegisterReturn>;
  };

const TextareaField = React.forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  ({ label, error, registration, ...props }, ref) => {
    return (
      <FieldWrapper label={label} error={error}>
        <Textarea
          ref={ref}
          aria-invalid={error ? true : undefined}
          {...registration}
          {...props}
        />
      </FieldWrapper>
    );
  },
);
TextareaField.displayName = 'TextareaField';

export { TextareaField };
