import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/script", () => ({
  default: (props: { src: string; strategy: string }) => (
    <template data-script-src={props.src} data-strategy={props.strategy} />
  ),
}));

import RootLayout, {
  metadata,
  viewport,
} from "../app/layout";

describe("AMSA app layout", () => {
  it("exports the site's SEO metadata and renders the script-enabled shell", () => {
    expect(metadata.title).toBe("AMSA Girls Soccer | 2026–27");
    expect(metadata.metadataBase?.toString()).toBe(
      "https://amsagirls.hudziunited.com/",
    );
    expect(metadata.openGraph?.siteName).toBe("AMSA Girls Soccer");
    expect(viewport.themeColor).toBe("#0A2240");

    const markup = renderToStaticMarkup(
      <RootLayout>
        <main>Fictional test page</main>
      </RootLayout>,
    );
    expect(markup).toContain('<html lang="en">');
    expect(markup).toContain('data-page="home"');
    expect(markup).toContain(
      '<template data-script-src="/assets/data.js" data-strategy="beforeInteractive"></template>',
    );
    expect(markup).toContain(
      '<template data-script-src="/assets/site.js" data-strategy="afterInteractive"></template>',
    );
    expect(markup).toContain("Fictional test page");
  });
});
