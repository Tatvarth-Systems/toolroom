import type { Office } from "./office";
import { findAll, findPath, readAttribute, type XmlNode } from "./xml";

/** English Metric Units per inch, in which Office measures. */
export const EMU = 914_400;

/** Edges of a picture that aren't shown, as shares from 0 to 1. */
export type Crop = { left: number; top: number; right: number; bottom: number };

/** One place in which a picture is shown. */
export type PictureUse = {
  /** Key of the part that shows it, such as a slide. */
  from: string;
  /** Size of the frame in EMU, when the file says so. */
  frame?: { width: number; height: number };
  /** Shares of the picture that lie outside the frame. Negative ones leave a margin. */
  crop: Crop;
  /** The element that holds the crop, if there is one. */
  cropNode?: XmlNode;
  /** Whether it fills an area as a pattern, so that its pixels decide how it looks. */
  tiled: boolean;
};

/** What encloses a picture and has a size. */
const FRAMES = new Set(["pic", "sp", "wsp", "cxnSp", "inline", "anchor"]);

/** Reads a size such as <a:ext cx="100" cy="50"/>. */
const readSize = (node: XmlNode | undefined) => {
  const width = Number(node && readAttribute(node, "cx"));
  const height = Number(node && readAttribute(node, "cy"));
  return width > 0 && height > 0 ? { width, height } : undefined;
};

/** Reads edges such as <a:srcRect l="12500"/>, which count in thousandths of a percent. */
const readEdges = (node: XmlNode | undefined): Crop => {
  /** Reads one edge. */
  const edge = (name: string) => {
    const text = (node && readAttribute(node, name)) ?? "0";
    return (
      (text.endsWith("%") ? parseFloat(text) / 100 : Number(text) / 100_000) ||
      0
    );
  };
  return {
    left: edge("l"),
    top: edge("t"),
    right: edge("r"),
    bottom: edge("b"),
  };
};

/** Finds the pictures that a part shows, in their order, by the ids of their links. */
export const findUses = (
  xml: XmlNode,
  from: string,
): { id: string; use: PictureUse }[] => {
  const found: { id: string; use: PictureUse }[] = [];
  /** Looks through an element, knowing the size around it and how much its group is scaled. */
  const look = (
    node: XmlNode,
    frame: PictureUse["frame"],
    scale: readonly [number, number],
    fill: XmlNode | undefined,
  ) => {
    if (node.name === "blip" || node.name === "svgBlip") {
      const id = readAttribute(node, "r:embed");
      if (id) {
        const edges = readEdges(findPath(fill, "srcRect"));
        // A filling may be larger than its shape, which hides more of the picture.
        const stretch = readEdges(findPath(fill, "stretch", "fillRect"));
        found.push({
          id,
          use: {
            from,
            frame: frame && {
              width:
                frame.width * Math.max(0, 1 - stretch.left - stretch.right),
              height:
                frame.height * Math.max(0, 1 - stretch.top - stretch.bottom),
            },
            crop: edges,
            cropNode: findPath(fill, "srcRect"),
            tiled: Boolean(findPath(fill, "tile")),
          },
        });
      }
    } else if (node.name === "imagedata" || node.name === "fill") {
      // Drawings in the older VML format.
      const id = readAttribute(node, "r:id") ?? readAttribute(node, "o:relid");
      if (id)
        found.push({
          id,
          use: {
            from,
            crop: readEdges(undefined),
            tiled: node.name === "fill",
          },
        });
    }
    let nextFrame = frame;
    let nextScale = scale;
    if (FRAMES.has(node.name)) {
      const own = readSize(findPath(node, "spPr", "xfrm", "ext"));
      nextFrame = own
        ? { width: own.width * scale[0], height: own.height * scale[1] }
        : // A picture in a Word drawing may leave its size to the drawing.
          (readSize(findPath(node, "extent")) ??
          (node.name === "pic" ? frame : undefined));
    } else if (/^(grpSp|wgp)$/.test(node.name)) {
      const xfrm = findPath(node, "grpSpPr", "xfrm");
      const outer = readSize(findPath(xfrm, "ext"));
      const inner = readSize(findPath(xfrm, "chExt"));
      if (outer && inner)
        nextScale = [
          (scale[0] * outer.width) / inner.width,
          (scale[1] * outer.height) / inner.height,
        ];
    } else if (node.name === "bg" || node.name === "tc") nextFrame = undefined;
    const nextFill = node.name === "blipFill" ? node : fill;
    for (const child of node.children)
      if (typeof child !== "string")
        look(child, nextFrame, nextScale, nextFill);
  };
  look(xml, undefined, [1, 1], undefined);
  return found;
};

export type Picture = { key: string; uses: PictureUse[] };

/** Finds all pictures of an Office file with every place that shows them, in the order of the given parts. */
export const findPictures = async (
  office: Office,
  sources: readonly string[] = office.parts(),
): Promise<{ pictures: Picture[]; trees: Map<string, XmlNode> }> => {
  const pictures = new Map<string, Picture>();
  const trees = new Map<string, XmlNode>();
  for (const from of sources) {
    const links = new Map(
      office
        .relations(from)
        .filter(({ type, outside }) => type === "image" && !outside)
        .map(({ id, target }) => [id, target]),
    );
    if (!links.size || !/\.(xml|vml)$/.test(from)) continue;
    const xml = await office.readXml(from);
    trees.set(from, xml);
    const seen = new Set<string>();
    /** Notes that a part uses a picture. */
    const note = (key: string, use: PictureUse) => {
      seen.add(key);
      const known = pictures.get(key);
      if (known) known.uses.push(use);
      else pictures.set(key, { key, uses: [use] });
    };
    for (const { id, use } of findUses(xml, from)) {
      const key = links.get(id);
      if (key) note(key, use);
    }
    // A link that isn't understood still counts, as a use of unknown size.
    for (const key of links.values())
      if (!seen.has(key))
        note(key, { from, crop: readEdges(undefined), tiled: false });
  }
  return { pictures: [...pictures.values()], trees };
};

/** Lists the slides of a presentation or the sheets of a workbook in their order. */
export const listPages = async (
  office: Office,
): Promise<{ key: string; name: string; hidden: boolean }[]> => {
  const links = new Map(
    office.relations(office.main).map(({ id, target }) => [id, target]),
  );
  const xml = await office.readXml(office.main);
  const element = office.kind === "powerpoint" ? "sldId" : "sheet";
  const pages = findAll(xml, element).flatMap((node, index) => {
    const key = links.get(readAttribute(node, "r:id") ?? "");
    return key
      ? [
          {
            key,
            name: readAttribute(node, "name") ?? `Slide ${index + 1}`,
            hidden: /hidden/i.test(readAttribute(node, "state") ?? ""),
          },
        ]
      : [];
  });
  return pages;
};
