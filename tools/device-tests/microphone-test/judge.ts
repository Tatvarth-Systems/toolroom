/** Says what a level means. The level is the loudest moment of the last seconds, in dB. */
export const judge = (
  peak: number,
): { tone: "good" | "bad"; title: string; advice: string } => {
  if (peak < -65)
    return {
      tone: "bad",
      title: "Nothing is heard",
      advice:
        "Look for a mute switch on the cable, the headset or the keyboard. Then check that the right microphone is chosen.",
    };
  if (peak < -34)
    return {
      tone: "bad",
      title: "Very quiet",
      advice:
        "Say something. If it stays like this while you speak, move closer or raise the input level in the settings of your system.",
    };
  if (peak > -1)
    return {
      tone: "bad",
      title: "Too loud",
      advice:
        "Loud parts will crackle. Move away a little or lower the input level in the settings of your system.",
    };
  return {
    tone: "good",
    title: "Your microphone works",
    advice: "The level is right for calls and recordings.",
  };
};
