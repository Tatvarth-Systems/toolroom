/** Adds nodes at the end of another one. The types of Cloudflare Workers describe `append` differently, so it can't be used here. */
export const addTo = (parent: Node, nodes: Iterable<Node>): void => {
  for (const node of [...nodes]) parent.appendChild(node);
};

/** Puts a node before the first child of another one. */
export const addFirst = (parent: Node, node: Node): void => {
  parent.insertBefore(node, parent.firstChild);
};

/** Puts a node right before another one. */
export const addBefore = (place: Node, node: Node): void => {
  place.parentNode?.insertBefore(node, place);
};

/** Puts a node right after another one. */
export const addAfter = (place: Node, node: Node): void => {
  place.parentNode?.insertBefore(node, place.nextSibling);
};
