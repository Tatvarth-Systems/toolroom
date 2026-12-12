import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { Container } from "@/components/ui/container";
import { MailLink } from "@/components/ui/mail-link";
import { PageHeader } from "@/components/ui/page-header";
import { Prose } from "@/components/ui/prose";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

const LAST_UPDATED = "12 December 2026";

export const metadata = pageMetadata({
  title: "Terms of use",
  description:
    "The terms for using ToolRoom's free browser tools: use them freely, check important results, and don't misuse the site.",
  path: "/terms",
});

/** Terms of use written in plain language. */
const TermsPage = () => (
  <Container className="space-y-10 py-12 sm:py-16">
    <div className="space-y-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Terms", path: "/terms" },
        ]}
      />
      <PageHeader
        title="Terms of use"
        lead={`Last updated ${LAST_UPDATED}. By using ToolRoom you agree to these terms.`}
      />
    </div>
    <Prose>
      <h2>Using the tools</h2>
      <p>
        ToolRoom is operated by {siteConfig.legalName}. You may use every tool
        for free, for personal or commercial work, without creating an account.
        Anything you create with a tool belongs to you.
      </p>

      <h2>No warranty</h2>
      <p>
        We work hard to make the tools accurate, but they are provided “as is”,
        without warranties of any kind. Please double-check results before
        relying on them for anything important, such as financial, legal,
        medical or safety decisions. To the extent permitted by law,{" "}
        {siteConfig.legalName} is not liable for any loss arising from use of
        the site or its tools.
      </p>

      <h2>Fair use of the site</h2>
      <p>
        Please don’t attempt to disrupt, overload or gain unauthorised access to
        the site, and don’t copy or republish the site’s design, code or written
        content. Links to other websites are provided for convenience; we are
        not responsible for their content.
      </p>

      <h2>Ownership</h2>
      <p>
        The ToolRoom name and logo, the site’s design, source code and written
        content are the property of {siteConfig.legalName}. All rights are
        reserved, and no licence to them is granted by your use of the site.
        Where the source code is publicly viewable, that is for transparency
        only: it may not be copied, modified, redistributed or reused without
        our written permission.
      </p>

      <h2>Changes</h2>
      <p>
        We may add, change or remove tools and update these terms. When the
        terms change, we will update this page and the date above.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms can be sent to <MailLink />.
      </p>
    </Prose>
  </Container>
);

export default TermsPage;
