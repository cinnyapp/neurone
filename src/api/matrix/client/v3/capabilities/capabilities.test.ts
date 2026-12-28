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

import { getCapabilities } from "./capabilities";
import { GetCapabilitiesOK } from "./capabilities.type";

test("get server capabilities request", () => {
  expect(getCapabilities({})).toEqual({
    method: "GET",
    path: "/_matrix/client/v3/capabilities",
    rateLimited: true,
    requireAuthentication: true,
  });
});

test("profile field restrictions coexist with other capabilities", () => {
  const { capabilities }: GetCapabilitiesOK = {
    capabilities: {
      "m.profile_fields": { enabled: true, allowed: ["displayname", "m.tz"] },
      "org.example.feature": { enabled: false },
    },
  };

  expect(capabilities["m.profile_fields"]?.allowed).toContain("m.tz");
});

test("account moderation permissions can be advertised independently", () => {
  const { capabilities }: GetCapabilitiesOK = {
    capabilities: {
      "m.account_moderation": { lock: true },
    },
  };

  expect(capabilities["m.account_moderation"]?.lock).toBe(true);
  expect(capabilities["m.account_moderation"]?.suspend).toBeUndefined();
});

test("server can advertise automatic room forgetting on leave", () => {
  const { capabilities }: GetCapabilitiesOK = {
    capabilities: { "m.forget_forced_upon_leave": { enabled: true } },
  };

  expect(capabilities["m.forget_forced_upon_leave"]?.enabled).toBe(true);
});

test("server can advertise delayed event limits or disable scheduling", () => {
  const { capabilities }: GetCapabilitiesOK = {
    capabilities: {
      "m.delayed_events": { max_delay_ms: 86400000, max_scheduled: 0 },
    },
  };

  expect(capabilities["m.delayed_events"]?.max_delay_ms).toBe(86400000);
  expect(capabilities["m.delayed_events"]?.max_scheduled).toBe(0);
});

test.each([false, true])(
  "server can set URL preview availability to %s",
  (enabled) => {
    const { capabilities }: GetCapabilitiesOK = {
      capabilities: { "m.preview_url": { enabled } },
    };

    expect(capabilities["m.preview_url"]?.enabled).toBe(enabled);
  },
);
