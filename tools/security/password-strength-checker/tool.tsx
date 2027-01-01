"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { ResultEmpty, ResultRows } from "@/components/tool/calculator";
import { TextField } from "@/components/ui/text-field";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { describeDuration } from "../_kit/guess-time";
import { SecretField } from "../_kit/secret-field";
import { StrengthMeter } from "../_kit/strength-meter";
import { useEarlyStrength } from "../_kit/use-early-strength";
import { adviceFor, readOwnWords } from "./logic";

/** Loads the checker and its word lists in the browser only. */
const loadStrength = () =>
  import.meta.env.SSR ? null : import("../_kit/strength");
/** Loads nothing: the lists are large, so they wait until something is typed. */
const loadNothing = () => null;

/** Password strength checker that explains its verdict in plain words. */
const PasswordStrengthChecker = () => {
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [own, setOwn] = useState("");
  useEarlyStrength();
  const checker = useBrowserModule(password ? loadStrength : loadNothing);
  const typed = useDeferredValue(password);
  const ownWords = useMemo(() => readOwnWords(own), [own]);
  const strength = useMemo(
    () => typed && checker?.checkStrength(typed, ownWords),
    [checker, typed, ownWords],
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-5">
        <SecretField
          label="Password to check"
          value={password}
          onChange={setPassword}
          onShown={setShown}
          hint="Checked on your device as you type. It is never sent or stored."
        />
        <TextField
          label="Words about you (optional)"
          value={own}
          onChange={setOwn}
          placeholder="Names, birthplace, pet, team…"
          hint="Somebody who knows you tries these first, so the check counts them as easy."
          spellCheck={false}
        />
      </div>

      {strength ? (
        <div className="space-y-5">
          <div role="status">
            <StrengthMeter
              level={strength.level}
              note={`${[...password].length} characters`}
            />
          </div>
          <section aria-label="Time to guess it">
            <h2 className="font-sans text-sm font-semibold tracking-normal">
              Time to guess it
            </h2>
            <ResultRows
              rows={[
                {
                  label: "On a website that limits tries",
                  value: describeDuration(strength.seconds.onlineLimited),
                },
                {
                  label: "On a website without a limit",
                  value: describeDuration(strength.seconds.online),
                },
                {
                  label: "After a leak, well protected",
                  value: describeDuration(strength.seconds.slowHash),
                },
                {
                  label: "After a leak, poorly protected",
                  value: describeDuration(strength.seconds.fastHash),
                  strong: true,
                },
              ]}
            />
          </section>
          {strength.weaknesses.length > 0 && (
            <section aria-label="What makes it easier">
              <h2 className="font-sans text-sm font-semibold tracking-normal">
                What makes it easier
              </h2>
              <ul className="mt-2 space-y-2 text-sm">
                {strength.weaknesses.map(({ part, text }, index) => (
                  <li key={index}>
                    <code className="mr-1.5 rounded bg-surface-muted px-1.5 py-0.5 font-mono break-all">
                      {shown ? part : "•".repeat([...part].length)}
                    </code>
                    {text}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {strength.kind !== "made" && (
            <p className="text-sm text-muted">
              {strength.kind === "random"
                ? "Hardly any of it is a word, name, date or keyboard pattern, so it is judged as random characters. If you made it up from something, it is weaker than this."
                : "This looks like a passphrase, so it is judged as words drawn at random from a list. A saying, a lyric or a sentence you made up is weaker than this."}
            </p>
          )}
          <section aria-label="What to do">
            <h2 className="font-sans text-sm font-semibold tracking-normal">
              What to do
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {adviceFor(typed, strength).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <ResultEmpty>
          {password ? "Loading the word lists…" : "Type a password to check it"}
        </ResultEmpty>
      )}
    </div>
  );
};

export default PasswordStrengthChecker;
