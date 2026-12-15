import * as React from 'react';
import { type UseFormRegisterReturn } from 'react-hook-form';

import { Input, type InputProps } from '../input';

import { FieldWrapper, FieldWrapperPassThroughProps } from './field-wrapper';

export type InputFieldProps = InputProps &
  FieldWrapperPassThroughProps & {
    registration: Partial<UseFormRegisterReturn>;
  };

const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, error, registration, ...props }, ref) => {
    return (
      <FieldWrapper label={label} error={error}>
        <Input
          ref={ref}
          aria-invalid={error ? true : undefined}
          {...registration}
          {...props}
        />
      </FieldWrapper>
    );
  },
);
InputField.displayName = 'InputField';

export { InputField };
