import {
  getActiveCategories,
  getAllTools,
  getToolSearchEntries,
} from "@/catalog";
import { ToolCard } from "@/components/catalog/tool-card";
import { ToolDirectory } from "@/components/catalog/tool-directory";
import { JsonLd } from "@/components/seo/json-ld";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import {
  breadcrumbJsonLd,
  collectionJsonLd,
  jsonLdGraph,
  pageMetadata,
} from "@/lib/seo";

const title = "All free tools";
const description =
  "Browse every free ToolRoom tool in one place. Text, developer, data and more, all running privately in your browser with no sign-up and no uploads.";

export const metadata = pageMetadata({ title, description, path: "/tools" });

/** Directory of every public tool, grouped by category with instant filtering. */
const ToolsPage = () => {
  const tools = getAllTools();
  const entries = getToolSearchEntries().sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const cards = Object.fromEntries(
    tools.map((tool) => [
      tool.slug,
      <ToolCard key={tool.slug} tool={tool} className="flex-1" />,
    ]),
  );

  return (
    <Container className="space-y-10 py-12 sm:py-16">
      <JsonLd
        data={jsonLdGraph([
          collectionJsonLd({ name: title, description, path: "/tools", tools }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "All tools", path: "/tools" },
          ]),
        ])}
      />
      <PageHeader
        title={title}
        lead="Every tool runs in your browser, so nothing you paste or upload ever leaves your device. No accounts, no limits."
      />
      <ToolDirectory
        categories={getActiveCategories().map(({ slug, name, toolCount }) => ({
          slug,
          name,
          toolCount,
        }))}
        entries={entries}
        cards={cards}
      />
    </Container>
  );
};

export default ToolsPage;
