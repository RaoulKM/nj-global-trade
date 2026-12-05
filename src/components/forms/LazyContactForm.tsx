"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

/**
 * Le formulaire de contact (react-hook-form + zod + animations) n'est
 * téléchargé que lorsque le visiteur approche de la section : le
 * chargement initial de la page reste léger, même en 3G.
 */
const ContactForm = dynamic(() => import("./ContactForm").then((m) => m.ContactForm), {
  ssr: false,
  loading: () => <FormSkeleton />,
});

function FormSkeleton() {
  return (
    <div className="space-y-5" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <div key={i}>
          <div className="mb-2 h-4 w-32 rounded bg-white/10" />
          <div className={`rounded-xl border border-brand-500/40 ${i === 3 ? "h-36" : "h-[3.25rem]"}`} />
        </div>
      ))}
      <div className="mx-auto h-14 w-44 rounded-xl bg-brand-500/30" />
    </div>
  );
}

export function LazyContactForm(props: { whatsapp: string; email: string; tone?: "dark" | "light" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return setShow(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref}>{show ? <ContactForm {...props} /> : <FormSkeleton />}</div>;
}
