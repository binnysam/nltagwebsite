"use client";

import type { ComponentProps } from "react";
import { ListboxField } from "@/design-system/components/Listbox/ListboxField.client";
import { PhoneField } from "@/design-system/components/PhoneField/PhoneField.client";
import { PublicForm } from "../_components/forms/PublicForm.client";

/** The membership form: the shared public form with the church dropdown and the country phone field (loaded on this page only). */
export function MembershipForm(props: ComponentProps<typeof PublicForm>) {
  return <PublicForm {...props} widgets={{ select: ListboxField, phone: PhoneField }} />;
}
