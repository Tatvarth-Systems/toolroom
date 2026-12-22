import { describe, expect, it } from "vitest";
import { parse } from "yaml";

import { toCompose } from "./logic";

/** Converts a command that must be valid. */
const convert = (text: string, keepVolumes = false) => {
  const result = toCompose(text, { keepVolumes });
  if (!result.ok) throw new Error(result.error);
  return { ...result.value, file: parse(result.value.yaml) };
};
/** The only service of a command. */
const service = (text: string) => Object.values(convert(text).file.services)[0];

describe("toCompose", () => {
  it("writes a readable file", () => {
    expect(
      convert(
        `docker run -d --name web -p 8080:80 -e MODE=yes -v data:/srv --restart unless-stopped nginx:alpine nginx -g 'daemon off;'`,
      ).yaml,
    ).toBe(`services:
  web:
    image: nginx:alpine
    container_name: web
    restart: unless-stopped
    command: ["nginx", "-g", "daemon off;"]
    ports:
      - "8080:80"
    environment:
      MODE: "yes"
    volumes:
      - data:/srv
volumes:
  data:
`);
  });

  it("reads short flags in every form", () => {
    expect(
      service(
        "docker run -itp80:80 -e=A=1 -eB=2 -u 1000:1000 -w /app -m 512m x",
      ),
    ).toEqual({
      image: "x",
      tty: true,
      stdin_open: true,
      ports: ["80:80"],
      environment: { A: "1", B: "2" },
      user: "1000:1000",
      working_dir: "/app",
      mem_limit: "512m",
    });
  });

  it("leaves the flags of the command alone", () => {
    expect(
      service("docker run redis redis-server --appendonly yes -p 1"),
    ).toEqual({
      image: "redis",
      command: ["redis-server", "--appendonly", "yes", "-p", "1"],
    });
  });

  it("maps mounts, networks, health checks and limits", () => {
    expect(
      service(
        `docker run --mount type=bind,src="$(pwd)",dst=/app,readonly --network name=back,alias=db,ip=10.0.0.5 --network-alias api --health-cmd "curl -f localhost" --health-interval 30s --ulimit nofile=1024:2048 --ulimit nproc=5 --gpus '"device=0,1"' --log-opt max-size=10m --stop-timeout 30 --cpus 1.5 --device-read-bps /dev/sda:1mb --sysctl a.b=1 --entrypoint "" x`,
      ),
    ).toEqual({
      image: "x",
      entrypoint: [],
      volumes: [{ type: "bind", source: ".", target: "/app", read_only: true }],
      networks: { back: { aliases: ["db"], ipv4_address: "10.0.0.5" } },
      healthcheck: { test: "curl -f localhost", interval: "30s" },
      ulimits: { nofile: { soft: 1024, hard: 2048 }, nproc: 5 },
      gpus: [{ device_ids: ["0", "1"] }],
      logging: { options: { "max-size": "10m" } },
      stop_grace_period: "30s",
      cpus: 1.5,
      blkio_config: { device_read_bps: [{ path: "/dev/sda", rate: "1mb" }] },
      sysctls: { "a.b": "1" },
    });
  });

  it("combines several commands", () => {
    const { file, services, notes } = convert(
      "$ docker network create back\n$ docker run --network back --name db postgres\n$ sudo docker run --network back ghcr.io/me/app@sha256:abc\ndocker run ghcr.io/me/app:2",
    );
    expect(services).toEqual(["db", "app", "app-2"]);
    expect(file.networks).toEqual({ back: { external: true } });
    expect(notes[0]).toContain("docker network create");
  });

  it("keeps volumes on request and Windows paths apart", () => {
    expect(
      convert("docker run -v pg:/data -v 'C:\\x:/y' x", true).file.volumes,
    ).toEqual({ pg: { external: true } });
  });

  it("warns about what it can't carry over", () => {
    const { notes } = convert(
      `docker run --rm -P -e DB_PASSWORD=x -l 'rule=$2y$10' x`,
    );
    expect(notes).toHaveLength(4);
  });

  it("explains mistakes", () => {
    /** Error for a command. */
    const error = (text: string) => {
      const result = toCompose(text, { keepVolumes: false });
      return result.ok ? "" : result.error;
    };
    expect(error("docker run --nmae x y")).toContain("--nmae");
    expect(error("docker run -p")).toContain("needs a value");
    expect(error("docker run -d")).toContain("image is missing");
    expect(error("docker pull x")).toContain("no docker run");
    expect(error("npm start")).toContain("docker run");
  });
});
