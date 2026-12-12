import { getActiveAudiences } from "@/catalog";
import { AudienceLinks } from "@/components/catalog/audience-links";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/seo";

const title = "Tools by role";

export const metadata = pageMetadata({
  title,
  description:
    "Free browser tools picked for developers, writers, students, designers and more. Find the tools that fit your work, all private and free.",
  path: "/for",
});

/** Lists every audience that has at least one tool. */
const AudiencesPage = () => (
  <Container className="space-y-10 py-12 sm:py-16">
    <div className="space-y-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Tools by role", path: "/for" },
        ]}
      />
      <PageHeader
        title={title}
        lead="Not sure where to start? Pick what you do and we’ll show the tools that help most."
      />
    </div>
    <AudienceLinks audiences={getActiveAudiences()} />
  </Container>
);

export default AudiencesPage;
