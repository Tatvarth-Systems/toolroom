import { getAllTools, toolProcessing } from "@/catalog";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import { Container } from "@/components/ui/container";
import { MailLink } from "@/components/ui/mail-link";
import { PageHeader } from "@/components/ui/page-header";
import { Prose } from "@/components/ui/prose";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import {
  BUSINESS_KEY,
  DRAFT_KEY_PREFIX,
  FAVORITES_KEY,
  RECENTS_KEY,
} from "@/lib/storage-keys";
import { THEME_STORAGE_KEY } from "@/lib/theme";

const LAST_UPDATED = "17 December 2026";

export const metadata = pageMetadata({
  title: "Privacy policy",
  description:
    "How ToolRoom handles your data: tools run in your browser, nothing you enter is uploaded, and there are no accounts, ads or tracking cookies.",
  path: "/privacy",
});

const serverTools = getAllTools().filter(
  (tool) => toolProcessing(tool) === "server",
);

/** Privacy policy written in plain language. */
const PrivacyPage = () => (
  <Container className="space-y-10 py-12 sm:py-16">
    <div className="space-y-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Privacy", path: "/privacy" },
        ]}
      />
      <PageHeader
        title="Privacy policy"
        lead={`Last updated ${LAST_UPDATED}. The short version: what you put into a tool stays on your device.`}
      />
    </div>
    <Prose>
      <h2>What you enter into tools</h2>
      <p>
        Every ToolRoom tool runs in your browser. Text you type or paste and
        files you open are processed on your device and are never uploaded to
        our servers or anyone else’s. We cannot see, store or recover them.
        Closing the page discards them, unless you turn on saving in a tool that
        offers it (see below).
      </p>
      <p>
        If we ever add a tool that needs a server for part of its job, its page
        will say so clearly, with a “Uses a server” label in place of “Runs in
        your browser”, and explain what is sent and why before you use it.
        {serverTools.length === 0
          ? " No tool on ToolRoom does this today."
          : ` Today that applies to: ${serverTools.map((tool) => tool.name).join(", ")}.`}
      </p>

      <h2>What is stored in your browser</h2>
      <p>
        ToolRoom saves a few preferences in your browser’s local storage so the
        site remembers them between visits. They never leave your device:
      </p>
      <ul>
        <li>
          <code>{THEME_STORAGE_KEY}</code>: whether you chose light or dark
          mode.
        </li>
        <li>
          <code>{FAVORITES_KEY}</code>: the tools you saved.
        </li>
        <li>
          <code>{RECENTS_KEY}</code>: the tools you opened recently.
        </li>
      </ul>
      <p>
        Tools that make invoices and other business documents have a “Remember
        on this device” switch. It is off unless you turn it on. While it is on,
        two more items are stored:
      </p>
      <ul>
        <li>
          <code>{BUSINESS_KEY}</code>: your business details, including bank
          details, UPI ID, logo and signature if you added them.
        </li>
        <li>
          <code>{DRAFT_KEY_PREFIX}…</code>: the document you are working on in
          each of these tools, including the details of other people in it, such
          as a customer, employee, tenant or landlord.
        </li>
      </ul>
      <p>
        Turning the switch off deletes both, for every document tool. Anyone who
        uses the same browser profile can see saved details, so leave it off on
        a shared computer.
      </p>
      <p>
        You can remove everything at any time by clearing this site’s data in
        your browser settings. ToolRoom does not set advertising or tracking
        cookies.
      </p>

      <h2>Analytics and hosting</h2>
      <p>
        ToolRoom is hosted on Cloudflare. To deliver and protect the site,
        Cloudflare processes standard request information such as IP address,
        browser type and the page requested, and may set strictly necessary
        security cookies. We use Cloudflare Web Analytics to count page views in
        aggregate. It does not use cookies and does not track you across
        websites.
      </p>

      <h2>When you contact us</h2>
      <p>
        If you email us, we receive your email address and whatever you include
        in the message. We use it only to reply and to improve ToolRoom, and we
        do not sell or share it.
      </p>

      <h2>Changes and questions</h2>
      <p>
        If this policy changes, we will update this page and the date above.
        Questions about privacy can be sent to <MailLink />. ToolRoom is
        operated by {siteConfig.legalName}.
      </p>
    </Prose>
  </Container>
);

export default PrivacyPage;
