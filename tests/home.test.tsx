import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "../app/page";

describe("Hudzi United homepage", () => {
  it("renders the club identity and its main navigation links", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Hudzi United/i }),
    ).toBeTruthy();
    const aboutLinks = screen.getAllByRole("link", {
      name: /Get to know us/i,
    });
    expect(aboutLinks).toHaveLength(2);
    expect(aboutLinks.map((link) => link.getAttribute("href"))).toEqual([
      "/get-to-know-us",
      "/get-to-know-us",
    ]);
    expect(
      screen.getByRole("link", { name: /Visit the AMSA Girls site/i }).getAttribute("href"),
    ).toBe("https://amsagirls.hudziunited.com");
  });
});
