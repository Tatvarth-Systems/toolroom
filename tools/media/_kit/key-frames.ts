import { EncodedPacketSink } from "mediabunny";

import { mainTracks, openInput } from "./open";

/** Lists the moments, in seconds, at which a video can be cut without writing its picture anew. */
export const findKeyFrames = async ({
  file,
}: {
  file: File;
}): Promise<number[]> => {
  const input = await openInput(file);
  const { video } = await mainTracks(input);
  if (!video) return [];
  const sink = new EncodedPacketSink(video);
  const times: number[] = [];
  let packet = await sink.getFirstKeyPacket({ metadataOnly: true });
  while (packet) {
    times.push(packet.timestamp);
    packet = await sink.getNextKeyPacket(packet, { metadataOnly: true });
  }
  return times;
};
