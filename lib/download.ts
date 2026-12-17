/** Saves a blob to the visitor's device using a temporary in-memory link. */
export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Safari may still be reading the blob when click() returns, so free it a little later.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

/** Saves text as a file of the given type. */
export const downloadText = (text: string, filename: string, type: string) =>
  downloadBlob(new Blob([text], { type }), filename);
