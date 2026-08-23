"use client";

import { SkinCard, skinCardVisualStyle, type SkinCardClassNames } from "./SkinCard";
import styles from "./SkinsCatalogue.module.css";
import {
  BUILDER_SKIN_CARD_SAMPLE,
  createSkinCardBuilderRegistration,
  toSkinCardVisualSettings,
  type SkinCardBuilderProps,
} from "../lib/builder-skin-card";

const CLASS_NAMES = {
  artwork: styles.artwork,
  floatActive: styles.floatActive,
  floatBar: styles.floatBar,
  floatLabel: styles.floatLabel,
  imageStage: styles.imageStage,
  result: styles.result,
  sourcePlate: styles.sourcePlate,
  stattrak: styles.stattrak,
  statusIcon: styles.statusIcon,
  statusStrip: styles.statusStrip,
  statusStripEmpty: styles.statusStripEmpty,
  souvenir: styles.souvenir,
  title: styles.title,
  tooltip: styles.tooltip,
  wearSpan: styles.wearSpan,
} satisfies SkinCardClassNames;

export function BuilderSkinCard(props: SkinCardBuilderProps) {
  return (
    <ul aria-label="SkinRush SkinCard visual preview" style={{ listStyle: "none", margin: 0, maxWidth: "100%", padding: "1.35rem 0 0", width: "14rem" }}>
      <SkinCard
        classNames={CLASS_NAMES}
        skin={BUILDER_SKIN_CARD_SAMPLE}
        visualStyle={skinCardVisualStyle(toSkinCardVisualSettings(props))}
      />
    </ul>
  );
}

export const BUILDER_SKIN_CARD_COMPONENT = createSkinCardBuilderRegistration(BuilderSkinCard);
