import { canHydrate } from "./mountMode";

describe("canHydrate", () => {
  it("hydrates when the URL is the prerendered page", () => {
    expect(canHydrate("/projects", { pathname: "/projects", search: "" })).toBe(
      true,
    );
  });

  it.each([
    ["an empty shell", undefined, "/", ""],
    ["another page", "/", "/projects", ""],
    ["a query that changes the content", "/projects", "/projects", "?topic=um"],
  ])("renders from scratch for %s", (_, prerendered, pathname, search) => {
    expect(canHydrate(prerendered, { pathname, search })).toBe(false);
  });
});
