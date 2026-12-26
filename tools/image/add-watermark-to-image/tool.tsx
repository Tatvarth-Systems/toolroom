"use client";

import { useState } from "react";

import { OptionBar } from "@/tools/data/_table/controls";

import { DressedCanvas, PreviewBox } from "../_kit/dressed-canvas";
import { FormatSelect } from "../_kit/format-options";
import { fineQuality, type FormatChoice } from "../_kit/formats";
import { PictureDrop } from "../_kit/picture-drop";
import { PictureList } from "../_kit/picture-list";
import { isOpen, usePictures } from "../_kit/use-pictures";
import { useResults } from "../_kit/use-results";
import {
  useWatermark,
  WatermarkContent,
  WatermarkLook,
} from "../_kit/watermark-settings";

/** Add Watermark to Image: puts a text or a logo on one or many pictures. */
const AddWatermarkToImage = () => {
  const pictures = usePictures({ preview: 1200 });
  const [chosen, setChosen] = useState<number>();
  const [format, setFormat] = useState<FormatChoice>("same");
  const state = useWatermark();
  const { watermark } = state;

  const results = useResults(
    pictures.entries,
    ({ look: { format: source } }) =>
      watermark && {
        dress: { watermark },
        format,
        quality: fineQuality(format, source),
      },
  );
  const open = pictures.entries.filter(isOpen);
  const shown = open.find(({ id }) => id === chosen) ?? open[0];

  if (!pictures.entries.length)
    return (
      <PictureDrop pictures={pictures} title="Drop pictures to watermark" />
    );

  return (
    <div className="space-y-5">
      <WatermarkContent state={state} />
      {shown?.look.preview && (
        <PreviewBox>
          <DressedCanvas
            picture={shown.look.preview}
            size={shown.look}
            outfit={{ dress: { watermark } }}
          />
        </PreviewBox>
      )}
      <WatermarkLook state={state} />
      <OptionBar>
        <FormatSelect value={format} onChange={setFormat} />
      </OptionBar>
      <PictureList
        pictures={pictures}
        results={results}
        suffix="watermark"
        zipName="watermarked-pictures.zip"
        selected={shown?.id}
        onSelect={setChosen}
        hint={state.hint}
      />
      <PictureDrop pictures={pictures} title="Add more pictures" compact />
    </div>
  );
};

export default AddWatermarkToImage;
