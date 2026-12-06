import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "../app/page";

describe("AMSA Girls homepage", () => {
  it("renders the season snapshot heading from the legacy homepage", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Season snapshot" }),
    ).toBeTruthy();
  });

});
