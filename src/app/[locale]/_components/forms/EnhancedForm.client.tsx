"use client";

import type { ComponentProps } from "react";
import { ListboxField } from "@/design-system/components/Listbox/ListboxField.client";
import { PhoneField } from "@/design-system/components/PhoneField/PhoneField.client";
import { PublicForm } from "./PublicForm.client";

/** The shared public form with the church dropdown and the country phone field (loaded only on pages with those controls). */
export function EnhancedForm(props: ComponentProps<typeof PublicForm>) {
  return <PublicForm {...props} widgets={{ select: ListboxField, phone: PhoneField }} />;
}
