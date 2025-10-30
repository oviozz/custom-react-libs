import { Options } from 'next/dist/server/base-server';
import { FormEvent, useState, type ChangeEvent, FormEventHandler } from 'react';
import { z } from 'zod';

type useFormProps = {
  options: {
    schema: z.ZodSchema;
  };
};
// useForm({ })

export default function useForm({ options }: useFormProps) {
  type OptionSchemaType = z.infer<typeof options.schema>;
  const [initial, setInitial] = useState<Partial<OptionSchemaType>>({});
  const [errors, setErrors] = useState<Record<keyof OptionSchemaType, any>>({});

  const setValue = <T extends keyof OptionSchemaType>(
    key: T,
    value: OptionSchemaType[T]
  ) => {
    setInitial((prev: OptionSchemaType | null) => ({
      ...prev,
      [key]: value,
    }));
  };

  const register = (key: keyof OptionSchemaType) => {
    return {
      id: key,
      onChange: (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      ) => {
        const { value } = event.target;
        setValue(key, value);
      },
    } as React.InputHTMLAttributes<HTMLInputElement>;
  };

  const handleSubmit = (fn: (value?: OptionSchemaType) => Promise<void> | void) => {
    return async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      setErrors({});

      const validate = options.schema.safeParse(initial);
      if (!validate.success) {
        setErrors(validate.error.flatten().fieldErrors);
        return;
      }

      await fn(validate.data as OptionSchemaType);
    };
  };

  return {
    register,
    setValue,
    handleSubmit,
    errors,
  };
}
