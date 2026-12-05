import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * HTML écrit dans l'éditeur du dashboard → HTML sûr et stylé pour les clients mail.
 * 1. nettoyage strict (balises et liens autorisés seulement)
 * 2. styles en ligne (Gmail, Outlook ignorent souvent les feuilles de style)
 */
export const EMAIL_FONT = "Manrope, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
export const DISPLAY_FONT = "'Big Shoulders Display', 'Arial Narrow', 'Roboto Condensed', Impact, sans-serif";

const STYLE: Record<string, string> = {
  p: `margin:0 0 14px;font-family:${EMAIL_FONT};font-size:16px;line-height:1.65;color:#2b2822`,
  h2: `margin:24px 0 10px;font-family:${DISPLAY_FONT};font-size:26px;line-height:1.05;font-weight:800;text-transform:uppercase;letter-spacing:.01em;color:#0a0a0a`,
  h3: `margin:20px 0 8px;font-family:${EMAIL_FONT};font-size:18px;line-height:1.3;font-weight:800;color:#0a0a0a`,
  ul: "margin:0 0 14px;padding:0 0 0 22px",
  ol: "margin:0 0 14px;padding:0 0 0 22px",
  li: `margin:0 0 6px;font-family:${EMAIL_FONT};font-size:16px;line-height:1.6;color:#2b2822`,
  a: "color:#8a6a00;font-weight:700;text-decoration:underline",
  strong: "font-weight:800;color:#0a0a0a",
  b: "font-weight:800;color:#0a0a0a",
  blockquote: "margin:0 0 14px;padding:12px 16px;border-left:4px solid #f7ca0f;background:#faf6ec;border-radius:0 12px 12px 0",
  mark: "background:#fde68a;color:#0a0a0a;padding:0 3px;border-radius:3px",
  hr: "border:0;border-top:1px solid #ebe5d8;margin:22px 0",
};

export function sanitizeEmailHtml(input: string) {
  const clean = sanitizeHtml(input, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "ul", "ol", "li", "a", "blockquote", "mark", "hr"],
    allowedAttributes: { a: ["href"], p: ["style"], h2: ["style"], h3: ["style"] },
    allowedStyles: { "*": { "text-align": [/^(left|right|center|justify)$/] } },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    disallowedTagsMode: "discard",
  });
  // contenu d'un <li> : Tiptap met un <p> dedans → on l'aplatit pour les clients mail
  const flat = clean.replace(/<li>\s*<p( style="[^"]*")?>/g, "<li$1>").replace(/<\/p>\s*<\/li>/g, "</li>");
  return sanitizeHtml(flat, {
    allowedTags: false,
    allowedAttributes: false,
    allowedStyles: undefined,
    transformTags: Object.fromEntries(
      Object.entries(STYLE).map(([tag, style]) => [
        tag,
        (tagName: string, attribs: Record<string, string>) => ({
          tagName,
          attribs: {
            ...attribs,
            style: `${style}${attribs.style ? `;${attribs.style}` : ""}`,
            ...(tagName === "a" ? { target: "_blank", rel: "noopener" } : {}),
          },
        }),
      ]),
    ),
  });
}

/** Le contenu est-il vide une fois nettoyé ? */
export const isBlank = (html: string) => sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s|&nbsp;/g, "").length === 0;
