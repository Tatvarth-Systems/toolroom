/** What to do with a flag of docker run. */
export type Rule =
  /** One value, used as it is written. */
  | { kind: "text"; key: string }
  | { kind: "number"; key: string }
  | { kind: "list"; key: string }
  | { kind: "map"; key: string }
  | { kind: "switch"; key: string }
  /** Handled by its own code. */
  | { kind: "own"; value: boolean }
  /** Makes no difference in Compose. */
  | { kind: "ignored"; value: boolean }
  /** Has no counterpart; the visitor is told. */
  | { kind: "lost"; value: boolean; why: string };

/** Builds rules of one kind; names that differ in Compose follow a colon. */
const rules = (
  kind: "text" | "number" | "list" | "map" | "switch",
  names: string,
): Record<string, Rule> =>
  Object.fromEntries(
    names.split(" ").map((item) => {
      const [flag, key = flag.replaceAll("-", "_")] = item.split(":");
      return [flag, { kind, key }];
    }),
  );

/** Builds rules that only say whether a value follows. */
const plain = (
  kind: "own" | "ignored",
  value: boolean,
  names: string,
): Record<string, Rule> =>
  Object.fromEntries(names.split(" ").map((name) => [name, { kind, value }]));

/** Every flag of docker run, checked against the source of the Docker command line in December 2026. */
export const FLAGS: Record<string, Rule> = {
  ...rules(
    "text",
    "name:container_name hostname domainname user workdir:working_dir restart platform pull:pull_policy runtime isolation ipc pid uts userns:userns_mode cgroupns:cgroup cgroup-parent shm-size memory:mem_limit memory-reservation:mem_reservation memory-swap:memswap_limit cpuset-cpus:cpuset stop-signal mac-address cpu-rt-period cpu-rt-runtime umask",
  ),
  ...rules(
    "number",
    "cpus cpu-shares cpu-period cpu-quota cpu-count cpu-percent pids-limit oom-score-adj memory-swappiness:mem_swappiness",
  ),
  ...rules(
    "list",
    "env-file label-file:label_file cap-add cap-drop security-opt device:devices device-cgroup-rule:device_cgroup_rules group-add add-host:extra_hosts dns dns-option:dns_opt dns-opt dns-search expose link:links tmpfs",
  ),
  ...rules(
    "map",
    "label:labels annotation:annotations sysctl:sysctls storage-opt",
  ),
  ...rules(
    "switch",
    "tty interactive:stdin_open privileged read-only init oom-kill-disable use-api-socket",
  ),
  ...plain(
    "own",
    true,
    "env publish volume mount network net network-alias net-alias ip ip6 entrypoint gpus ulimit log-driver log-opt health-cmd health-interval health-timeout health-retries health-start-period health-start-interval stop-timeout volumes-from blkio-weight blkio-weight-device device-read-bps device-write-bps device-read-iops device-write-iops",
  ),
  ...plain("own", false, "no-healthcheck"),
  ...plain("ignored", true, "attach detach-keys"),
  ...plain("ignored", false, "detach quiet sig-proxy disable-content-trust"),
  rm: {
    kind: "lost",
    value: false,
    why: "Compose keeps the container after it stops, and docker compose down removes it",
  },
  "publish-all": {
    kind: "lost",
    value: false,
    why: "Compose can't publish every port by itself, so list the ones you need under ports",
  },
  cidfile: {
    kind: "lost",
    value: true,
    why: "use docker compose ps -q to get the container ID",
  },
  "cpuset-mems": {
    kind: "lost",
    value: true,
    why: "Compose has no setting for it",
  },
  "kernel-memory": {
    kind: "lost",
    value: true,
    why: "Docker no longer supports it",
  },
  "link-local-ip": {
    kind: "lost",
    value: true,
    why: "set link_local_ips on the network by hand",
  },
  "volume-driver": {
    kind: "lost",
    value: true,
    why: "set driver on the volume under volumes at the end of the file",
  },
  "io-maxbandwidth": {
    kind: "lost",
    value: true,
    why: "Compose has no setting for it",
  },
  "io-maxiops": {
    kind: "lost",
    value: true,
    why: "Compose has no setting for it",
  },
};

/** One-letter flags and their long names. */
export const SHORT: Record<string, string> = {
  a: "attach",
  c: "cpu-shares",
  d: "detach",
  e: "env",
  h: "hostname",
  i: "interactive",
  l: "label",
  m: "memory",
  P: "publish-all",
  p: "publish",
  q: "quiet",
  t: "tty",
  u: "user",
  v: "volume",
  w: "workdir",
};
