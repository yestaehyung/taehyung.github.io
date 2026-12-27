export const TOPIC_RADIUS = 11;
export const TOPIC_HALO = 7;
export const ROOT_RADIUS = 5;
const PAPER_LABEL_OFFSET = 14;

const ROOT_LABEL_BELOW = ROOT_RADIUS + 16;
const ROOT_LABEL_ABOVE = -(ROOT_RADIUS + 8);
const ROOT_LABEL_ASCENT = 11;
const ROOT_LABEL_DESCENT = 4;
const ROOT_CHAR_WIDTH = 7;

const OUTWARD_RANGE = { min: 0.2, max: 0.7 };
const OUTWARD_INSET = 12;

export function paperLabelProps(angle, isNarrow) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  if (isNarrow) {
    const reach = Math.abs(cos);
    const outward = reach > OUTWARD_RANGE.min && reach < OUTWARD_RANGE.max;
    const side = outward ? Math.sign(cos) : 0;
    return {
      x: side === 0 ? 0 : -side * OUTWARD_INSET,
      y: sin < 0 ? -12 : 20,
      textAnchor: side === 0 ? "middle" : side > 0 ? "start" : "end",
      above: sin < 0,
    };
  }
  const anchor = cos > 0.35 ? "start" : cos < -0.35 ? "end" : "middle";
  return {
    x: cos * PAPER_LABEL_OFFSET,
    y: sin * PAPER_LABEL_OFFSET + (sin > 0.35 ? 10 : sin < -0.35 ? -2 : 4),
    textAnchor: anchor,
    above: sin < -0.35,
  };
}

export function rootLabelY(root, topicNodes) {
  const halfWidth = (root.label.length * ROOT_CHAR_WIDTH) / 2;
  const reach = TOPIC_RADIUS + TOPIC_HALO;

  const isCovered = (baseline) =>
    topicNodes.some((topic) => {
      const x = topic.x - root.x;
      const y = topic.y - root.y;
      const top = baseline - ROOT_LABEL_ASCENT;
      const bottom = baseline + ROOT_LABEL_DESCENT;
      const dx = Math.max(Math.abs(x) - halfWidth, 0);
      const dy = Math.max(top - y, y - bottom, 0);
      return Math.hypot(dx, dy) < reach;
    });

  return isCovered(ROOT_LABEL_BELOW) && !isCovered(ROOT_LABEL_ABOVE)
    ? ROOT_LABEL_ABOVE
    : ROOT_LABEL_BELOW;
}
