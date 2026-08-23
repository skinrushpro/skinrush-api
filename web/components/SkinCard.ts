import { createElement, type CSSProperties, type ReactElement } from "react";

import type { PublicSkin, PublicSkinSource } from "../lib/catalogue-contract.ts";

export interface SkinCardClassNames {
  artwork: string;
  floatActive: string;
  floatBar: string;
  floatLabel: string;
  imageStage: string;
  result: string;
  sourcePlate: string;
  stattrak: string;
  statusIcon: string;
  statusStrip: string;
  statusStripEmpty: string;
  souvenir: string;
  title: string;
  tooltip: string;
  wearSpan: string;
}

export interface SkinCardVisualSettings {
  artworkHeight: number;
  artworkTop: number;
  artworkWidth: number;
  cardAspectRatio: number;
  cardBackground: string;
  cardBorderRadius: number;
  cardBorderWidth: number;
  cardGlowStrength: number;
  floatHeight: number;
  floatTop: number;
  floatWidth: number;
  sourceHeight: number;
  sourceInset: number;
  sourceTop: number;
  statusGap: string;
  statusHeight: number;
  statusMinWidth: number;
  statusTop: number;
  titleHeight: number;
  titleInset: number;
  titlePadding: string;
  titleTop: number;
  wearInset: number;
  wearTop: number;
}

export type SkinCardVisualStyle = CSSProperties & Record<`--sr-${string}`, string>;

export const APPROVED_SKIN_CARD_VISUALS: Readonly<SkinCardVisualSettings> = Object.freeze({
  artworkHeight: 43.7,
  artworkTop: 64.8,
  artworkWidth: 127.7,
  cardAspectRatio: 222.4 / 285.2,
  cardBackground: "linear-gradient(150deg, #0b1022 0%, #090619 48%, #0a0014 100%)",
  cardBorderRadius: 8,
  cardBorderWidth: 2,
  cardGlowStrength: 26,
  floatHeight: 3.8,
  floatTop: 23.9,
  floatWidth: 48.3,
  sourceHeight: 9,
  sourceInset: 12.6,
  sourceTop: 33.9,
  statusGap: "clamp(.24rem, .42vw, .42rem)",
  statusHeight: 10.1,
  statusMinWidth: 35.1,
  statusTop: 4.5,
  titleHeight: 11.4,
  titleInset: 5.9,
  titlePadding: "2.5% 4%",
  titleTop: -5.3,
  wearInset: 15.5,
  wearTop: 18,
});

export function skinCardVisualStyle(settings: SkinCardVisualSettings): SkinCardVisualStyle {
  return {
    "--sr-artwork-height": `${settings.artworkHeight}%`,
    "--sr-artwork-top": `${settings.artworkTop}%`,
    "--sr-artwork-width": `${settings.artworkWidth}%`,
    "--sr-card-aspect-ratio": `${settings.cardAspectRatio}`,
    "--sr-card-background": settings.cardBackground,
    "--sr-card-border-radius": `${settings.cardBorderRadius}px`,
    "--sr-card-border-width": `${settings.cardBorderWidth}px`,
    "--sr-card-glow-strength": `${settings.cardGlowStrength}%`,
    "--sr-card-hover-glow-strength": `${Math.min(100, settings.cardGlowStrength + 12)}%`,
    "--sr-float-height": `${settings.floatHeight}%`,
    "--sr-float-top": `${settings.floatTop}%`,
    "--sr-float-width-control": `${settings.floatWidth}%`,
    "--sr-source-height": `${settings.sourceHeight}%`,
    "--sr-source-inset": `${settings.sourceInset}%`,
    "--sr-source-top": `${settings.sourceTop}%`,
    "--sr-status-gap": settings.statusGap,
    "--sr-status-height": `${settings.statusHeight}%`,
    "--sr-status-min-width": `${settings.statusMinWidth}%`,
    "--sr-status-top": `${settings.statusTop}%`,
    "--sr-title-height": `${settings.titleHeight}%`,
    "--sr-title-inset": `${settings.titleInset}%`,
    "--sr-title-padding": settings.titlePadding,
    "--sr-title-top": `${settings.titleTop}%`,
    "--sr-wear-inset": `${settings.wearInset}%`,
    "--sr-wear-top": `${settings.wearTop}%`,
  };
}

export interface SkinCardProps {
  skin: PublicSkin;
  classNames: SkinCardClassNames;
  onSourceSelect?: (kind: Exclude<PublicSkinSource["kind"], null>, id: string) => void;
  visualStyle?: SkinCardVisualStyle;
}

function skinTitle(skin: PublicSkin): string {
  return skin.name.toLocaleLowerCase().startsWith(`${skin.weapon} |`.toLocaleLowerCase())
    ? skin.name
    : `${skin.weapon} | ${skin.name}`;
}

function wearSpan(skin: PublicSkin): string {
  const first = skin.availableWears[0];
  const last = skin.availableWears.at(-1);
  if (!first || !last) return "Wear unavailable";
  return first === last ? first : `${first} → ${last}`;
}

function safeRarityColor(value: string | null): string {
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value : "#00F0FF";
}

function statusIcon(classNames: SkinCardClassNames, kind: "stattrak" | "souvenir", skinId: string): ReactElement {
  const stattrak = kind === "stattrak";
  const label = stattrak ? "Available as StatTrak™" : "Available as a Souvenir skin";
  const viewBox = stattrak ? "0 0 448 512" : "0 0 576 512";
  const path = stattrak
    ? "M160 80c0-26.5 21.5-48 48-48h32c26.5 0 48 21.5 48 48v352c0 26.5-21.5 48-48 48h-32c-26.5 0-48-21.5-48-48zM0 272c0-26.5 21.5-48 48-48h32c26.5 0 48 21.5 48 48v160c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48zM368 96h32c26.5 0 48 21.5 48 48v288c0 26.5-21.5 48-48 48h-32c-26.5 0-48-21.5-48-48V144c0-26.5 21.5-48 48-48"
    : "M309 106c11.4-7 19-19.7 19-34c0-22.1-17.9-40-40-40s-40 17.9-40 40c0 14.4 7.6 27 19 34L209.7 220.6c-9.1 18.2-32.7 23.4-48.6 10.7L72 160c5-6.7 8-15 8-24c0-22.1-17.9-40-40-40S0 113.9 0 136s17.9 40 40 40h.7l45.7 251.4c5.5 30.4 32 52.6 63 52.6h277.2c30.9 0 57.4-22.1 63-52.6L535.3 176h.7c22.1 0 40-17.9 40-40s-17.9-40-40-40s-40 17.9-40 40c0 9 3 17.3 8 24l-89.1 71.3c-15.9 12.7-39.5 7.5-48.6-10.7z";
  const tooltipId = `sr-status-${skinId}-${kind}`;

  return createElement(
    "span",
    {
      "aria-label": label,
      "aria-describedby": tooltipId,
      className: `${classNames.statusIcon} ${stattrak ? classNames.stattrak : classNames.souvenir}`,
      role: "img",
      tabIndex: 0,
    },
    createElement("svg", { "aria-hidden": true, viewBox }, createElement("path", { d: path })),
    createElement("span", { className: classNames.tooltip, id: tooltipId, role: "tooltip" }, label),
  );
}

export function SkinCard({ skin, classNames, onSourceSelect, visualStyle }: SkinCardProps): ReactElement {
  const title = skinTitle(skin);
  const artwork = skin.image !== null
    ? createElement("img", {
        alt: title,
        className: classNames.artwork,
        decoding: "async",
        height: 600,
        loading: "lazy",
        src: skin.image,
        width: 1024,
      })
    : null;
  const statuses = [
    skin.stattrak ? statusIcon(classNames, "stattrak", skin.id) : null,
    skin.souvenir ? statusIcon(classNames, "souvenir", skin.id) : null,
  ].filter((status): status is ReactElement => status !== null);
  const floatStyle = {
    "--sr-float-start": `${skin.minFloat * 100}%`,
    "--sr-float-width": `${(skin.maxFloat - skin.minFloat) * 100}%`,
  } as CSSProperties;
  const cardStyle = {
    ...visualStyle,
    "--sr-rarity": safeRarityColor(skin.rarityColor),
  } as CSSProperties;
  const sourceTitle = skin.source.linkedNames.join(", ") || skin.source.text;
  const source = skin.source.kind !== null && skin.source.id !== null && onSourceSelect
    ? createElement("button", {
        className: classNames.sourcePlate,
        "data-source-id": skin.source.id,
        "data-source-kind": skin.source.kind,
        onClick: () => onSourceSelect(skin.source.kind as "case" | "collection", skin.source.id as string),
        title: sourceTitle,
        type: "button",
      }, skin.source.text)
    : createElement("span", {
        className: classNames.sourcePlate,
        "data-source-id": skin.source.id ?? undefined,
        "data-source-kind": skin.source.kind ?? undefined,
        title: sourceTitle,
      }, skin.source.text);

  return createElement(
    "li",
    { "aria-label": title, className: classNames.result, style: cardStyle },
    createElement("strong", { className: classNames.title }, title),
    createElement("span", {
      "aria-hidden": statuses.length === 0 ? true : undefined,
      className: `${classNames.statusStrip}${statuses.length === 0 ? ` ${classNames.statusStripEmpty}` : ""}`,
    }, ...statuses),
    createElement("span", { className: classNames.wearSpan }, wearSpan(skin)),
    createElement(
      "span",
      {
        "aria-label": `Possible float range ${skin.minFloat.toFixed(2)} to ${skin.maxFloat.toFixed(2)}`,
        className: classNames.floatBar,
        role: "img",
        style: floatStyle,
      },
      createElement("span", { className: classNames.floatActive }),
      createElement("span", { className: classNames.floatLabel }, `${skin.minFloat.toFixed(2)}–${skin.maxFloat.toFixed(2)}`),
    ),
    source,
    createElement("span", { className: classNames.imageStage }, artwork),
  );
}
