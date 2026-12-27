import { render, screen } from "@testing-library/react";
import Footer from "./Footer";

describe("Footer", () => {
  const original = process.env.REACT_APP_BUILD_DATE;

  afterEach(() => {
    if (original === undefined) delete process.env.REACT_APP_BUILD_DATE;
    else process.env.REACT_APP_BUILD_DATE = original;
  });

  it("shows the build date rather than today's date", () => {
    process.env.REACT_APP_BUILD_DATE = "2020-03-04";
    render(<Footer />);
    const expected = new Date(2020, 2, 4).toLocaleDateString();
    expect(screen.getByText(`Last updated: ${expected}`)).toBeInTheDocument();
  });

  it.each([undefined, "not-a-date"])("hides the line for %s", (value) => {
    if (value === undefined) delete process.env.REACT_APP_BUILD_DATE;
    else process.env.REACT_APP_BUILD_DATE = value;
    render(<Footer />);
    expect(screen.queryByText(/Last updated/)).not.toBeInTheDocument();
  });
});
