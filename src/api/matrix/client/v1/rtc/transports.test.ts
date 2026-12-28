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

import { getTransports } from "./transports";
import { GetTransportsOK } from "./transports.type";

test("get the homeserver's MatrixRTC transports", () => {
  expect(getTransports({})).toEqual({
    method: "GET",
    path: "/_matrix/client/v1/rtc/transports",
    rateLimited: true,
    requireAuthentication: true,
  });
});

test("preserve transport preference order and connection details", () => {
  const { transports }: GetTransportsOK = {
    transports: [
      { type: "org.example.main", "org.example.url": "wss://rtc.example.org" },
      { type: "org.example.fallback" },
    ],
  };

  expect(transports.map((transport) => transport.type)).toEqual([
    "org.example.main",
    "org.example.fallback",
  ]);
  expect(transports[0]["org.example.url"]).toBe("wss://rtc.example.org");
});
