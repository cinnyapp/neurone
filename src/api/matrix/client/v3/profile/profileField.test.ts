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

import {
  deleteProfileField,
  getProfileField,
  putProfileField,
} from "./profileField";

test("reject a profile field body that does not match the requested key", () => {
  const pathParams = { userId: "@user:server.name", keyName: "m.tz" };

  for (const body of [
    {},
    { displayname: "Alice" },
    { "m.tz": "India/Kolkata", displayname: "Alice" },
    { "m.tz": undefined },
  ]) {
    expect(() => putProfileField({ pathParams, body })).toThrow(TypeError);
  }
});

test("get user profile field request", () => {
  const userId = "@user:server.name";
  const keyName = "org.example.bio";

  expect(getProfileField({ pathParams: { userId, keyName } })).toEqual({
    method: "GET",
    path: `/_matrix/client/v3/profile/${encodeURIComponent(userId)}/${keyName}`,
  });
});

test("put user time zone request", () => {
  const userId = "@user:server.name";
  const keyName = "m.tz";
  const body = { "m.tz": "India/Kolkata" };

  expect(putProfileField({ pathParams: { userId, keyName }, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/profile/${encodeURIComponent(userId)}/${keyName}`,
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("put custom profile field request", () => {
  const userId = "@user:server.name";
  const keyName = "org.example.preferences";
  const body = { [keyName]: { languages: ["en", "fr"], public: false } };

  expect(putProfileField({ pathParams: { userId, keyName }, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/profile/${encodeURIComponent(userId)}/${keyName}`,
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("delete user profile field request", () => {
  const userId = "@user:server.name";
  const keyName = "org.example.bio";

  expect(deleteProfileField({ pathParams: { userId, keyName } })).toEqual({
    method: "DELETE",
    path: `/_matrix/client/v3/profile/${encodeURIComponent(userId)}/${keyName}`,
    rateLimited: true,
    requireAuthentication: true,
  });
});
