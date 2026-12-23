/** What a tree shows: a file, or a folder that may be empty. */
export type TreeItem = {
  id: number;
  path: string;
  size: number;
  folder?: boolean;
  modified?: number;
  /** A short word behind the name, such as "locked". */
  note?: string;
};

export type TreeRow = {
  /** The path, which is different for every row; folders end in a slash. */
  key: string;
  name: string;
  depth: number;
  folder: boolean;
  open: boolean;
  /** Bytes of the file, or of everything in the folder. */
  size: number;
  /** Files in the folder. */
  count: number;
  /** Items that belong to the row: itself, or everything in the folder. */
  ids: number[];
  item?: TreeItem;
};

type Node = {
  name: string;
  key: string;
  size: number;
  count: number;
  ids: number[];
  folders: Map<string, Node>;
  files: TreeItem[];
};

export type Tree = Node;

/** Makes an empty folder. */
const newNode = (name: string, key: string): Node => ({
  name,
  key,
  size: 0,
  count: 0,
  ids: [],
  folders: new Map(),
  files: [],
});

/** Sorts names the way people expect, so that "Day 2" comes before "Day 10". */
const names = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Sorts files into folders and adds up their sizes. */
export const buildTree = (items: readonly TreeItem[]): Tree => {
  const root = newNode("", "");
  for (const item of items) {
    const parts = item.path.split("/");
    const folders = item.folder ? parts : parts.slice(0, -1);
    let node = root;
    const chain = [root];
    for (const part of folders) {
      let next = node.folders.get(part);
      if (!next) {
        next = newNode(part, `${node.key}${part}/`);
        node.folders.set(part, next);
      }
      node = next;
      chain.push(node);
    }
    if (!item.folder) node.files.push(item);
    for (const place of chain) {
      place.size += item.size;
      place.count += item.folder ? 0 : 1;
      place.ids.push(item.id);
    }
  }
  return root;
};

/** Lists the rows that are visible, with folders before files. */
export const treeRows = (
  tree: Tree,
  closed: ReadonlySet<string>,
): TreeRow[] => {
  const rows: TreeRow[] = [];
  /** Adds the content of a folder. */
  const walk = (node: Node, depth: number) => {
    const folders = [...node.folders.values()].sort((a, b) =>
      names.compare(a.name, b.name),
    );
    for (const folder of folders) {
      const open = !closed.has(folder.key);
      rows.push({
        key: folder.key,
        name: folder.name,
        depth,
        folder: true,
        open,
        size: folder.size,
        count: folder.count,
        ids: folder.ids,
      });
      if (open) walk(folder, depth + 1);
    }
    const files = node.files
      .map((item) => ({ item, name: item.path.split("/").pop() ?? item.path }))
      .sort((a, b) => names.compare(a.name, b.name));
    for (const { item, name } of files)
      rows.push({
        key: `${item.path}#${item.id}`,
        name,
        depth,
        folder: false,
        open: false,
        size: item.size,
        count: 1,
        ids: [item.id],
        item,
      });
  };
  walk(tree, 0);
  return rows;
};

/** Lists files whose path contains the words searched for, without folders. */
export const findRows = (
  items: readonly TreeItem[],
  query: string,
): TreeRow[] => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return items
    .filter(({ path, folder }) => {
      const text = path.toLowerCase();
      return !folder && words.every((word) => text.includes(word));
    })
    .map((item) => ({
      key: `${item.path}#${item.id}`,
      name: item.path,
      depth: 0,
      folder: false,
      open: false,
      size: item.size,
      count: 1,
      ids: [item.id],
      item,
    }));
};

/** Most rows a tree opens with; larger ones start with their folders closed. */
const OPEN_ROWS = 60;

/** Chooses the folders that are closed at first, so that a long list starts as an overview. */
export const startClosed = (tree: Tree, total: number): ReadonlySet<string> => {
  if (total <= OPEN_ROWS) return new Set();
  const closed = new Set<string>();
  /** Closes every folder below, except for a chain of folders that hold only one folder. */
  const walk = (node: Node, only: boolean) => {
    for (const folder of node.folders.values()) {
      const single = only && node.folders.size === 1 && !node.files.length;
      if (!single) closed.add(folder.key);
      walk(folder, single);
    }
  };
  walk(tree, true);
  return closed;
};
