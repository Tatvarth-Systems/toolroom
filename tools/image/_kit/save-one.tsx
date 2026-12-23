"use client";

import type { ReactNode } from "react";

import type { Recipe } from "./make";
import { nameFiles } from "./picture-list";
import { runJob } from "./run-job";
import { SaveWork } from "./save-work";
import type { OpenPicture } from "./use-pictures";

/** Button that makes one picture when it is pressed, for tools in which every small change would start the work again. */
export const SaveOne = ({
  picture,
  recipe,
  suffix,
  ...rest
}: {
  picture: OpenPicture;
  /** What to do; leave out while a setting is missing. */
  recipe?: Recipe;
  suffix: string;
  onClear: () => void;
  /** Called once the file was handed over. */
  onSaved?: () => void;
  /** Options shown beside the button. */
  children?: ReactNode;
}) => {
  /** Follows the recipe and names the file after the picture. */
  const run = async (what: Recipe) => {
    const { file, page } = picture;
    const made = await runJob("make", { file, page, recipe: what });
    const [{ name }] = nameFiles([{ picture, made }], suffix);
    return [{ ...made, name }];
  };
  return (
    <SaveWork
      work={JSON.stringify(recipe) ?? ""}
      run={recipe && (() => run(recipe))}
      {...rest}
    />
  );
};
