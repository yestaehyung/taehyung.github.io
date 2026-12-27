import { paperLabelProps, rootLabelY } from "./graphLabels";

const topicAt = (x, y) => ({ kind: "topic", x, y });
const root = { kind: "root", x: 100, y: 100, label: "Human-Centered AI" };

describe("rootLabelY", () => {
  it("places the label below the root by default", () => {
    expect(rootLabelY(root, [])).toBeGreaterThan(0);
  });

  it("moves the label above when a topic covers the space below", () => {
    expect(rootLabelY(root, [topicAt(156, 117)])).toBeLessThan(0);
  });

  it("stays below when the topic is above the root", () => {
    expect(rootLabelY(root, [topicAt(156, 83)])).toBeGreaterThan(0);
  });

  it("ignores topics far to the side", () => {
    expect(rootLabelY(root, [topicAt(240, 117)])).toBeGreaterThan(0);
  });
});

describe("paperLabelProps on narrow screens", () => {
  const anchorAt = (degrees) =>
    paperLabelProps((degrees * Math.PI) / 180, true).textAnchor;

  it("centres labels at the very top and bottom and at the sides", () => {
    expect([-90, 90, 0, 180, 30].map(anchorAt)).toEqual(
      Array(5).fill("middle"),
    );
  });

  it("extends labels beside the top and bottom node outward", () => {
    expect(anchorAt(60)).toBe("start");
    expect(anchorAt(-60)).toBe("start");
    expect(anchorAt(120)).toBe("end");
    expect(anchorAt(-120)).toBe("end");
  });
});
