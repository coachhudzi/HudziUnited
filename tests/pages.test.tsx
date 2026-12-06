import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GetToKnowUsPage, {
  metadata as aboutMetadata,
} from "../app/get-to-know-us/page";
import RootLayout, {
  metadata as siteMetadata,
  viewport,
} from "../app/layout";

describe("Hudzi United founders page", () => {
  it("shows founder profiles, the interior header, and the current footer year", () => {
    render(<GetToKnowUsPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Get to know us." }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Stefan Hudzikiewicz",
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Matthew Hudzikiewicz",
      }),
    ).toBeTruthy();
    expect(screen.getAllByText("Profile information to come later.")).toHaveLength(
      2,
    );
    expect(screen.getByRole("banner").classList.contains("site-header--interior"))
      .toBe(true);
    expect(
      screen.getByText(new RegExp(`© ${new Date().getFullYear()} Hudzi United`)),
    ).toBeTruthy();
  });

  it("exports page-specific metadata", () => {
    expect(aboutMetadata.title).toBe("Get to know us | Hudzi United");
    expect(aboutMetadata.description).toContain("Stefan Hudzikiewicz");
  });
});

describe("Hudzi United root layout", () => {
  it("provides the site metadata, viewport color, and document language", () => {
    expect(siteMetadata.title).toBe("Hudzi United | Teams, Coaches & Community");
    expect(siteMetadata.metadataBase?.toString()).toBe("https://hudziunited.com/");
    expect(siteMetadata.openGraph?.siteName).toBe("Hudzi United");
    expect(viewport.themeColor).toBe("#DA291C");

    const markup = renderToStaticMarkup(
      <RootLayout>
        <main>Test content</main>
      </RootLayout>,
    );
    const document = new DOMParser().parseFromString(markup, "text/html");
    expect(document.documentElement.lang).toBe("en");
    expect(document.querySelector("main")?.textContent).toBe("Test content");
  });
});
