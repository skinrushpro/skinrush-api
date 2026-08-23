import type { RegisteredComponent } from "@builder.io/sdk-react";

import {
  APPROVED_SKIN_CARD_VISUALS,
  type SkinCardVisualSettings,
} from "../components/SkinCard.ts";
import type { PublicSkin } from "./catalogue-contract.ts";

export const BUILDER_SKIN_CARD_MODEL = "skin-card-preview";

export const BUILDER_SKIN_CARD_SAMPLE: Readonly<PublicSkin> = Object.freeze({
  id: "builder-skin-card-preview",
  name: "Crane Flight",
  weapon: "AK-47",
  rarity: "Covert",
  rarityColor: "#eb4b4b",
  minFloat: 0,
  maxFloat: 0.7,
  stattrak: true,
  souvenir: true,
  availableWears: ["Factory New", "Minimal Wear", "Field-Tested"],
  source: {
    text: "Representative source",
    kind: null,
    id: null,
    linkedNames: [],
  },
  image: null,
});

export interface SkinCardBuilderProps {
  artworkStage?: Partial<Pick<SkinCardVisualSettings, "artworkTop" | "artworkWidth" | "artworkHeight">>;
  card?: Partial<Pick<SkinCardVisualSettings, "cardAspectRatio" | "cardBorderWidth" | "cardBorderRadius" | "cardBackground" | "cardGlowStrength">>;
  floatBar?: Partial<Pick<SkinCardVisualSettings, "floatTop" | "floatWidth" | "floatHeight">>;
  sourcePlate?: Partial<Pick<SkinCardVisualSettings, "sourceTop" | "sourceInset" | "sourceHeight">>;
  statusRow?: Partial<Pick<SkinCardVisualSettings, "statusTop" | "statusMinWidth" | "statusHeight" | "statusGap">>;
  titlePlate?: Partial<Pick<SkinCardVisualSettings, "titleTop" | "titleInset" | "titleHeight" | "titlePadding">>;
  wear?: Partial<Pick<SkinCardVisualSettings, "wearTop" | "wearInset">>;
}

export const SKIN_CARD_BUILDER_DEFAULTS = Object.freeze({
  artworkStage: Object.freeze({
    artworkHeight: APPROVED_SKIN_CARD_VISUALS.artworkHeight,
    artworkTop: APPROVED_SKIN_CARD_VISUALS.artworkTop,
    artworkWidth: APPROVED_SKIN_CARD_VISUALS.artworkWidth,
  }),
  card: Object.freeze({
    cardAspectRatio: APPROVED_SKIN_CARD_VISUALS.cardAspectRatio,
    cardBackground: APPROVED_SKIN_CARD_VISUALS.cardBackground,
    cardBorderRadius: APPROVED_SKIN_CARD_VISUALS.cardBorderRadius,
    cardBorderWidth: APPROVED_SKIN_CARD_VISUALS.cardBorderWidth,
    cardGlowStrength: APPROVED_SKIN_CARD_VISUALS.cardGlowStrength,
  }),
  floatBar: Object.freeze({
    floatHeight: APPROVED_SKIN_CARD_VISUALS.floatHeight,
    floatTop: APPROVED_SKIN_CARD_VISUALS.floatTop,
    floatWidth: APPROVED_SKIN_CARD_VISUALS.floatWidth,
  }),
  sourcePlate: Object.freeze({
    sourceHeight: APPROVED_SKIN_CARD_VISUALS.sourceHeight,
    sourceInset: APPROVED_SKIN_CARD_VISUALS.sourceInset,
    sourceTop: APPROVED_SKIN_CARD_VISUALS.sourceTop,
  }),
  statusRow: Object.freeze({
    statusGap: APPROVED_SKIN_CARD_VISUALS.statusGap,
    statusHeight: APPROVED_SKIN_CARD_VISUALS.statusHeight,
    statusMinWidth: APPROVED_SKIN_CARD_VISUALS.statusMinWidth,
    statusTop: APPROVED_SKIN_CARD_VISUALS.statusTop,
  }),
  titlePlate: Object.freeze({
    titleHeight: APPROVED_SKIN_CARD_VISUALS.titleHeight,
    titleInset: APPROVED_SKIN_CARD_VISUALS.titleInset,
    titlePadding: APPROVED_SKIN_CARD_VISUALS.titlePadding,
    titleTop: APPROVED_SKIN_CARD_VISUALS.titleTop,
  }),
  wear: Object.freeze({
    wearInset: APPROVED_SKIN_CARD_VISUALS.wearInset,
    wearTop: APPROVED_SKIN_CARD_VISUALS.wearTop,
  }),
});

function bounded(value: unknown, fallback: number, minimum: number, maximum: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(maximum, Math.max(minimum, value))
    : fallback;
}

function safeCss(value: unknown, fallback: string): string {
  return typeof value === "string"
    && value.length <= 240
    && !/[;{}]/.test(value)
    && !/url\s*\(/i.test(value)
    ? value
    : fallback;
}

export function toSkinCardVisualSettings(props: SkinCardBuilderProps = {}): SkinCardVisualSettings {
  const { artworkStage = {}, card = {}, floatBar = {}, sourcePlate = {}, statusRow = {}, titlePlate = {}, wear = {} } = props;
  return {
    artworkHeight: bounded(artworkStage.artworkHeight, APPROVED_SKIN_CARD_VISUALS.artworkHeight, 1, 150),
    artworkTop: bounded(artworkStage.artworkTop, APPROVED_SKIN_CARD_VISUALS.artworkTop, -20, 120),
    artworkWidth: bounded(artworkStage.artworkWidth, APPROVED_SKIN_CARD_VISUALS.artworkWidth, 1, 200),
    cardAspectRatio: bounded(card.cardAspectRatio, APPROVED_SKIN_CARD_VISUALS.cardAspectRatio, 0.5, 1.25),
    cardBackground: safeCss(card.cardBackground, APPROVED_SKIN_CARD_VISUALS.cardBackground),
    cardBorderRadius: bounded(card.cardBorderRadius, APPROVED_SKIN_CARD_VISUALS.cardBorderRadius, 0, 48),
    cardBorderWidth: bounded(card.cardBorderWidth, APPROVED_SKIN_CARD_VISUALS.cardBorderWidth, 0, 12),
    cardGlowStrength: bounded(card.cardGlowStrength, APPROVED_SKIN_CARD_VISUALS.cardGlowStrength, 0, 88),
    floatHeight: bounded(floatBar.floatHeight, APPROVED_SKIN_CARD_VISUALS.floatHeight, 0.5, 30),
    floatTop: bounded(floatBar.floatTop, APPROVED_SKIN_CARD_VISUALS.floatTop, -20, 120),
    floatWidth: bounded(floatBar.floatWidth, APPROVED_SKIN_CARD_VISUALS.floatWidth, 1, 100),
    sourceHeight: bounded(sourcePlate.sourceHeight, APPROVED_SKIN_CARD_VISUALS.sourceHeight, 1, 40),
    sourceInset: bounded(sourcePlate.sourceInset, APPROVED_SKIN_CARD_VISUALS.sourceInset, 0, 45),
    sourceTop: bounded(sourcePlate.sourceTop, APPROVED_SKIN_CARD_VISUALS.sourceTop, -20, 120),
    statusGap: safeCss(statusRow.statusGap, APPROVED_SKIN_CARD_VISUALS.statusGap),
    statusHeight: bounded(statusRow.statusHeight, APPROVED_SKIN_CARD_VISUALS.statusHeight, 1, 40),
    statusMinWidth: bounded(statusRow.statusMinWidth, APPROVED_SKIN_CARD_VISUALS.statusMinWidth, 1, 100),
    statusTop: bounded(statusRow.statusTop, APPROVED_SKIN_CARD_VISUALS.statusTop, -20, 120),
    titleHeight: bounded(titlePlate.titleHeight, APPROVED_SKIN_CARD_VISUALS.titleHeight, 1, 40),
    titleInset: bounded(titlePlate.titleInset, APPROVED_SKIN_CARD_VISUALS.titleInset, 0, 45),
    titlePadding: safeCss(titlePlate.titlePadding, APPROVED_SKIN_CARD_VISUALS.titlePadding),
    titleTop: bounded(titlePlate.titleTop, APPROVED_SKIN_CARD_VISUALS.titleTop, -20, 120),
    wearInset: bounded(wear.wearInset, APPROVED_SKIN_CARD_VISUALS.wearInset, 0, 45),
    wearTop: bounded(wear.wearTop, APPROVED_SKIN_CARD_VISUALS.wearTop, -20, 120),
  };
}

const percent = (name: string, friendlyName: string, defaultValue: number, min = -20, max = 120) => ({
  name,
  friendlyName,
  type: "number",
  defaultValue,
  min,
  max,
  step: 0.1,
  helperText: "Percentage of the card dimensions.",
});

export function createSkinCardBuilderRegistration(component: RegisteredComponent["component"]): RegisteredComponent {
  return {
    component,
    name: "SkinRush SkinCard",
    description: "Visual-only preview of the authoritative SkinRush SkinCard component. Sample data is fixed in code.",
    group: "SkinRush",
    models: [BUILDER_SKIN_CARD_MODEL],
    inputs: [
      {
        name: "card",
        friendlyName: "Card",
        type: "object",
        folded: false,
        defaultValue: SKIN_CARD_BUILDER_DEFAULTS.card,
        subFields: [
          { name: "cardAspectRatio", friendlyName: "Aspect ratio", type: "number", defaultValue: SKIN_CARD_BUILDER_DEFAULTS.card.cardAspectRatio, min: 0.5, max: 1.25, step: 0.001 },
          { name: "cardBorderWidth", friendlyName: "Border width (px)", type: "number", defaultValue: SKIN_CARD_BUILDER_DEFAULTS.card.cardBorderWidth, min: 0, max: 12, step: 0.5 },
          { name: "cardBorderRadius", friendlyName: "Border radius (px)", type: "number", defaultValue: SKIN_CARD_BUILDER_DEFAULTS.card.cardBorderRadius, min: 0, max: 48, step: 1 },
          { name: "cardBackground", friendlyName: "Background", type: "text", defaultValue: SKIN_CARD_BUILDER_DEFAULTS.card.cardBackground },
          { name: "cardGlowStrength", friendlyName: "Shadow/glow strength (%)", type: "number", defaultValue: SKIN_CARD_BUILDER_DEFAULTS.card.cardGlowStrength, min: 0, max: 88, step: 1 },
        ],
      },
      {
        name: "titlePlate",
        friendlyName: "Title plate",
        type: "object",
        defaultValue: SKIN_CARD_BUILDER_DEFAULTS.titlePlate,
        subFields: [
          percent("titleTop", "Top", SKIN_CARD_BUILDER_DEFAULTS.titlePlate.titleTop),
          percent("titleInset", "Left/right inset", SKIN_CARD_BUILDER_DEFAULTS.titlePlate.titleInset, 0, 45),
          percent("titleHeight", "Height", SKIN_CARD_BUILDER_DEFAULTS.titlePlate.titleHeight, 1, 40),
          { name: "titlePadding", friendlyName: "Padding", type: "text", defaultValue: SKIN_CARD_BUILDER_DEFAULTS.titlePlate.titlePadding, helperText: "One valid CSS padding value; URLs and declarations are rejected." },
        ],
      },
      {
        name: "statusRow",
        friendlyName: "Status row",
        type: "object",
        defaultValue: SKIN_CARD_BUILDER_DEFAULTS.statusRow,
        subFields: [
          percent("statusTop", "Top", SKIN_CARD_BUILDER_DEFAULTS.statusRow.statusTop),
          percent("statusMinWidth", "Minimum width", SKIN_CARD_BUILDER_DEFAULTS.statusRow.statusMinWidth, 1, 100),
          percent("statusHeight", "Height", SKIN_CARD_BUILDER_DEFAULTS.statusRow.statusHeight, 1, 40),
          { name: "statusGap", friendlyName: "Gap", type: "text", defaultValue: SKIN_CARD_BUILDER_DEFAULTS.statusRow.statusGap, helperText: "One valid CSS gap value; URLs and declarations are rejected." },
        ],
      },
      {
        name: "wear",
        friendlyName: "Wear",
        type: "object",
        defaultValue: SKIN_CARD_BUILDER_DEFAULTS.wear,
        subFields: [
          percent("wearTop", "Top", SKIN_CARD_BUILDER_DEFAULTS.wear.wearTop),
          percent("wearInset", "Left/right inset", SKIN_CARD_BUILDER_DEFAULTS.wear.wearInset, 0, 45),
        ],
      },
      {
        name: "floatBar",
        friendlyName: "Float bar",
        type: "object",
        defaultValue: SKIN_CARD_BUILDER_DEFAULTS.floatBar,
        subFields: [
          percent("floatTop", "Top", SKIN_CARD_BUILDER_DEFAULTS.floatBar.floatTop),
          percent("floatWidth", "Width", SKIN_CARD_BUILDER_DEFAULTS.floatBar.floatWidth, 1, 100),
          percent("floatHeight", "Height", SKIN_CARD_BUILDER_DEFAULTS.floatBar.floatHeight, 0.5, 30),
        ],
      },
      {
        name: "sourcePlate",
        friendlyName: "Source plate",
        type: "object",
        defaultValue: SKIN_CARD_BUILDER_DEFAULTS.sourcePlate,
        subFields: [
          percent("sourceTop", "Top", SKIN_CARD_BUILDER_DEFAULTS.sourcePlate.sourceTop),
          percent("sourceInset", "Left/right inset", SKIN_CARD_BUILDER_DEFAULTS.sourcePlate.sourceInset, 0, 45),
          percent("sourceHeight", "Height", SKIN_CARD_BUILDER_DEFAULTS.sourcePlate.sourceHeight, 1, 40),
        ],
      },
      {
        name: "artworkStage",
        friendlyName: "Artwork stage",
        type: "object",
        defaultValue: SKIN_CARD_BUILDER_DEFAULTS.artworkStage,
        subFields: [
          percent("artworkTop", "Top", SKIN_CARD_BUILDER_DEFAULTS.artworkStage.artworkTop),
          percent("artworkWidth", "Width", SKIN_CARD_BUILDER_DEFAULTS.artworkStage.artworkWidth, 1, 200),
          percent("artworkHeight", "Height", SKIN_CARD_BUILDER_DEFAULTS.artworkStage.artworkHeight, 1, 150),
        ],
      },
    ],
  };
}
