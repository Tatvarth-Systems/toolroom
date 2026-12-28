import { TextField } from "@/components/ui/text-field";
import { ImageField, Pair, Section } from "@/tools/business/_documents/fields";

import type { Sender } from "./letter";

/** Form for the head of the paper and the person who signs. */
export const SenderFields = ({
  sender,
  onChange,
}: {
  sender: Sender;
  onChange: (sender: Sender) => void;
}) => {
  /** Changes some fields. */
  const set = (patch: Partial<Sender>) => onChange({ ...sender, ...patch });
  return (
    <Section title="Your company and signature" open>
      <Pair>
        <TextField
          label="Company"
          value={sender.company}
          maxLength={200}
          onChange={(company) => set({ company })}
        />
        <TextField
          label="Email, phone, website"
          value={sender.contact}
          maxLength={300}
          onChange={(contact) => set({ contact })}
        />
      </Pair>
      <TextField
        label="Address"
        rows={2}
        value={sender.address}
        maxLength={500}
        onChange={(address) => set({ address })}
      />
      <Pair>
        <TextField
          label="Signed by"
          value={sender.signer}
          maxLength={200}
          onChange={(signer) => set({ signer })}
        />
        <TextField
          label="Their job title"
          value={sender.signerTitle}
          maxLength={200}
          onChange={(signerTitle) => set({ signerTitle })}
        />
        <ImageField
          label="Logo"
          hint="PNG or JPG. It stays on your device."
          value={sender.logo}
          onChange={(logo) => set({ logo })}
        />
        <ImageField
          label="Signature"
          hint="Leave it out to sign by hand."
          value={sender.signature}
          onChange={(signature) => set({ signature })}
        />
      </Pair>
    </Section>
  );
};
