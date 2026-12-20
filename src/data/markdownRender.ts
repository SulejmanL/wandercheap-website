import type { CollectionEntry } from "astro:content";
import { SITE } from "./site";

function cleanBodyToMarkdown(raw: string): string {
  return raw
    .replace(/<div class="inline-pair">|<\/div>/g, "")
    .replace(
      /<figure class="inline-postcard">\s*<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"[^>]*\/>\s*<figcaption>([\s\S]*?)<\/figcaption>\s*<\/figure>/g,
      (_, src, alt, caption) => `![${alt}](${SITE.url}${src})\n*${caption.trim()}*`,
    )
    .replace(
      /<div class="field-box">\s*<p class="field-box-title">([\s\S]*?)<\/p>\s*<ul>([\s\S]*?)<\/ul>\s*<\/div>/g,
      (_, title, listHtml) => {
        const items = [...listHtml.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(
          (m) => `- ${m[1].replace(/<\/?strong>/g, "**").replace(/<\/?em>/g, "*").replace(/<[^>]+>/g, "").trim()}`,
        );
        return `### ${title.trim()}\n\n${items.join("\n")}`;
      },
    )
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function renderGuideMarkdown(
  entry: CollectionEntry<"guides"> | CollectionEntry<"guidesSr">,
  lang: "en" | "sr",
): string {
  const d = entry.data;
  const canonical = `${SITE.url}${lang === "sr" ? "/sr" : ""}/guides/${entry.id}`;
  const isSr = lang === "sr";

  const lines: string[] = [
    `# ${d.title}`,
    "",
    `> ${d.subtitle}`,
    "",
    `- **URL**: ${canonical}`,
    `- **${isSr ? "Region" : "Region"}**: ${d.region}`,
    `- **${isSr ? "Dnevni budžet" : "Daily Budget"}**: ${d.budgetBadge}`,
    `- **${isSr ? "Najbolje vreme" : "Best Time"}**: ${d.quickFacts.bestTime}`,
    `- **${isSr ? "Idealni raspon" : "Sweet Spot"}**: ${d.quickFacts.sweetSpot}`,
    `- **${isSr ? "Valuta" : "Currency"}**: ${d.quickFacts.currency}`,
    `- **${isSr ? "Jutarnja kafa" : "Morning Coffee"}**: ${d.quickFacts.coffeePrice}`,
    `- **${isSr ? "Autor" : "Author"}**: ${SITE.author} (${SITE.email})`,
    "",
  ];

  if (d.budgetTiers && d.budgetTiers.length > 0) {
    lines.push(isSr ? "## Podela dnevnog budžeta (EUR)" : "## Daily Budget Tiers (EUR)", "");
    lines.push(
      isSr
        ? "| Stil | Ukupno/dan | Smeštaj | Hrana | Prevoz | Obilasci |"
        : "| Style | Total/day | Stay | Food | Transport | Extras |",
    );
    lines.push("| :--- | :--- | :--- | :--- | :--- | :--- |");
    for (const t of d.budgetTiers) {
      const total = isSr ? `${t.total} €` : `€${t.total}`;
      lines.push(`| ${t.label} | ${total} | ${t.stay} | ${t.food} | ${t.transport} | ${t.fun} |`);
    }
    lines.push("");
  }

  lines.push(cleanBodyToMarkdown(entry.body || ""), "");

  if (d.faq && d.faq.length > 0) {
    lines.push(isSr ? "## Najčešća pitanja" : "## Frequently Asked Questions", "");
    for (const item of d.faq) {
      lines.push(`### ${item.q}`, "", item.a, "");
    }
  }

  lines.push(
    "---",
    isSr
      ? `Izvor: [WanderCheap / Putuj jeftino](${SITE.url}/sr) · Kontakt: ${SITE.email} · [llms.txt](${SITE.url}/llms.txt)`
      : `Source: [WanderCheap — Travel cheap around the world](${SITE.url}) · Contact: ${SITE.email} · [llms.txt](${SITE.url}/llms.txt)`,
    "",
  );

  return lines.join("\n");
}
