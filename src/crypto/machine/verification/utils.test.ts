import { VerificationMethod } from "@matrix-org/matrix-sdk-crypto-wasm";
import { verificationMethodFromRust, verificationMethodToRust } from "./utils";

it.each([
  ["m.sas.v1", VerificationMethod.SasV1],
  ["m.qr_code.scan.v1", VerificationMethod.QrCodeScanV1],
  ["m.qr_code.show.v1", VerificationMethod.QrCodeShowV1],
  ["m.reciprocate.v1", VerificationMethod.ReciprocateV1],
] as const)("converts %s to its SDK method and back", (name, method) => {
  expect(verificationMethodToRust(name)).toBe(method);
  expect(verificationMethodFromRust(method)).toBe(name);
});
