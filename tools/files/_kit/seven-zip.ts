import type { SevenZipModule } from "7z-wasm";

import { startEngine } from "./engine";

/** Reading ahead saves many small reads, which are slow in a browser. */
const READ_AHEAD = 1024 * 1024;
/** Finished data is handed to the browser in pieces of this size, so that it doesn't pile up in memory. */
const PIECE = 8 * 1024 * 1024;

/** Error numbers of the engine's file system. */
const NOT_ALLOWED = 63;
const NO_SPACE = 51;

export type EngineInput = {
  /** Place below /in, with "/" between folders. */
  path: string;
  data: Blob;
  modified?: number;
};

export type EngineOutput = {
  /** Place below /out. */
  path: string;
  data: Blob;
};

export type EngineRun = {
  /** 0 when all went well, 1 for a warning, 2 and more for an error. */
  code: number;
  lines: string[];
  /** Messages about problems, without empty lines. */
  errors: string[];
  /** Files written to /out, in the order in which they were made. */
  files: EngineOutput[];
  /** Whether it was stopped because it wrote more than allowed. */
  tooMuch: boolean;
};

type Attributes = { size?: number; [name: string]: unknown };
type Node = {
  name: string;
  mode: number;
  usedBytes: number;
  node_ops: NodeOps;
  stream_ops: StreamOps;
};
type NodeOps = {
  mknod: (parent: Node, name: string, mode: number, device: number) => Node;
  setattr: (node: Node, attributes: Attributes) => void;
  [name: string]: unknown;
};
type StreamOps = {
  llseek: (stream: Stream, offset: number, whence: number) => number;
  read: (
    stream: Stream,
    buffer: Uint8Array,
    offset: number,
    length: number,
    position: number,
  ) => number;
  write: (
    stream: Stream,
    buffer: Uint8Array,
    offset: number,
    length: number,
    position: number,
  ) => number;
};
type Stream = { node: Node; position: number };

/** The parts of the engine's file system that are used here. Its types leave some of them out. */
type EngineFs = {
  ErrnoError: new (code: number) => Error;
  mkdir: (path: string) => Node;
  chdir: (path: string) => void;
  mount: (type: unknown, options: object, path: string) => Node;
  lookupPath: (path: string) => { node: Node & { mount: { type: unknown } } };
  getPath: (node: Node) => string;
  isFile: (mode: number) => boolean;
  create: (path: string) => Node;
  utime: (path: string, accessed: number, modified: number) => void;
};

/** Tells where a stream continues after a jump. */
const seekIn =
  (fs: EngineFs): StreamOps["llseek"] =>
  (stream, offset, whence) => {
    const start =
      whence === 1 ? stream.position : whence === 2 ? stream.node.usedBytes : 0;
    if (start + offset < 0) throw new fs.ErrnoError(28);
    return start + offset;
  };

/** Reads files without waiting. Only workers have it, so the types for pages leave it out. */
declare const FileReaderSync:
  (new () => { readAsArrayBuffer: (data: Blob) => ArrayBuffer }) | undefined;

/** Makes a function that reads a part of a file at once, without waiting, as the engine needs it. */
const readerOf = async (
  data: Blob,
): Promise<(start: number, end: number) => Uint8Array> => {
  if (typeof FileReaderSync === "undefined") {
    // Outside of a worker, such as in tests, the whole file is read first.
    const bytes = new Uint8Array(await data.arrayBuffer());
    return (start, end) => bytes.subarray(start, end);
  }
  const reader = new FileReaderSync();
  return (start, end) =>
    new Uint8Array(reader.readAsArrayBuffer(data.slice(start, end)));
};

/** Places files where the engine can read them piece by piece. */
const placeInputs = async (
  fs: EngineFs,
  files: readonly EngineInput[],
  folders: readonly string[],
  onRead?: (bytes: number) => void,
) => {
  const made = new Set<string>();
  /** Makes a folder and those above it. */
  const makeFolder = (path: string) => {
    if (made.has(path)) return;
    const above = path.lastIndexOf("/");
    if (above > 0) makeFolder(path.slice(0, above));
    fs.mkdir(path);
    made.add(path);
  };
  makeFolder("/in");
  for (const folder of folders) makeFolder(`/in/${folder}`);
  for (const { path, data, modified } of files) {
    const full = `/in/${path}`;
    makeFolder(full.slice(0, full.lastIndexOf("/")));
    const node = fs.create(full);
    if (modified !== undefined) fs.utime(full, modified, modified);
    const readPart = await readerOf(data);
    let start = 0;
    let ahead: Uint8Array = new Uint8Array(0);
    node.usedBytes = data.size;
    node.stream_ops = {
      llseek: seekIn(fs),
      read: (_stream, buffer, offset, length, position) => {
        const size = Math.min(length, data.size - position);
        if (size <= 0) return 0;
        if (position < start || position + size > start + ahead.length) {
          start = position;
          ahead = readPart(
            position,
            Math.min(data.size, position + Math.max(size, READ_AHEAD)),
          );
        }
        buffer.set(
          ahead.subarray(position - start, position - start + size),
          offset,
        );
        onRead?.(size);
        return size;
      },
      write: () => {
        throw new fs.ErrnoError(NOT_ALLOWED);
      },
    };
  }
};

/** A file that is being written, kept as pieces. */
type Written = {
  path: string;
  pieces: Blob[];
  waiting: Uint8Array<ArrayBuffer>[];
  waitingSize: number;
  size: number;
};

/** Joins the pieces of a written file. */
const join = (file: Written): Blob => {
  if (file.waitingSize) file.pieces.push(new Blob(file.waiting));
  file.waiting = [];
  file.waitingSize = 0;
  return new Blob(file.pieces);
};

/** Watches the folder /out and keeps what is written there outside of the engine's memory. */
const collectOutputs = (
  fs: EngineFs,
  limit: number,
  onWrite?: (bytes: number) => void,
) => {
  const files: Written[] = [];
  const state = { tooMuch: false };
  let total = 0;
  fs.mkdir("/out");
  const root = fs.mount(fs.lookupPath("/").node.mount.type, {}, "/out");
  const folderOps = root.node_ops;

  /** Starts keeping what is written to a new file. */
  const capture = (node: Node) => {
    const path = fs.getPath(node).replace(/^\/out\//, "");
    let file: Written;
    /** Starts from nothing, also when the engine writes a second file with the same name. */
    const begin = () => {
      file = { path, pieces: [], waiting: [], waitingSize: 0, size: 0 };
      files.push(file);
    };
    begin();
    const { setattr } = node.node_ops;
    node.node_ops = {
      ...node.node_ops,
      setattr: (target, { size, ...rest }) => {
        if (size === 0 && file.size) begin();
        if (size !== undefined) target.usedBytes = size;
        setattr(target, rest);
      },
    };
    node.stream_ops = {
      llseek: seekIn(fs),
      read: () => {
        throw new fs.ErrnoError(NOT_ALLOWED);
      },
      write: (stream, buffer, offset, length, position) => {
        total += length;
        if (total > limit) {
          state.tooMuch = true;
          throw new fs.ErrnoError(NO_SPACE);
        }
        const bytes = new Uint8Array(length);
        bytes.set(buffer.subarray(offset, offset + length));
        if (position === file.size) {
          file.waiting.push(bytes);
          file.waitingSize += length;
          if (file.waitingSize >= PIECE) file.pieces = [join(file)];
        } else {
          // Happens once or twice per archive, when its beginning is completed at the end.
          const before = join(file);
          file.pieces = [
            before.slice(0, position),
            new Blob([new Uint8Array(Math.max(0, position - file.size))]),
            new Blob([bytes]),
            before.slice(position + length),
          ];
        }
        file.size = Math.max(file.size, position + length);
        stream.node.usedBytes = Math.max(stream.node.usedBytes, file.size);
        onWrite?.(length);
        return length;
      },
    };
  };

  root.node_ops = {
    ...folderOps,
    mknod: (parent, name, mode, device) => {
      const node = folderOps.mknod(parent, name, mode, device);
      if (fs.isFile(mode)) capture(node);
      else node.node_ops = root.node_ops;
      return node;
    },
  };
  return { files, state };
};

/** Runs one 7-Zip command. Files are read from /in, and what it writes to /out is returned. */
export const runSevenZip = async (
  args: readonly string[],
  {
    inputs,
    folders = [],
    limit = Infinity,
    onRead,
    onWrite,
  }: {
    inputs: readonly EngineInput[];
    /** Empty folders below /in. */
    folders?: readonly string[];
    /** Most bytes that may be written. */
    limit?: number;
    onRead?: (bytes: number) => void;
    onWrite?: (bytes: number) => void;
  },
): Promise<EngineRun> => {
  const lines: string[] = [];
  const errors: string[] = [];
  const engine = await startEngine({
    print: (line) => lines.push(line),
    printErr: (line) => {
      if (line.trim()) errors.push(line);
    },
  });
  const fs = engine.FS as unknown as EngineFs;
  await placeInputs(fs, inputs, folders, onRead);
  const { files, state } = collectOutputs(fs, limit, onWrite);
  fs.chdir("/in");
  // The types say that nothing comes back, but it is the exit code.
  const main = engine.callMain as unknown as (
    ...input: Parameters<SevenZipModule["callMain"]>
  ) => number;
  const code = main([...args]);
  return {
    code,
    lines,
    errors,
    files: files.map((file) => ({ path: file.path, data: join(file) })),
    tooMuch: state.tooMuch,
  };
};
