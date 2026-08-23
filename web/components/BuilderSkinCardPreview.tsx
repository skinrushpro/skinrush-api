"use client";

import {
  Content,
  fetchOneEntry,
  getBuilderSearchParams,
  isPreviewing,
  type BuilderContent,
} from "@builder.io/sdk-react";
import { useEffect, useState } from "react";

import { BUILDER_SKIN_CARD_COMPONENT } from "./BuilderSkinCard";
import { BUILDER_SKIN_CARD_MODEL } from "../lib/builder-skin-card";

interface BuilderSkinCardPreviewProps {
  apiKey: string;
}

export function BuilderSkinCardPreview({ apiKey }: BuilderSkinCardPreviewProps) {
  const [content, setContent] = useState<BuilderContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const controller = new AbortController();
    setPreviewing(isPreviewing(search));
    setError(false);

    void fetchOneEntry({
      apiKey,
      canTrack: false,
      fetchOptions: { signal: controller.signal },
      model: BUILDER_SKIN_CARD_MODEL,
      options: getBuilderSearchParams(search),
      userAttributes: { urlPath: "/builder/skin-card" },
    }).then((entry) => {
      setContent(entry);
    }).catch((fetchError: unknown) => {
      if (fetchError instanceof DOMException && fetchError.name === "AbortError") return;
      setError(true);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [apiKey]);

  if (loading) return <p>Loading the SkinCard visual preview…</p>;
  if (error) return <p role="alert">Builder preview content could not be loaded.</p>;
  if (!content && !previewing) {
    return <p>Create or open a Builder entry using the <code>{BUILDER_SKIN_CARD_MODEL}</code> model to edit the SkinCard.</p>;
  }

  return (
    <Content
      apiKey={apiKey}
      canTrack={false}
      content={content}
      customComponents={[BUILDER_SKIN_CARD_COMPONENT]}
      model={BUILDER_SKIN_CARD_MODEL}
    />
  );
}
