import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  BUILDER_SKIN_CARD_MODEL,
  BUILDER_SKIN_CARD_SAMPLE,
  SKIN_CARD_BUILDER_DEFAULTS,
  createSkinCardBuilderRegistration,
  toSkinCardVisualSettings,
} from "../lib/builder-skin-card.ts";

test("Builder registers one visual-only SkinCard component with no skin-data inputs", () => {
  const component = () => null;
  const registration = createSkinCardBuilderRegistration(component);
  const groups = registration.inputs?.map(({ name }) => name);

  assert.equal(registration.name, "SkinRush SkinCard");
  assert.deepEqual(registration.models, [BUILDER_SKIN_CARD_MODEL]);
  assert.equal(registration.component, component);
  assert.deepEqual(groups, ["card", "titlePlate", "statusRow", "wear", "floatBar", "sourcePlate", "artworkStage"]);
  assert.equal(registration.inputs?.some(({ name }) => ["skin", "image", "weapon", "name", "rarity"].includes(name)), false);
});

test("Builder visual defaults reproduce the approved historical geometry", () => {
  const settings = toSkinCardVisualSettings(SKIN_CARD_BUILDER_DEFAULTS);

  assert.equal(settings.cardAspectRatio, 222.4 / 285.2);
  assert.equal(settings.cardBorderWidth, 2);
  assert.equal(settings.cardBorderRadius, 8);
  assert.equal(settings.titleTop, -5.3);
  assert.equal(settings.statusTop, 4.5);
  assert.equal(settings.wearTop, 18);
  assert.equal(settings.floatTop, 23.9);
  assert.equal(settings.sourceTop, 33.9);
  assert.equal(settings.artworkTop, 64.8);
  assert.equal(settings.artworkWidth, 127.7);
  assert.equal(settings.artworkHeight, 43.7);
});

test("Builder preview uses fixed representative data rather than catalogue data", async () => {
  assert.equal(BUILDER_SKIN_CARD_SAMPLE.id, "builder-skin-card-preview");
  assert.equal(BUILDER_SKIN_CARD_SAMPLE.image, null);

  const route = await readFile(new URL("../app/builder/skin-card/page.tsx", import.meta.url), "utf8");
  const catalogue = await readFile(new URL("../components/SkinsCatalogue.tsx", import.meta.url), "utf8");
  assert.match(route, /NEXT_PUBLIC_BUILDER_API_KEY/);
  assert.doesNotMatch(route, /api\/catalogue|SKINRUSH_API_BASE_URL|SkinsCatalogue/);
  assert.doesNotMatch(catalogue, /builder\.io|BuilderSkinCard|NEXT_PUBLIC_BUILDER_API_KEY/);
});
