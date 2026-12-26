"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect, OptionBar } from "@/tools/data/_table/controls";

import { codecName } from "../_kit/codec-names";
import { MediaConverter } from "../_kit/converter";
import { stemOf } from "../_kit/describe";
import { runJob } from "../_kit/run-job";
import { pickLargeTarget } from "../_kit/save-target";
import type { OpenMedia } from "../_kit/use-media";
import {
  keeps,
  VIDEO_FORMATS,
  videoFormat,
  type VideoKind,
} from "../_kit/video-formats";
import { VIDEO_QUALITIES, type VideoQuality } from "../_kit/video-quality";

const KINDS = VIDEO_FORMATS.map(({ id, name }) => ({ value: id, label: name }));

/** Video Converter: turns videos into MP4, WebM, MOV or MKV, without loss wherever that is possible. */
const VideoConverter = () => {
  const [kind, setKind] = useState<VideoKind>("mp4");
  const [quality, setQuality] = useState<VideoQuality>("high");
  const [always, setAlways] = useState(false);

  /** Tells whether the picture of a file has to be written anew. */
  const isRewritten = ({ info }: OpenMedia) =>
    always || !keeps(kind, { picture: info.video?.codec }).picture;

  /** Says what becomes of a file. */
  const describe = (entry: OpenMedia) =>
    isRewritten(entry)
      ? `The picture is written anew as ${codecName(videoFormat(kind).pictures[0])}`
      : `The picture stays as it is, without any loss`;

  return (
    <MediaConverter
      need="picture"
      settings={{ kind, quality, always }}
      describe={describe}
      zipName="converted-videos"
      work={async ({ file }, { isSingle, ...options }) => {
        const stem = stemOf(file.name);
        const handle = isSingle
          ? await pickLargeTarget(file.size, `${stem}.${kind}`)
          : undefined;
        if (handle === null) throw new Error("No place to save was chosen.");
        return runJob(
          "convertVideo",
          { file, kind, stem, quality, always, handle },
          options,
        );
      }}
    >
      {(entries) => (
        <div className="space-y-2">
          <OptionBar>
            <InlineSelect
              label="Convert to"
              value={kind}
              options={KINDS}
              onChange={setKind}
            />
            {(always || entries.some(isRewritten)) && (
              <InlineSelect
                label="Quality"
                value={quality}
                options={VIDEO_QUALITIES}
                onChange={setQuality}
              />
            )}
            <Checkbox
              label="Always write the picture anew"
              checked={always}
              onChange={(event) => setAlways(event.target.checked)}
            />
          </OptionBar>
          <p className="text-xs text-muted">{videoFormat(kind).hint}</p>
        </div>
      )}
    </MediaConverter>
  );
};

export default VideoConverter;
