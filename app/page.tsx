import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

/** Home page; the full layout (search, categories, featured tools) lands with the catalog. */
const Page = () => {
  return (
    <Container className="py-20 sm:py-28">
      <div className="max-w-2xl space-y-6">
        <h1 className="text-4xl font-bold sm:text-6xl">
          Free tools that run in your browser.
        </h1>
        <p className="text-lg text-muted">
          No sign-ups, no uploads. Your files and text never leave your device.
        </p>
        <Link href="/tools" className={buttonVariants({ size: "lg" })}>
          Browse tools
        </Link>
      </div>
    </Container>
  );
};

export default Page;
