/** Takes the picture that a video shows right now, in its full size. */
export const takePhoto = async (
  video: HTMLVideoElement,
  isMirrored: boolean,
): Promise<Blob> => {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const context = canvas.getContext("2d")!;
  if (isMirrored) {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(video, 0, 0);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (made) =>
        made
          ? resolve(made)
          : reject(new Error("The photo couldn't be saved. Try again.")),
      "image/jpeg",
      0.95,
    ),
  );
};
