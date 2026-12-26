/*
Cinny Project
Copyright 2024-present Ajay Bura
SPDX-License-Identifier: Apache-2.0
https://cinny.in

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/

import { getAuthMetadata } from "./authMetadata";
import { GetAuthMetadataOK } from "./authMetadata.type";

test("get auth metadata request", () => {
  expect(getAuthMetadata({})).toEqual({
    method: "GET",
    path: "/_matrix/client/v1/auth_metadata",
  });
});

test("auth metadata advertises registration, device grants and account management", () => {
  const issuer = "https://account.example.org";
  const metadata: GetAuthMetadataOK = {
    account_management_actions_supported: ["org.matrix.device_delete"],
    account_management_uri: `${issuer}/manage`,
    authorization_endpoint: `${issuer}/authorize`,
    code_challenge_methods_supported: ["S256"],
    device_authorization_endpoint: `${issuer}/device`,
    grant_types_supported: [
      "authorization_code",
      "refresh_token",
      "urn:ietf:params:oauth:grant-type:device_code",
    ],
    issuer,
    prompt_values_supported: ["create"],
    registration_endpoint: `${issuer}/register`,
    response_modes_supported: ["query", "fragment"],
    response_types_supported: ["code"],
    revocation_endpoint: `${issuer}/revoke`,
    token_endpoint: `${issuer}/token`,
  };

  expect(metadata.prompt_values_supported).toContain("create");
  expect(metadata.grant_types_supported).toContain(
    "urn:ietf:params:oauth:grant-type:device_code",
  );
  expect(metadata.account_management_actions_supported).toContain(
    "org.matrix.device_delete",
  );
});
