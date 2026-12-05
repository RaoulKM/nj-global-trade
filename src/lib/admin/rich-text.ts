/**
 * Conversions texte ↔ HTML pour l'éditeur d'emails (utilisable côté navigateur et serveur).
 */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Texte brut d'un modèle → HTML : paragraphes, retours à la ligne, listes « - » */
export function textToHtml(text: string) {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split("\n");
      if (lines.every((l) => /^\s*[-•]\s+/.test(l))) {
        return `<ul>${lines.map((l) => `<li><p>${esc(l.replace(/^\s*[-•]\s+/, ""))}</p></li>`).join("")}</ul>`;
      }
      // un paragraphe suivi d'une liste dans le même bloc (« pourriez-vous préciser :\n- … »)
      const firstItem = lines.findIndex((l) => /^\s*[-•]\s+/.test(l));
      if (firstItem > 0 && lines.slice(firstItem).every((l) => /^\s*[-•]\s+/.test(l))) {
        return `<p>${lines.slice(0, firstItem).map(esc).join("<br>")}</p><ul>${lines
          .slice(firstItem)
          .map((l) => `<li><p>${esc(l.replace(/^\s*[-•]\s+/, ""))}</p></li>`)
          .join("")}</ul>`;
      }
      return `<p>${lines.map(esc).join("<br>")}</p>`;
    })
    .join("");
}

/** HTML → texte lisible (version texte de l'email, historique) */
export function htmlToText(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<\/(li)>/gi, "\n")
    .replace(/<\/(p|h2|h3|blockquote|ul|ol)>/gi, "\n\n")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, (_, href, label) => (label.replace(/<[^>]+>/g, "") === href ? href : `${label} (${href})`))
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
