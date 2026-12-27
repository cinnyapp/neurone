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

import { postCreateRoom } from "./createRoom";
import { PostCreateRoomBody } from "./createRoom.type";

test("create room request", () => {
  const body: PostCreateRoomBody = {
    name: "testRoom",
    topic: "testing",
    visibility: "private",
    preset: "private_chat",
    invite: ["@useriD:server.name"],
  };

  expect(postCreateRoom({ body })).toEqual({
    method: "POST",
    path: "/_matrix/client/v3/createRoom",
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("create a version 12 room with additional creators", () => {
  const body: PostCreateRoomBody = {
    room_version: "12",
    preset: "trusted_private_chat",
    invite: ["@invitee:server.name"],
    creation_content: {
      additional_creators: ["@creator:server.name"],
      "m.federate": false,
      "org.example.custom": true,
    },
  };

  const expectedBody = JSON.stringify(body);
  expect(postCreateRoom({ body })).toEqual({
    method: "POST",
    path: "/_matrix/client/v3/createRoom",
    requireAuthentication: true,
    body: expectedBody,
  });
  const creators: string[] | undefined =
    body.creation_content?.additional_creators;
  expect(creators).toEqual(["@creator:server.name"]);
});

test("create a dedicated moderation policy room", () => {
  const body: PostCreateRoomBody = { creation_content: { type: "m.policy" } };

  expect(postCreateRoom({ body }).body).toBe(JSON.stringify(body));
});
