"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, m } from "framer-motion";
import { Check, ChevronDown, Loader2, MessageCircle, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { sendDevis as submitDevis } from "@/lib/post-form";
import { EASE } from "@/components/motion";
import { devisSchema, type DevisInput } from "@/lib/validations";
import { whatsappLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { CountrySelect, Field, Honeypot, Select, TextArea, TextInput } from "./fields";
import { ConsentNote, SendFallback } from "./FormHelpers";

type ServiceOption = { slug: string; title: string };

export function DevisForm({
  services,
  defaultService,
  defaultProduct,
  whatsapp,
  email,
}: {
  services: ServiceOption[];
  defaultService?: string;
  defaultProduct?: string;
  whatsapp: string;
  email: string;
}) {
  const t = useTranslations("Devis");
  const tc = useTranslations("Contact");
  const tv = useTranslations("Validation");
  const locale = useLocale();
  const [showMore, setShowMore] = useState(false);
  const [result, setResult] = useState<{ reference: string } | null>(null);
  const [serverError, setServerError] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<DevisInput>({
    resolver: zodResolver(devisSchema),
    defaultValues: { country: "", product: defaultProduct ?? "", service: services.some((s) => s.slug === defaultService) ? defaultService : "" },
  });

  const err = (k: keyof DevisInput) => (errors[k]?.message ? tv(errors[k]!.message!) : undefined);

  const onSubmit = async (data: DevisInput) => {
    setServerError(false);
    const res = await submitDevis(data, locale);
    if (res.ok) {
      setResult({ reference: res.reference ?? "" });
      reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else setServerError(true);
  };

  // ---------- Écran de confirmation ----------
  if (result) {
    const msg =
      locale === "en"
        ? `Hello NJ Global Trade, I just sent a quote request (ref. ${result.reference}).`
        : `Bonjour NJ Global Trade, je viens d'envoyer une demande de devis (réf. ${result.reference}).`;
    return (
      <m.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="rounded-3xl bg-white p-8 text-center shadow-card sm:p-12"
        role="status"
      >
        <m.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.15 }}
          className="mx-auto flex size-20 items-center justify-center rounded-full bg-brand-500"
        >
          <Check className="size-10 text-ink" strokeWidth={3} />
        </m.div>
        <p className="mx-auto mt-6 max-w-md text-lg text-ink">{t("success")}</p>
        {result.reference && (
          <p className="mt-6 text-sm text-ink-subtle">
            {t("reference")} :{" "}
            <span className="rounded-lg bg-brand-50 px-3 py-1.5 font-mono text-base font-bold text-ink">{result.reference}</span>
          </p>
        )}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={whatsappLink(whatsapp, msg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-6 py-3.5 font-semibold text-white transition hover:-translate-y-0.5"
          >
            <MessageCircle className="size-5" /> WhatsApp
          </a>
          <button
            onClick={() => setResult(null)}
            className="rounded-xl border-2 border-brand-500 px-6 py-3.5 font-semibold text-ink transition hover:bg-brand-500"
          >
            {t("newRequest")}
          </button>
        </div>
      </m.div>
    );
  }

  // ---------- Formulaire ----------
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative space-y-5 rounded-3xl bg-white p-6 shadow-card sm:p-10" aria-label={t("title")}>
      <Honeypot {...register("website")} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={tc("name")} htmlFor="d-name" error={err("name")} required>
          <TextInput id="d-name" aria-required autoComplete="name" invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label={t("whatsapp")} htmlFor="d-whatsapp" error={err("whatsapp")} required>
          <TextInput id="d-whatsapp" aria-required type="tel" autoComplete="tel" placeholder="+237 6XX XX XX XX" invalid={!!errors.whatsapp} {...register("whatsapp")} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={tc("country")} htmlFor="d-country" error={err("country")} required>
          <CountrySelect id="d-country" aria-required invalid={!!errors.country} placeholder={tc("countryPlaceholder")} {...register("country")} />
        </Field>
        <Field label={tc("email")} htmlFor="d-email" error={err("email")}>
          <TextInput id="d-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
        </Field>
      </div>

      <Field label={t("service")} htmlFor="d-service">
        <Select id="d-service" {...register("service")}>
          <option value="">{t("notSure")}</option>
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.title}
            </option>
          ))}
        </Select>
      </Field>

      <Field label={t("product")} htmlFor="d-product" error={err("product")} required>
        <TextArea id="d-product" aria-required className="min-h-28" placeholder={t("productPlaceholder")} invalid={!!errors.product} {...register("product")} />
      </Field>

      {/* Champs optionnels repliés (cahier des charges §2.5) */}
      <button
        type="button"
        onClick={() => setShowMore((v) => !v)}
        aria-expanded={showMore}
        className="flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-700 hover:text-ink"
      >
        <ChevronDown className={cn("size-4 transition-transform duration-300", showMore && "rotate-180")} />
        {showMore ? t("less") : t("more")}
      </button>

      <AnimatePresence initial={false}>
        {showMore && (
          <m.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="space-y-5 pt-1">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("company")} htmlFor="d-company">
                  <TextInput id="d-company" autoComplete="organization" {...register("company")} />
                </Field>
                <Field label={t("destination")} htmlFor="d-destination">
                  <TextInput id="d-destination" placeholder="Douala, Cameroun" {...register("destination")} />
                </Field>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("quantity")} htmlFor="d-quantity">
                  <TextInput id="d-quantity" {...register("quantity")} />
                </Field>
                <Field label={t("budget")} htmlFor="d-budget">
                  <TextInput id="d-budget" {...register("budget")} />
                </Field>
              </div>
              <Field label={t("details")} htmlFor="d-details">
                <TextArea id="d-details" {...register("details")} />
              </Field>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {serverError && (
        <SendFallback
          whatsapp={whatsapp}
          email={email}
          subject={t("title")}
          summary={[
            locale === "en" ? "Quote request" : "Demande de devis",
            `${getValues("name")} — ${getValues("whatsapp")} — ${getValues("country")}`,
            getValues("service") ? `Service : ${getValues("service")}` : "",
            `${getValues("product")}`,
            getValues("details") ?? "",
          ]
            .filter(Boolean)
            .join("\n")}
        />
      )}

      <ConsentNote />

      <div className="flex flex-col-reverse items-center justify-between gap-4 pt-2 sm:flex-row">
        <p className="text-xs text-ink-subtle">
          <span className="text-brand-700" aria-hidden>*</span> {t("required")}
        </p>
        <m.button
          type="submit"
          disabled={isSubmitting}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          className="btn-gold inline-flex w-full items-center justify-center gap-3 rounded-xl px-8 py-4 font-extrabold disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? tc("sending") : t("send")}
          {isSubmitting ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
        </m.button>
      </div>
    </form>
  );
}
