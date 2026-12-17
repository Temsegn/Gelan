"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { submitContact } from "@/lib/api/contact";
import { cn } from "@/lib/utils";

export function ContactForm({ departments, compact }: { departments: { id: string; name: string }[]; compact?: boolean }) {
  const t = useTranslations("form");
  const [ref, setRef] = useState<string | null>(null);
  const uid = useId();

  const schema = z.object({
    name: z.string().trim().min(2, t("required")),
    email: z.string().trim().email(t("invalidEmail")),
    department: z.string().min(1, t("required")),
    message: z.string().trim().min(10, t("required")),
  });
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { department: departments[0]?.id ?? "" } });

  const onSubmit = async (v: Values) => {
    const res = await submitContact(v);
    setRef(res.reference);
    reset();
  };

  const field = "mt-1.5 block w-full rounded-xs border border-rule-strong bg-white px-3.5 py-2.5 text-[15px] outline-none transition-colors focus:border-ink aria-[invalid=true]:border-danger";
  const label = "text-[13px] font-medium text-ink";
  const err = (m?: string) =>
    m ? (
      <p role="alert" className="mt-1 text-[13px] text-danger">
        {m}
      </p>
    ) : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className={cn("grid gap-5", !compact && "sm:grid-cols-2")}>
        <div>
          <label htmlFor={`${uid}-name`} className={label}>{t("name")}</label>
          <input id={`${uid}-name`} autoComplete="name" aria-invalid={!!errors.name} className={field} {...register("name")} />
          {err(errors.name?.message)}
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className={label}>{t("email")}</label>
          <input id={`${uid}-email`} type="email" autoComplete="email" aria-invalid={!!errors.email} className={field} {...register("email")} />
          {err(errors.email?.message)}
        </div>
      </div>
      <div>
        <label htmlFor={`${uid}-dept`} className={label}>{t("department")}</label>
        <select id={`${uid}-dept`} className={field} {...register("department")}>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${uid}-msg`} className={label}>{t("message")}</label>
        <textarea id={`${uid}-msg`} rows={compact ? 4 : 6} aria-invalid={!!errors.message} className={field} {...register("message")} />
        {err(errors.message?.message)}
      </div>
      <div className="flex flex-wrap items-center gap-5">
        <Button type="submit" variant="ink" arrow disabled={isSubmitting}>{t("send")}</Button>
        {ref && (
          <p role="status" className="text-[14px] text-success">
            {t("sent", { ref })}
          </p>
        )}
      </div>
    </form>
  );
}
