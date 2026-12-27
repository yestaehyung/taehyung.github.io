import React from "react";
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { BrowserRouter, StaticRouter } from "react-router-dom";
import App from "./App";

const originalMatchMedia = window.matchMedia;

const mockScreen = ({ narrow }) => {
  window.matchMedia = (query) => ({
    matches: query.includes("max-width") ? narrow : !narrow,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
};

const prerender = (url) =>
  renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );

const hydrate = async (url, markup) => {
  window.history.replaceState(null, "", url);
  const container = document.createElement("div");
  container.innerHTML = markup;
  document.body.appendChild(container);
  const errors = [];
  let root;
  await act(async () => {
    root = hydrateRoot(
      container,
      <BrowserRouter>
        <App />
      </BrowserRouter>,
      { onRecoverableError: (error) => errors.push(error.message) },
    );
  });
  const hasLegend = Boolean(container.querySelector(".rg-legend"));
  await act(async () => root.unmount());
  container.remove();
  return { errors, hasLegend };
};

describe("prerendered pages", () => {
  const originalDate = process.env.REACT_APP_BUILD_DATE;

  beforeEach(() => {
    process.env.REACT_APP_BUILD_DATE = "2020-03-04";
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    if (originalDate === undefined) delete process.env.REACT_APP_BUILD_DATE;
    else process.env.REACT_APP_BUILD_DATE = originalDate;
    jest.restoreAllMocks();
  });

  it.each([
    ["/", false],
    ["/", true],
    ["/projects", false],
    ["/projects", true],
  ])("hydrates %s without a mismatch (narrow: %s)", async (url, narrow) => {
    mockScreen({ narrow });
    const { errors, hasLegend } = await hydrate(url, prerender(url));
    expect(errors).toEqual([]);
    expect(hasLegend).toBe(url === "/" && narrow);
  });

  it("detects markup that does not match", async () => {
    mockScreen({ narrow: false });
    const markup = prerender("/").replace("About Me<", "Broken<");
    const { errors } = await hydrate("/", markup);
    expect(errors.length).toBeGreaterThan(0);
  });
});
