import { serveTasks } from "@/tools/developer/_kit/worker-task";

import { renameFiles } from "./logic";

serveTasks(renameFiles);
