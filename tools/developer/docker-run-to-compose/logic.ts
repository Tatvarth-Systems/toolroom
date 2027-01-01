import { Document, Scalar, visit } from "yaml";

import { failure, success, type Result } from "../_kit/result";
import { isSensitiveName } from "../_kit/secrets";
import { splitCommand } from "../_kit/shell";
import { FLAGS, SHORT } from "./flags";

type Service = Record<string, unknown>;
type Options = {
  /** Use volumes that docker run already made, instead of new ones. */
  keepVolumes: boolean;
};
type Read = {
  name: string;
  service: Service;
  volumes: string[];
  networks: string[];
  notes: string[];
};

/** Cuts a text at the first separator; the second part is undefined when there is none. */
const cut = (text: string, separator: string): [string, string | undefined] => {
  const at = text.indexOf(separator);
  return at < 0
    ? [text, undefined]
    : [text.slice(0, at), text.slice(at + separator.length)];
};

/** Reads a=1,b=2 as Docker writes it; a value in double quotes may hold commas. */
const readPairs = (text: string): [string, string | undefined][] =>
  (text.match(/(?:"[^"]*"|[^,"])+/g) ?? []).map((part) =>
    cut(part.replaceAll('"', ""), "="),
  );

/** Replaces the ways to write "this folder", which Compose understands as a dot. */
const readPath = (path: string): string =>
  path.replace(/^(?:\$\(pwd\)|\$\{PWD\}|\$PWD|%cd%)(?=$|[\\/:])/i, ".");

/** Returns a list in a record, creating it when it is missing. */
const listIn = (record: Record<string, unknown>, key: string): unknown[] =>
  (record[key] ??= []) as unknown[];

/** Returns a map in a record, creating it when it is missing. */
const mapIn = (
  record: Record<string, unknown>,
  key: string,
): Record<string, unknown> => (record[key] ??= {}) as Record<string, unknown>;

/** Uses a real number where the text is one. */
const readNumber = (text: string): number | string =>
  /^-?\d+(?:\.\d+)?$/.test(text) ? Number(text) : text;

/** Reads --mount into the long form of a volume. */
const readMount = (text: string, notes: string[]): Record<string, unknown> => {
  const mount: Record<string, unknown> = { type: "volume" };
  for (const [key, value = "true"] of readPairs(text)) {
    if (key === "type") mount.type = value;
    else if (key === "source" || key === "src") mount.source = readPath(value);
    else if (["target", "dst", "destination"].includes(key))
      mount.target = value;
    else if (key === "readonly" || key === "ro")
      mount.read_only = value !== "false" && value !== "0";
    else if (key === "bind-propagation")
      mapIn(mount, "bind").propagation = value;
    else if (key === "volume-nocopy")
      mapIn(mount, "volume").nocopy = value !== "false";
    else if (key === "volume-subpath") mapIn(mount, "volume").subpath = value;
    else if (key === "tmpfs-size")
      mapIn(mount, "tmpfs").size = readNumber(value);
    else if (key === "tmpfs-mode") mapIn(mount, "tmpfs").mode = value;
    else notes.push(`${key} in --mount isn't converted. Add it by hand.`);
  }
  return mount;
};

/** Reads --gpus into the form Compose uses. */
const readGpus = (text: string): unknown => {
  if (text === "all") return "all";
  const request: Record<string, unknown> = {};
  for (const [key, value] of readPairs(
    text.replace(/^"?(device=[^"]*)"?$/, '"$1"'),
  )) {
    if (value === undefined)
      request.count = key === "all" ? "all" : Number(key);
    else if (key === "device") request.device_ids = value.split(",");
    else if (key === "count")
      request.count = value === "all" ? value : Number(value);
    else if (key === "capabilities") request.capabilities = value.split(",");
    else request[key] = value;
  }
  return [request];
};

/** Turns a name into one that Compose accepts for a service. */
const serviceName = (text: string): string =>
  text
    .replace(/@.*$/, "")
    .split("/")
    .at(-1)!
    .replace(/:.*$/, "")
    .replace(/[^\w.-]+/g, "-") || "app";

/** Reads the words of one docker run command. */
const readRun = (words: readonly string[]): Result<Read> => {
  const service: Service = {};
  const notes: string[] = [];
  const volumes = new Set<string>();
  const networks: { name: string; options: Record<string, unknown> }[] = [];
  const network: Record<string, unknown> = {};
  let entrypoint: string | undefined;

  /** Applies one flag with its value. */
  const apply = (flag: string, value: string): string | undefined => {
    const rule = FLAGS[flag];
    if (rule.kind === "lost") notes.push(`--${flag} is left out: ${rule.why}.`);
    else if (rule.kind === "text") service[rule.key] = value;
    else if (rule.kind === "number") service[rule.key] = readNumber(value);
    else if (rule.kind === "switch") {
      if (value !== "false") service[rule.key] = true;
    } else if (rule.kind === "list") listIn(service, rule.key).push(value);
    else if (rule.kind === "map") {
      const [name, text] = cut(value, "=");
      mapIn(service, rule.key)[name] = text ?? "";
    } else if (rule.kind === "own")
      switch (flag) {
        case "env": {
          const [name, text] = cut(value, "=");
          // Without a value, Compose takes it from the shell, as docker run does.
          mapIn(service, "environment")[name] = text ?? null;
          break;
        }
        case "publish":
          listIn(service, "ports").push(value);
          break;
        case "volume": {
          const path = readPath(value);
          listIn(service, "volumes").push(path);
          const [source, target] = cut(path, ":");
          if (target && /^[A-Za-z0-9][\w.-]+$/.test(source))
            volumes.add(source);
          break;
        }
        case "mount": {
          const mount = readMount(value, notes);
          if (!mount.target) return "--mount needs a target.";
          listIn(service, "volumes").push(mount);
          if (mount.type === "volume" && mount.source)
            volumes.add(String(mount.source));
          break;
        }
        case "network":
        case "net": {
          const pairs = readPairs(value);
          const name = pairs.find(([key]) => key === "name")?.[1] ?? value;
          if (/^(?:host|none|container:.+)$/.test(name))
            service.network_mode = name;
          else if (!/^(?:bridge|default)$/.test(name)) {
            const options: Record<string, unknown> = {};
            for (const [key, text] of name === value ? [] : pairs) {
              if (key === "alias") listIn(options, "aliases").push(text);
              else if (key === "ip") options.ipv4_address = text;
              else if (key === "ip6") options.ipv6_address = text;
              else if (key === "mac-address") options.mac_address = text;
              else if (key !== "name")
                notes.push(
                  `${key} in --network isn't converted. Add it by hand.`,
                );
            }
            networks.push({ name, options });
          }
          break;
        }
        case "network-alias":
        case "net-alias":
          listIn(network, "aliases").push(value);
          break;
        case "ip":
          network.ipv4_address = value;
          break;
        case "ip6":
          network.ipv6_address = value;
          break;
        case "entrypoint":
          entrypoint = value;
          break;
        case "gpus":
          service.gpus = readGpus(value);
          break;
        case "ulimit": {
          const [name, limits = ""] = cut(value, "=");
          const [soft, hard] = limits.split(":").map(Number);
          mapIn(service, "ulimits")[name] =
            hard === undefined ? soft : { soft, hard };
          break;
        }
        case "log-driver":
          mapIn(service, "logging").driver = value;
          break;
        case "log-opt": {
          const [name, text = ""] = cut(value, "=");
          mapIn(mapIn(service, "logging"), "options")[name] = text;
          break;
        }
        case "no-healthcheck":
          mapIn(service, "healthcheck").disable = true;
          break;
        case "health-cmd":
          mapIn(service, "healthcheck").test = value;
          break;
        case "health-retries":
          mapIn(service, "healthcheck").retries = readNumber(value);
          break;
        case "stop-timeout":
          service.stop_grace_period = `${value}s`;
          break;
        case "volumes-from":
          listIn(service, "volumes_from").push(`container:${value}`);
          break;
        case "blkio-weight":
          mapIn(service, "blkio_config").weight = readNumber(value);
          break;
        default:
          if (flag.startsWith("health-"))
            mapIn(service, "healthcheck")[flag.slice(7).replaceAll("-", "_")] =
              value;
          else {
            const [path, amount = ""] = cut(value, ":");
            const weight = flag === "blkio-weight-device";
            listIn(
              mapIn(service, "blkio_config"),
              weight ? "weight_device" : flag.replaceAll("-", "_"),
            ).push({
              path,
              [weight ? "weight" : "rate"]: readNumber(amount),
            });
          }
      }
    return undefined;
  };

  let i = 0;
  for (
    ;
    i < words.length && words[i].startsWith("-") && words[i] !== "-";
    i++
  ) {
    const word = words[i];
    if (word === "--") {
      i += 1;
      break;
    }
    if (word.startsWith("--")) {
      const [flag, given] = cut(word.slice(2), "=");
      const rule = FLAGS[flag];
      if (!rule)
        return failure(
          `--${flag} isn't an option of docker run. Check the spelling.`,
        );
      const needsValue = "value" in rule ? rule.value : rule.kind !== "switch";
      if (needsValue && given === undefined && i + 1 >= words.length)
        return failure(`--${flag} needs a value.`);
      const problem = apply(flag, given ?? (needsValue ? words[++i] : "true"));
      if (problem) return failure(problem);
      continue;
    }
    // Several letters can share one dash, and the last one may have a value: -itp 80:80.
    for (let at = 1; at < word.length; at++) {
      const flag = SHORT[word[at]];
      if (!flag)
        return failure(
          `-${word[at]} isn't an option of docker run. Check the spelling.`,
        );
      const rule = FLAGS[flag];
      if ("value" in rule ? rule.value : rule.kind !== "switch") {
        const rest = word.slice(at + 1).replace(/^=/, "");
        if (!rest && i + 1 >= words.length)
          return failure(`-${word[at]} needs a value.`);
        apply(flag, rest || words[++i]);
        break;
      }
      apply(flag, "true");
    }
  }

  const image = words[i];
  if (!image)
    return failure(
      "The image is missing. It comes after the options, such as nginx:alpine.",
    );
  const command = words.slice(i + 1);
  if (networks.length)
    service.networks = Object.fromEntries(
      networks.map(({ name, options }, index) => {
        const all = index ? options : { ...network, ...options };
        return [name, Object.keys(all).length ? all : null];
      }),
    );
  else if (Object.keys(network).length) service.networks = { default: network };
  if (service.networks && !networks.length && network.ipv4_address)
    notes.push(
      "A fixed IP address needs a network with its own subnet. Add one under networks.",
    );
  if (service.mac_address === "") delete service.mac_address;
  const passwords = Object.entries(
    (service.environment ?? {}) as Record<string, string | null>,
  )
    .filter(([name, value]) => value && isSensitiveName(name))
    .map(([name]) => name);
  if (passwords.length)
    notes.push(
      `The file contains private values: ${passwords.join(", ")}. Move them to an .env file that isn't in Git, and write \${${passwords[0]}} here.`,
    );
  if (
    [
      ...Object.values((service.environment ?? {}) as object),
      ...Object.values((service.labels ?? {}) as object),
      ...command,
      entrypoint ?? "",
      JSON.stringify(service.healthcheck ?? ""),
    ].some((text) => String(text).includes("$"))
  )
    notes.push(
      "There is a $ in a value. Compose replaces $NAME with a variable, so write $$ where you mean the sign itself.",
    );
  return success({
    name: serviceName(String(service.container_name ?? image)),
    service: {
      image,
      ...service,
      ...(entrypoint !== undefined && {
        entrypoint: entrypoint ? [entrypoint] : [],
      }),
      ...(command.length > 0 && { command }),
    },
    volumes: [...volumes],
    networks: networks.map(({ name }) => name),
    notes,
  });
};

/** The order in which people usually write a service; anything else follows. */
const ORDER =
  "image container_name platform restart entrypoint command ports environment env_file volumes networks network_mode".split(
    " ",
  );

/** Sorts the settings of a service. */
const sortService = (service: Service): Service =>
  Object.fromEntries([
    ...ORDER.filter((key) => key in service).map((key) => [key, service[key]]),
    ...Object.entries(service).filter(([key]) => !ORDER.includes(key)),
  ]);

/** Writes the file, with ports in quotes and commands on one line. */
const writeYaml = (content: unknown): string => {
  // YAML 1.1 rules put quotes around values such as yes and 22:22, which some programs misread.
  const document = new Document(content, { version: "1.1" });
  visit(document, {
    Pair: (_, pair) => {
      const key = pair.key instanceof Scalar ? pair.key.value : pair.key;
      if (key === "ports")
        visit(pair.value as Scalar, {
          Scalar: (__, item) => void (item.type = "QUOTE_DOUBLE"),
        });
      if (
        (key === "command" || key === "entrypoint") &&
        pair.value &&
        typeof pair.value === "object" &&
        "items" in pair.value
      ) {
        (pair.value as { flow?: boolean }).flow = true;
        visit(pair.value as never, {
          Scalar: (__, item) => void (item.type = "QUOTE_DOUBLE"),
        });
      }
      return undefined;
    },
  });
  return document.toString({
    lineWidth: 0,
    nullStr: "",
    directives: false,
    flowCollectionPadding: false,
  });
};

/** Splits pasted text into its docker run commands. */
const splitRuns = (text: string): string[] =>
  text
    .replace(/^[ \t]*[$#>][ \t]+(?=(?:sudo\s+)?(?:docker|podman)\b)/gm, "")
    .split(/^(?=[ \t]*(?:sudo\s+)?(?:docker|podman)\s)/m)
    .filter((part) => part.trim());

/** Converts one or more docker run commands into a Compose file. */
export const toCompose = (
  text: string,
  { keepVolumes }: Options,
): Result<{ yaml: string; services: string[]; notes: string[] }> => {
  const services: Record<string, Service> = {};
  const volumes = new Set<string>();
  const networks = new Set<string>();
  const notes = new Set<string>();
  for (const part of splitRuns(text)) {
    const split = splitCommand(part);
    if (!split.ok) return split;
    const words = split.value;
    if (words[0] === "sudo") words.shift();
    if (!/^(?:docker|podman)$/.test(words[0] ?? ""))
      return failure(
        "This doesn't start with docker run. Paste the whole command.",
      );
    const at = words[1] === "container" ? 2 : 1;
    if (words[at] !== "run" && words[at] !== "create") {
      // Lines such as docker pull and docker network create often stand beside the command.
      notes.add(
        `Skipped, because it isn't docker run: ${words.slice(0, 3).join(" ")}.`,
      );
      continue;
    }
    const run = readRun(words.slice(at + 1));
    if (!run.ok) return run;
    let { name } = run.value;
    for (let n = 2; services[name]; n++) name = `${run.value.name}-${n}`;
    services[name] = sortService(run.value.service);
    run.value.volumes.forEach((item) => volumes.add(item));
    run.value.networks.forEach((item) => networks.add(item));
    run.value.notes.forEach((note) => notes.add(note));
  }
  if (!Object.keys(services).length)
    return failure("There is no docker run command in this text.");
  if (volumes.size && !keepVolumes)
    notes.add(
      `Compose creates a new, empty volume for ${[...volumes].join(", ")}. If the old one holds data you need, tick Use my existing volumes.`,
    );
  if (networks.size)
    notes.add(
      `The network ${[...networks].join(", ")} must exist already, as with docker run. Remove external: true to let Compose create it.`,
    );
  return success({
    services: Object.keys(services),
    notes: [...notes],
    yaml: writeYaml({
      services,
      ...(volumes.size > 0 && {
        volumes: Object.fromEntries(
          [...volumes].map((name) => [
            name,
            keepVolumes ? { external: true } : null,
          ]),
        ),
      }),
      ...(networks.size > 0 && {
        networks: Object.fromEntries(
          [...networks].map((name) => [name, { external: true }]),
        ),
      }),
    }),
  });
};
