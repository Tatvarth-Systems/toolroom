import { makeSamplePictures } from "@/tools/pdf/images-to-pdf/sample";

import { planShots } from "../_kit/gif-plan";
import { runJob } from "../_kit/run-job";

/** Makes a short GIF to try the tool with. */
export const makeSampleGif = async (): Promise<File> => {
  const sources = (await makeSamplePictures()).map((file) => ({ file }));
  const { data } = await runJob("gif", {
    sources,
    size: { width: 480, height: 360 },
    fit: "contain",
    background: "#ffffff",
    colors: 128,
    shots: planShots(sources.length, {
      delay: 400,
      hold: 0,
      isBounce: true,
      isReversed: false,
    }),
    plays: 0,
  });
  return new File([data], "sample.gif", { type: "image/gif" });
};
