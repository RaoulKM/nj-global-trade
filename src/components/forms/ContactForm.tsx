"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, m } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { sendContact as submitContact } from "@/lib/post-form";
import { contactSchema, type ContactInput } from "@/lib/validations";
import { CountrySelect, Field, Honeypot, TextArea, TextInput } from "./fields";
import { ConsentNote, SendFallback } from "./FormHelpers";

export function ContactForm({ tone = "dark", whatsapp, email }: { tone?: "dark" | "light"; whatsapp: string; email: string }) {
  const t = useTranslations("Contact");
  const tv = useTranslations("Validation");
  const locale = useLocale();
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: { country: "" } });

  const err = (k: keyof ContactInput) => (errors[k]?.message ? tv(errors[k]!.message!) : undefined);

  const onSubmit = async (data: ContactInput) => {
    setStatus("idle");
    const res = await submitContact(data, locale);
    if (res.ok) {
      setStatus("done");
      reset();
    } else setStatus("error");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative space-y-5">
      <Honeypot {...register("website")} />

      <Field label={t("name")} htmlFor="c-name" tone={tone} error={err("name")} required>
        <TextInput id="c-name" aria-required autoComplete="name" tone={tone} invalid={!!errors.name} {...register("name")} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("email")} htmlFor="c-email" tone={tone} error={err("email")} required>
          <TextInput id="c-email" aria-required type="email" autoComplete="email" tone={tone} invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label={t("phone")} htmlFor="c-phone" tone={tone} error={err("phone")}>
          <TextInput id="c-phone" type="tel" autoComplete="tel" tone={tone} {...register("phone")} />
        </Field>
      </div>

      <Field label={t("country")} htmlFor="c-country" tone={tone} error={err("country")} required>
        <CountrySelect id="c-country" aria-required tone={tone} invalid={!!errors.country} placeholder={t("countryPlaceholder")} {...register("country")} />
      </Field>

      <Field label={t("message")} htmlFor="c-message" tone={tone} error={err("message")} required>
        <TextArea id="c-message" aria-required tone={tone} invalid={!!errors.message} {...register("message")} />
      </Field>

      <ConsentNote tone={tone} />

      <div className="flex justify-center pt-1">
        <m.button
          type="submit"
          disabled={isSubmitting}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          className="btn-gold inline-flex items-center gap-3 rounded-xl px-10 py-4 text-lg font-extrabold disabled:opacity-60"
        >
          {isSubmitting ? t("sending") : t("send")}
          {isSubmitting ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
        </m.button>
      </div>

      <AnimatePresence>
        {status === "done" && (
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="status"
            className={
              tone === "dark"
                ? "flex items-start gap-3 rounded-xl bg-emerald-400/15 p-4 text-sm text-emerald-300"
                : "flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"
            }
          >
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
            {t("success")}
          </m.div>
        )}
      </AnimatePresence>
      {status === "error" && (
        <SendFallback
          tone={tone}
          whatsapp={whatsapp}
          email={email}
          subject="Message — site NJ Global Trade"
          summary={`${getValues("name")}\n${getValues("email")} ${getValues("phone") ?? ""}\n\n${getValues("message")}`}
        />
      )}
    </form>
  );
}
