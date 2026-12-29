"use client";

import { useActionState, useEffect, useRef } from "react";
import { createBrandAction, type BrandFormState } from "@/app/admin/actions";
import { inputCls, Field, SubmitBtn } from "@/components/admin/ui";

const init: BrandFormState = {};

/** Add Brand: only two fields — Brand name and Brand photo / logo. Everything else is generated on the server. */
export function BrandForm() {
  const [state, action, pending] = useActionState(createBrandAction, init);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);
  return (
    <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-2 sm:items-end">
      <Field label="Brand name">
        <input name="name" required minLength={2} maxLength={80} autoComplete="off" className={inputCls} />
      </Field>
      <Field label="Brand photo / logo">
        <input
          name="logo"
          type="file"
          required
          accept="image/jpeg,image/png,image/webp"
          className="block w-full rounded-xl border border-ink-200 bg-ink-50 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-600 file:px-3 file:py-1.5 file:font-semibold file:text-white"
        />
      </Field>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
        <SubmitBtn>{pending ? "Saving brand…" : "Save brand"}</SubmitBtn>
        {state.error ? <p role="alert" className="text-sm font-semibold text-red-600">{state.error}</p> : null}
        {state.ok ? <p role="status" className="text-sm font-semibold text-emerald-700">Brand saved.</p> : null}
      </div>
    </form>
  );
}
