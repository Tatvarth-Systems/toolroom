import { serializeJsonLd, type JsonLdObject } from "@/lib/seo";

/** Renders structured data as a JSON-LD script tag, escaped against tag injection. */
export const JsonLd = ({ data }: { data: JsonLdObject }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
  />
);
