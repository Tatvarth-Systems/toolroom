/**
 * Finds slips in a SMILES that the drawing library lets pass and would draw as another molecule:
 * brackets that don't pair up, and signs that lead nowhere.
 */
export const findSlip = (smiles: string): string | undefined => {
  if (/[^A-Za-z0-9@+\-[\]()=#$:/\\.%*~]/.test(smiles))
    return "It has a sign that SMILES don’t use.";
  let depth = 0;
  let isInside = false;
  for (const sign of smiles) {
    if (sign === "[") {
      if (isInside) return "A square bracket is opened twice.";
      isInside = true;
    } else if (sign === "]") {
      if (!isInside) return "A square bracket is closed but not opened.";
      isInside = false;
    } else if (sign === "(") depth += 1;
    else if (sign === ")") {
      depth -= 1;
      if (depth < 0) return "A round bracket is closed but not opened.";
    }
  }
  if (isInside) return "A square bracket is opened but not closed.";
  if (depth) return "A round bracket is opened but not closed.";
  if (/\(\)/.test(smiles)) return "A pair of brackets is empty.";
  if (/%(?!\d\d|\()/.test(smiles)) return "Two digits must follow a % sign.";
  if (/[=#$:/\\~]$|[=#$:/\\~]\)|^[=#$:]/.test(smiles))
    return "A bond leads nowhere.";
  return undefined;
};
