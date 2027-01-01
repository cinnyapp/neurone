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

import { getState, getStateEvent, putStateEvent } from "./state";
import { GetPolicyServerOK } from "../../../../wellKnown/matrix";
import { GetStateEventOK } from "./state.type";

test("get room state request", () => {
  const roomId = "!roomId:server.name";

  expect(getState({ pathParams: { roomId } })).toEqual({
    method: "GET",
    path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state`,
    requireAuthentication: true,
  });
});

test("get room state event request", () => {
  const roomId = "!roomId:server.name";
  const eventType = "my.evt.type";
  const stateKey = "my_key";

  expect(
    getStateEvent({ pathParams: { roomId, eventType, stateKey } }),
  ).toEqual({
    method: "GET",
    path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state/${encodeURIComponent(eventType)}/${encodeURIComponent(stateKey)}`,
    requireAuthentication: true,
  });
});

test.each(["content", "event"] as const)(
  "get room state event request with format=%s",
  (format) => {
    const roomId = "!roomId:server.name";
    const eventType = "m.room.name";
    const stateKey = "";

    expect(
      getStateEvent({
        pathParams: { roomId, eventType, stateKey },
        searchParams: { format },
      }),
    ).toEqual({
      method: "GET",
      path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state/m.room.name/?format=${format}`,
      requireAuthentication: true,
    });
  },
);

test("room state event response includes metadata for event format", () => {
  type Content = { name: string };
  const content: GetStateEventOK<Content> = { name: "Room" };
  const event: GetStateEventOK<Content, "event"> = {
    content,
    event_id: "$eventId",
    origin_server_ts: 123,
    room_id: "!roomId:server.name",
    sender: "@user:server.name",
    state_key: "",
    type: "m.room.name",
    unsigned: {
      prev_sender: "@previous:server.name",
      replaces_state: "$previous",
    },
  };

  expect(event.content.name).toBe(content.name);
  expect(event.state_key).toBe("");
  expect(event.unsigned?.replaces_state).toBe("$previous");
  const prevSender: string | undefined = event.unsigned?.prev_sender;
  expect(prevSender).toBe("@previous:server.name");
  expect(event.unsigned?.prev_content).toBeUndefined();
});

test("put room state event request", () => {
  const roomId = "!roomId:server.name";
  const eventType = "my.evt.type";
  const stateKey = "my_key";

  const body = { name: "xyz" };

  expect(
    putStateEvent({ pathParams: { roomId, eventType, stateKey }, body }),
  ).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state/${encodeURIComponent(eventType)}/${encodeURIComponent(stateKey)}`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("set a room policy server with the discovered public keys", () => {
  const roomId = "!roomId:server.name";
  const server: GetPolicyServerOK = {
    public_keys: { ed25519: "key", "org.example.algorithm": "other" },
  };
  const body = { via: "policy.example.org", ...server };

  expect(
    putStateEvent({
      pathParams: { roomId, eventType: "m.room.policy", stateKey: "" },
      body,
    }),
  ).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state/m.room.policy/`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("open and close a MatrixRTC slot with its slot ID as the state key", () => {
  const pathParams = {
    roomId: "!room:server.name",
    eventType: "m.rtc.slot",
    stateKey: "org.example.app#default",
  };
  const open = {
    status: "open",
    application: { type: "org.example.app", "org.example.muted": false },
    encryption: { type: "m.per_member" },
  };
  const closed = { status: "closed" };

  const request = putStateEvent({ pathParams, body: open });
  expect(request.path).toBe(
    "/_matrix/client/v3/rooms/!room%3Aserver.name/state/m.rtc.slot/org.example.app%23default",
  );
  expect(request.body).toBe(JSON.stringify(open));
  expect(putStateEvent({ pathParams, body: closed }).body).toBe(
    JSON.stringify(closed),
  );
});

test.each(["", "cats/party"])(
  "put a room image pack with state key '%s'",
  (stateKey) => {
    const roomId = "!roomId:server.name";
    const body = {
      images: {
        cat: { url: "mxc://server.name/cat" },
        wave: {
          body: "A waving cat",
          info: { is_animated: true, mimetype: "image/gif" },
          url: "mxc://server.name/wave",
        },
      },
      pack: {
        attribution: "Artist",
        avatar_url: "mxc://server.name/avatar",
        display_name: "Cats",
        usage: ["emoticon", "sticker"],
      },
    };

    expect(
      putStateEvent({
        pathParams: { roomId, eventType: "m.room.image_pack", stateKey },
        body,
      }),
    ).toEqual({
      method: "PUT",
      path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/state/m.room.image_pack/${encodeURIComponent(stateKey)}`,
      requireAuthentication: true,
      body: JSON.stringify(body),
    });
  },
);
