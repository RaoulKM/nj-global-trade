import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui";
import { Reveal, mark } from "@/components/motion";

export default async function NotFound() {
  const t = await getTranslations("NotFound");
  return (
    <section className="relative flex min-h-[80svh] items-center overflow-hidden pt-28">
      <div className="pointer-events-none absolute -left-32 top-1/3 size-[30rem] rounded-full bg-brand-50" />
      <div className="container-site relative text-center">
        <Reveal scale={0.8}>
          <p className="text-[7rem] font-extrabold leading-none text-ink sm:text-[10rem]" aria-hidden>
            <span className="mark">404</span>
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="mt-6 text-3xl font-bold sm:text-4xl">{t.rich("title", { m: mark })}</h1>
          <p className="mx-auto mt-4 max-w-md text-lg">{t("text")}</p>
        </Reveal>
        <Reveal delay={0.2}>
          <ButtonLink href="/" className="mt-10">
            {t("back")}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
