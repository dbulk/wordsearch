export function svg<K extends keyof SVGElementTagNameMap> (
  tag: K,
  attributes: Record<string, string | number> = {}
): SVGElementTagNameMap[K] {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const name of Object.keys(attributes)) {
    node.setAttribute(name, String(attributes[name]));
  }
  return node;
}
