export function canHydrate(prerenderedPath, { pathname, search }) {
  return Boolean(prerenderedPath) && prerenderedPath === pathname && !search;
}
