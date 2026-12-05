/** Lien WhatsApp "click to chat" avec message pré-rempli */
export function whatsappLink(number: string, message?: string) {
  const clean = number.replace(/[^\d]/g, "");
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${clean}${text}`;
}

/** Lien tel: propre */
export function telLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
