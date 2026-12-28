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

import { getRoomAccountData, putRoomAccountData } from "./roomAccountData";
import { MediaPreviewConfigContent } from "./accountData.type";

test("get room account data request", () => {
  const userId = "@test:server.name";
  const roomId = "!roomId:server.name";
  const type = "x.test.data";

  expect(
    getRoomAccountData({
      pathParams: {
        userId,
        roomId,
        type,
      },
    }),
  ).toEqual({
    method: "GET",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/rooms/${encodeURIComponent(roomId)}/account_data/${encodeURIComponent(type)}`,
    requireAuthentication: true,
  });
});

test("put room account data request", () => {
  const userId = "@test:server.name";
  const roomId = "!roomId:server.name";
  const type = "x.test.data";
  const body = {
    xyz: false,
  };

  expect(
    putRoomAccountData({
      pathParams: {
        userId,
        roomId,
        type,
      },
      body,
    }),
  ).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/rooms/${encodeURIComponent(roomId)}/account_data/${encodeURIComponent(type)}`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("override or clear individual media preview preferences for a room", () => {
  const userId = "@test:server.name";
  const roomId = "!roomId:server.name";
  const pathParams = { userId, roomId, type: "m.media_preview_config" };
  const body: MediaPreviewConfigContent = { media_previews: "off" };

  expect(putRoomAccountData({ pathParams, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/rooms/${encodeURIComponent(roomId)}/account_data/m.media_preview_config`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
  expect(putRoomAccountData({ pathParams, body: {} }).body).toBe("{}");
});
