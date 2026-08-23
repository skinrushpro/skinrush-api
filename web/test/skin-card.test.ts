import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  APPROVED_SKIN_CARD_VISUALS,
  SkinCard,
  skinCardVisualStyle,
  type SkinCardClassNames,
} from "../components/SkinCard.ts";
import type { PublicSkin } from "../lib/catalogue-contract.ts";

const classNames: SkinCardClassNames = {
  artwork: "artwork",
  floatActive: "float-active",
  floatBar: "float-bar",
  floatLabel: "float-label",
  imageStage: "image-stage",
  result: "result",
  sourcePlate: "source-plate",
  stattrak: "stattrak",
  statusIcon: "status-icon",
  statusStrip: "status-strip",
  statusStripEmpty: "status-strip-empty",
  souvenir: "souvenir",
  title: "title",
  tooltip: "tooltip",
  wearSpan: "wear-span",
};

const skin: PublicSkin = {
  id: "skin-1",
  name: "Redline",
  weapon: "AK-47",
  rarity: "Classified",
  rarityColor: "#d32ce6",
  minFloat: 0.1,
  maxFloat: 0.7,
  stattrak: true,
  souvenir: false,
  availableWears: ["Minimal Wear", "Field-Tested", "Well-Worn"],
  source: { text: "Phoenix Case", kind: "case", id: "phoenix-case", linkedNames: ["Phoenix Case"] },
  image: null,
};

test("a null image preserves the card stage without rendering an image element", () => {
  const html = renderToStaticMarkup(SkinCard({ skin, classNames }));

  assert.match(html, /class="image-stage"/);
  assert.doesNotMatch(html, /<img\b/);
  assert.match(html, /AK-47 \| Redline/);
  assert.match(html, /Available as StatTrak™/);
  assert.match(html, /tabindex="0"/);
  assert.match(html, /role="tooltip"/);
  assert.doesNotMatch(html, /Available as a Souvenir skin/);
  assert.match(html, /Minimal Wear → Well-Worn/);
  assert.match(html, /0\.10–0\.70/);
  assert.match(html, /data-source-kind="case"/);
  assert.match(html, /data-source-id="phoenix-case"/);
  assert.doesNotMatch(html, /Steam|price|Armoury|SkinRush Pick/i);
});

test("an available image renders the complete authored canvas contract", () => {
  const html = renderToStaticMarkup(SkinCard({
    skin: { ...skin, image: "https://cdn.example/redline.png" },
    classNames,
  }));

  assert.match(html, /<img\b/);
  assert.match(html, /src="https:\/\/cdn\.example\/redline\.png"/);
  assert.match(html, /width="1024"/);
  assert.match(html, /height="600"/);
  assert.match(html, /loading="lazy"/);
  assert.match(html, /decoding="async"/);
});

test("approved visual controls map to scoped CSS properties without changing skin data", () => {
  const visualStyle = skinCardVisualStyle({
    ...APPROVED_SKIN_CARD_VISUALS,
    artworkTop: 62,
    cardBorderWidth: 3,
  });
  const html = renderToStaticMarkup(SkinCard({ skin, classNames, visualStyle }));

  assert.equal(visualStyle["--sr-artwork-top"], "62%");
  assert.equal(visualStyle["--sr-card-border-width"], "3px");
  assert.match(html, /--sr-artwork-top:62%/);
  assert.match(html, /--sr-card-border-width:3px/);
  assert.match(html, /AK-47 \| Redline/);
  assert.doesNotMatch(html, /builder/i);
});

test("image and null cards share one reserved stage geometry on desktop and tablet", async () => {
  const css = await readFile(new URL("../components/SkinsCatalogue.module.css", import.meta.url), "utf8");

  assert.match(css, /\.results\s*\{[^}]*repeat\(auto-fit,\s*minmax\(max\(14rem,\s*18%\),\s*1fr\)\)[^}]*gap:\s*clamp\(2\.3rem,\s*3vw,\s*3\.4rem\)\s+clamp\(1rem,\s*1\.5vw,\s*1\.6rem\)/);
  assert.match(css, /\.result\s*\{[^}]*isolation:\s*isolate[^}]*aspect-ratio:\s*var\(--sr-card-aspect-ratio,\s*222\.4\s*\/\s*285\.2\)[^}]*overflow:\s*visible/);
  assert.match(css, /\.title\s*\{[^}]*top:\s*var\(--sr-title-top,\s*-5\.3%\)[^}]*right:\s*var\(--sr-title-inset,\s*5\.9%\)[^}]*left:\s*var\(--sr-title-inset,\s*5\.9%\)[^}]*height:\s*var\(--sr-title-height,\s*11\.4%\)/);
  assert.match(css, /\.statusStrip\s*\{[^}]*top:\s*var\(--sr-status-top,\s*4\.5%\)[^}]*min-width:\s*var\(--sr-status-min-width,\s*35\.1%\)[^}]*height:\s*var\(--sr-status-height,\s*10\.1%\)/);
  assert.match(css, /\.wearSpan\s*\{[^}]*top:\s*var\(--sr-wear-top,\s*18%\)/);
  assert.match(css, /\.floatBar\s*\{[^}]*top:\s*var\(--sr-float-top,\s*23\.9%\)[^}]*width:\s*var\(--sr-float-width-control,\s*48\.3%\)[^}]*height:\s*var\(--sr-float-height,\s*3\.8%\)/);
  assert.match(css, /\.sourcePlate\s*\{[^}]*top:\s*var\(--sr-source-top,\s*33\.9%\)[^}]*right:\s*var\(--sr-source-inset,\s*12\.6%\)[^}]*left:\s*var\(--sr-source-inset,\s*12\.6%\)[^}]*height:\s*var\(--sr-source-height,\s*9%\)/);
  assert.match(css, /\.imageStage\s*\{[^}]*top:\s*var\(--sr-artwork-top,\s*64\.8%\)[^}]*width:\s*var\(--sr-artwork-width,\s*127\.7%\)[^}]*height:\s*var\(--sr-artwork-height,\s*43\.7%\)[^}]*overflow:\s*visible/);
  assert.match(css, /\.artwork\s*\{[^}]*width:\s*100%[^}]*height:\s*100%[^}]*object-fit:\s*contain/);
  assert.doesNotMatch(css, /object-fit:\s*cover/i);
  assert.doesNotMatch(css, /\.artwork\s*\{[^}]*transform\s*:/);
  assert.doesNotMatch(css, /@media\s*\([^)]*max-width/i);
});
