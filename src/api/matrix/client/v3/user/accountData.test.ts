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

import { getAccountData, putAccountData } from "./accountData";
import {
  ImagePackRoomsContent,
  InvitePermissionConfigContent,
  KeyBackupContent,
  MediaPreviewConfigContent,
  RecentEmojiContent,
} from "./accountData.type";

test("get account data request", () => {
  const userId = "@test:server.name";
  const type = "x.test.data";

  expect(
    getAccountData({
      pathParams: {
        userId,
        type,
      },
    }),
  ).toEqual({
    method: "GET",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/account_data/${encodeURIComponent(type)}`,
    requireAuthentication: true,
  });
});

test("put account data request", () => {
  const userId = "@test:server.name";
  const type = "x.test.data";
  const body = {
    xyz: false,
  };

  expect(
    putAccountData({
      pathParams: {
        userId,
        type,
      },
      body,
    }),
  ).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/account_data/${encodeURIComponent(type)}`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("block invites and restore normal invites with empty account data", () => {
  const userId = "@test:server.name";
  const pathParams = { userId, type: "m.invite_permission_config" };
  const body: InvitePermissionConfigContent = { default_action: "block" };

  expect(putAccountData({ pathParams, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/account_data/m.invite_permission_config`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
  expect(putAccountData({ pathParams, body: {} }).body).toBe("{}");
});

test("recent emoji account data preserves order and usage counts", () => {
  const userId = "@test:server.name";
  const pathParams = { userId, type: "m.recent_emoji" };
  const body: RecentEmojiContent = {
    recent_emoji: [
      { emoji: "👍", total: 1 },
      { emoji: "🚀", total: 5 },
    ],
  };

  expect(putAccountData({ pathParams, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/account_data/m.recent_emoji`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("global image packs preserve room IDs and empty or named state keys", () => {
  const userId = "@test:server.name";
  const pathParams = { userId, type: "m.image_pack.rooms" };
  const body: ImagePackRoomsContent = {
    rooms: {
      "!one:server.name": { "": {}, "cats/party": {} },
      "!two:server.name": { "": {} },
    },
  };

  expect(putAccountData({ pathParams, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/account_data/m.image_pack.rooms`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test.each([false, true])("set the key backup preference to %s", (enabled) => {
  const userId = "@test:server.name";
  const pathParams = { userId, type: "m.key_backup" };
  const body: KeyBackupContent = { enabled };

  expect(putAccountData({ pathParams, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/account_data/m.key_backup`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("set global media preview and invite avatar preferences", () => {
  const userId = "@test:server.name";
  const pathParams = { userId, type: "m.media_preview_config" };
  const body: MediaPreviewConfigContent = {
    media_previews: "private",
    invite_avatars: "off",
  };

  expect(putAccountData({ pathParams, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/user/${encodeURIComponent(userId)}/account_data/m.media_preview_config`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});
