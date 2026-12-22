import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a docker run command. It may run over several lines.",
    "Read the notes about volumes, passwords and options that were left out.",
    "Tick Use my existing volumes if the container already holds data you need.",
    "Copy the result into a file named compose.yaml and start it with docker compose up -d.",
  ],
  sections: [
    {
      heading: "Why a Compose file is easier to live with",
      paragraphs: [
        "A `docker run` command is quick to type and easy to lose. Weeks later nobody remembers which ports and volumes were used. A Compose file keeps the same settings in a form that can be read, changed and stored in Git.",
        "To update a service, change the version of the image in the file and run `docker compose up -d` again. Only what changed is started anew. Before you start it the first time, `docker compose config` checks the file and shows how Compose understands it.",
      ],
    },
    {
      heading: "What each option becomes",
      paragraphs: [
        "Most options have a direct counterpart. These are the ones you will meet most often.",
      ],
      table: {
        caption: "Docker run options in a Compose file",
        head: ["docker run", "Compose"],
        rows: [
          ["`-p 8080:80`", "`ports`"],
          ["`-v data:/srv`", "`volumes`"],
          ["`-e NAME=value`", "`environment`"],
          ["`--env-file .env`", "`env_file`"],
          ["`--name web`", "`container_name`"],
          ["`--restart always`", "`restart`"],
          ["`--network back`", "`networks`"],
          ["`-it`", "`stdin_open` and `tty`"],
          ["`--gpus all`", "`gpus`"],
          ["`-m 512m`", "`mem_limit`"],
        ],
      },
    },
    {
      heading: "Volumes: where your data may seem to vanish",
      paragraphs: [
        "`docker run -v data:/srv` uses a volume named data. Compose puts the name of the project in front, so it creates a new and empty volume such as shop_data. Your old data still exists, but the new container doesn't see it.",
        "Tick Use my existing volumes to mark them as `external`. Compose then uses the volume you already have. Stop and remove the old container first, because two databases must never write to the same files.",
      ],
    },
    {
      heading: "Several containers and passwords",
      paragraphs: [
        "You can paste several commands at once. Each becomes a service in the same file, and services can reach each other by name. That often makes `--link` and a network of your own unnecessary.",
        "Passwords in the command end up in the file. Move them to an `.env` file next to it and write `${DB_PASSWORD}` in their place. Compose reads that file by itself. To keep such files in step between computers, use [Env File Compare](/tools/env-file-compare).",
      ],
    },
  ],
  useCases: [
    "Moving a test container to a permanent setup.",
    "Turning the command in an image's documentation into a file.",
    "Joining an app and its database in one file.",
    "Finding out what an old start script really does.",
  ],
  faq: [
    {
      question: "How do I convert docker run to Docker Compose?",
      answer:
        "Paste the command here, copy the result into a file named compose.yaml, and run docker compose up -d in the same folder.",
    },
    {
      question: "Does Compose need a version line at the top?",
      answer:
        "No. Current versions of Compose ignore it and show a warning, so it is left out here.",
    },
    {
      question: "What happens to --rm and -d?",
      answer:
        "-d isn't part of the file, because you add it to docker compose up. --rm has no counterpart: docker compose down removes the containers instead.",
    },
    {
      question: "Can I convert several commands at once?",
      answer:
        "Yes. Paste them one below the other, and each becomes a service. Other commands in between, such as docker pull, are skipped and listed.",
    },
    {
      question: "Is my command sent anywhere?",
      answer:
        "No. It is converted in your browser, including any passwords in it.",
    },
  ],
});
