import type { Metadata } from "next";

import { BuilderSkinCardPreview } from "@/components/BuilderSkinCardPreview";

export const metadata: Metadata = {
  title: "SkinCard visual preview",
  robots: { index: false, follow: false },
};

export default function BuilderSkinCardPage() {
  const apiKey = process.env.NEXT_PUBLIC_BUILDER_API_KEY?.trim();

  return (
    <section className="site-shell" aria-labelledby="builder-skin-card-title">
      <h1 id="builder-skin-card-title">SkinCard visual preview</h1>
      {apiKey
        ? <BuilderSkinCardPreview apiKey={apiKey} />
        : <p>Set <code>NEXT_PUBLIC_BUILDER_API_KEY</code> in the ignored <code>web/.env.development.local</code> file to enable this development preview.</p>}
    </section>
  );
}
