import { expect, it } from "vitest";

import {
  decodeJwt,
  JWT_ALGORITHMS,
  signJwt,
  verifyJwt,
  type JwtAlgorithm,
} from "../_kit/jwt";
import { createTestKeys } from "./keys";

it.each(Object.keys(JWT_ALGORITHMS) as JwtAlgorithm[])(
  "makes %s keys that sign and verify",
  async (alg) => {
    const keys = await createTestKeys(alg);
    const signed = await signJwt({ alg }, { sub: "1" }, keys.signing);
    if (!signed.ok) throw new Error(signed.error);
    const token = decodeJwt(signed.value);
    if (!token.ok) throw new Error(token.error);
    expect(await verifyJwt(token.value, keys.checking)).toEqual({
      ok: true,
      value: true,
    });
  },
);
