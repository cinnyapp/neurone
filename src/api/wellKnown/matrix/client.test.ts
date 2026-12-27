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

import { getClient } from "./client";
import { GetClientOK } from "./client.type";

test("get client discovery information without authentication", () => {
  expect(getClient({})).toEqual({
    method: "GET",
    path: "/.well-known/matrix/client",
  });
});

test("client discovery supports identity servers and application extensions", () => {
  const discovery: GetClientOK = {
    "m.homeserver": { base_url: "https://matrix.example.org/" },
    "m.identity_server": { base_url: "https://identity.example.org" },
    "org.example.feature": { enabled: true },
  };

  expect(discovery["m.homeserver"].base_url).toBe(
    "https://matrix.example.org/",
  );
  expect(discovery["m.identity_server"]?.base_url).toBe(
    "https://identity.example.org",
  );
});
