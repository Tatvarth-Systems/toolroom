import { FileDrop } from "@/tools/data/_table/file-drop";

import type { PictureState } from "./use-picture";

/** Asks for a picture by drop, choice or paste, and explains when one can't be opened. */
export const PictureInput = ({ picture }: { picture: PictureState }) => (
  <div className="space-y-2">
    <FileDrop
      accept="image/*,.heic,.heif"
      onFiles={([file]) => void picture.open(file)}
      title={
        picture.isSample
          ? "Drop a picture here, or paste one"
          : "Drop another picture"
      }
      hint={
        picture.isSample
          ? "You see a sample until then. Your picture stays on this device."
          : "JPG, PNG, WebP and others"
      }
      className="py-6"
    />
    {picture.error && (
      <p role="alert" className="text-sm text-danger">
        {picture.error}
      </p>
    )}
  </div>
);
