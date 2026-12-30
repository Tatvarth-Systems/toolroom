import { ExternalLink } from "@/components/ui/external-link";

import { mapLink } from "./coordinates";
import type { Position } from "./geodesy";

/** A link to Google Maps that says what following it gives away. */
export const MapLink = ({ position }: { position: Position }) => (
  <p className="text-sm leading-relaxed text-muted">
    <ExternalLink
      href={mapLink(position)}
      showIcon
      className="font-medium text-foreground underline underline-offset-4"
    >
      Open in Google Maps
    </ExternalLink>{" "}
    This sends the point to Google. Nothing is sent until you press it.
  </p>
);
