"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { useDataSource } from "@/tools/data/_table/data-input";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { CodeTool } from "../_kit/code-tool";

/** Loads the YAML library in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const SAMPLE = `docker run -d --name orders-db \\
  -p 5432:5432 \\
  -e POSTGRES_PASSWORD=change-me \\
  -e POSTGRES_DB=orders \\
  -v orders-data:/var/lib/postgresql/data \\
  --health-cmd "pg_isready -U postgres" --health-interval 10s \\
  --restart unless-stopped \\
  postgres:17-alpine`;

/** Turns docker run commands into a Compose file. */
const DockerRunToCompose = () => {
  const source = useDataSource();
  const [keepVolumes, setKeepVolumes] = useState(false);
  const logic = useBrowserModule(loadLogic);
  const text = useDeferredValue(source.text);
  const result = useMemo(
    () =>
      logic && text.trim() ? logic.toCompose(text, { keepVolumes }) : undefined,
    [logic, text, keepVolumes],
  );
  const services = result?.ok ? result.value.services : [];

  return (
    <CodeTool
      source={source}
      options={
        <Checkbox
          label="Use my existing volumes"
          checked={keepVolumes}
          onChange={(event) => setKeepVolumes(event.target.checked)}
        />
      }
      input={{
        label: "docker run command",
        accept: ".sh,.txt,.md,text/plain",
        placeholder: "Paste one or more docker run commands",
        sample: SAMPLE,
      }}
      output={{
        label: "Compose file",
        value: result?.ok ? result.value.yaml : "",
        extension: "yaml",
        mime: "application/yaml",
        placeholder: "The Compose file appears here",
        name: "compose",
      }}
      error={result && !result.ok ? { message: result.error } : undefined}
      success={
        services.length
          ? `${services.length === 1 ? "Service" : "Services"}: ${services.join(", ")}`
          : undefined
      }
      notes={result?.ok ? result.value.notes : []}
    />
  );
};

export default DockerRunToCompose;
