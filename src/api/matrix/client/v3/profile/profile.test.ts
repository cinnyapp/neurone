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

import { getProfile } from "./profile";
import { GetProfileOK } from "./profile.type";

test("get user profile request", () => {
  const userId = "@user:server.name";

  expect(getProfile({ pathParams: { userId } })).toEqual({
    method: "GET",
    path: `/_matrix/client/v3/profile/${encodeURIComponent(userId)}`,
  });
});

test("user profile includes a time zone and custom fields", () => {
  const profile: GetProfileOK = {
    "m.tz": "India/Kolkata",
    "org.example.bio": "Hello",
  };

  const timeZone: string | undefined = profile["m.tz"];
  expect(timeZone).toBe("India/Kolkata");
  expect(profile["org.example.bio"]).toBe("Hello");
});
