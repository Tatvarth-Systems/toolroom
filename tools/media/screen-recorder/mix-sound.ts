/** Puts the sound of several streams into one track, because a recording can hold only one. */
export const mixSound = (
  streams: readonly MediaStream[],
): { tracks: MediaStreamTrack[]; close: () => void } => {
  const loud = streams.filter((stream) => stream.getAudioTracks().length);
  if (loud.length < 2)
    return {
      tracks: loud.flatMap((stream) => stream.getAudioTracks()),
      close: () => {},
    };
  const context = new AudioContext();
  const target = context.createMediaStreamDestination();
  // Two loud sounds at once would be more than a file can hold.
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -6;
  limiter.ratio.value = 20;
  limiter.knee.value = 0;
  limiter.attack.value = 0.002;
  limiter.connect(target);
  for (const stream of loud)
    context.createMediaStreamSource(stream).connect(limiter);
  void context.resume();
  return {
    tracks: target.stream.getAudioTracks(),
    close: () => void context.close(),
  };
};
