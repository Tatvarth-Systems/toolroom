export type SampleKind = "eml" | "msg" | "tnef" | "mbox";

const NAMES: Readonly<Record<SampleKind, string>> = {
  eml: "Goa trip.eml",
  msg: "Goa trip.msg",
  tnef: "winmail.dat",
  mbox: "Travel.mbox",
};

/** Makes an email to try a tool with, with a drawn picture in it. */
export const makeMailSample = async (kind: SampleKind): Promise<File> => {
  // Keeps the sample maker and its library out of the server bundle.
  if (import.meta.env.SSR) return new File([], NAMES[kind]);
  const [{ drawSample }, sample, { writeEml }] = await Promise.all([
    import("@/tools/design/_kit/sample-picture"),
    import("./sample"),
    import("./write-eml"),
  ]);
  const picture = await new Promise<Blob | null>((resolve) =>
    drawSample().toBlob(resolve, "image/png"),
  );
  const mail = sample.sampleMail(picture!);
  const write = {
    eml: writeEml,
    msg: sample.writeMsg,
    tnef: sample.writeTnef,
    mbox: sample.writeMbox,
  }[kind];
  return new File([await write(mail)], NAMES[kind]);
};
