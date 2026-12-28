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

import { postJoin } from "./join";

test("post join room with alias or id request", () => {
  const roomIdOrAlias = "!room.server.name";
  const body = {
    reason: "some reason",
  };

  expect(
    postJoin({
      pathParams: { roomIdOrAlias },
      searchParams: {
        via: ["server.name"],
      },
      body,
    }),
  ).toEqual({
    method: "POST",
    path: `/_matrix/client/v3/join/${encodeURIComponent(roomIdOrAlias)}?via=server.name`,
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("join a version 12 room using a domainless room ID and via servers", () => {
  const roomIdOrAlias = "!abcdefghijklmnopqrstuvwxyz0123456789_-ABCDE";

  expect(
    postJoin({
      pathParams: { roomIdOrAlias },
      searchParams: { via: ["one.example", "two.example"] },
    }),
  ).toEqual({
    method: "POST",
    path: `/_matrix/client/v3/join/${roomIdOrAlias}?via=one.example&via=two.example`,
    rateLimited: true,
    requireAuthentication: true,
    body: "{}",
  });
});
