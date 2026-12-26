/** Gives each file a name of its own, so that none replaces another in a ZIP. */
export const uniqueNames = (
  stems: readonly string[],
  ending: string,
): string[] => {
  const taken = new Set<string>();
  return stems.map((stem) => {
    let name = `${stem}.${ending}`;
    // Many systems don't tell capital letters apart.
    for (let count = 2; taken.has(name.toLowerCase()); count += 1)
      name = `${stem}-${count}.${ending}`;
    taken.add(name.toLowerCase());
    return name;
  });
};
