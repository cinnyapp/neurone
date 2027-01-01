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

import { putSend } from "./send";
import { ImageInfo } from "./send.type";

test.each([0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
  "reject invalid sticky_duration_ms %s",
  (sticky_duration_ms) => {
    const pathParams = {
      roomId: "!room:server.name",
      eventType: "m.room.message",
      txnId: "txn",
    };
    const searchParams = { sticky_duration_ms };
    expect(() => putSend({ pathParams, searchParams, body: {} })).toThrow(
      "sticky_duration_ms",
    );
  },
);

test("send the requested sticky duration in the query and preserve the body", () => {
  const pathParams = {
    roomId: "!room:server.name",
    eventType: "org.example/notice",
    txnId: "txn/1",
  };
  const body = { sticky_key: "key", text: "Hello" };
  const searchParams = { sticky_duration_ms: 600000 };
  expect(putSend({ pathParams, searchParams, body })).toEqual({
    method: "PUT",
    path: "/_matrix/client/v3/rooms/!room%3Aserver.name/send/org.example%2Fnotice/txn%2F1?sticky_duration_ms=600000",
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("send a sticky MatrixRTC membership with transport details", () => {
  const pathParams = {
    roomId: "!room:server.name",
    eventType: "m.rtc.member",
    txnId: "join",
  };
  const memberId = "member-id";
  const body = {
    application: { type: "org.example.app", "org.example.muted": false },
    member: { id: memberId, membership: "join" },
    slot_id: "org.example.app#default",
    sticky_key: memberId,
    transports: {
      can_subscribe: ["org.example.transport"],
      published: [
        {
          type: "org.example.transport",
          "org.example.url": "wss://rtc.example.org",
        },
      ],
    },
  };
  const searchParams = { sticky_duration_ms: 3600000 };
  const request = putSend({ pathParams, searchParams, body });

  expect(request.path).toBe(
    "/_matrix/client/v3/rooms/!room%3Aserver.name/send/m.rtc.member/join?sticky_duration_ms=3600000",
  );
  expect(request.body).toBe(JSON.stringify(body));
});

test("put send message request", () => {
  const roomId = "!roomId:server.name";
  const eventType = "evt_type";
  const txnId = "txn";

  const body = {
    name: "xyz",
  };

  expect(putSend({ pathParams: { roomId, eventType, txnId }, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/send/${encodeURIComponent(eventType)}/${encodeURIComponent(txnId)}`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("send a redaction with the target event in the content", () => {
  const roomId = "!roomId:server.name";
  const pathParams = { roomId, eventType: "m.room.redaction", txnId: "txn" };
  const body = { redacts: "$eventId", reason: "spam" };

  expect(putSend({ pathParams, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/send/m.room.redaction/txn`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("preserve animation metadata on images and stickers", () => {
  const roomId = "!roomId:server.name";
  const image: ImageInfo = { is_animated: false };
  const sticker: ImageInfo = { is_animated: true };
  const media = { body: "wave", url: "mxc://server.name/wave" };

  for (const [eventType, body] of [
    ["m.room.message", { ...media, msgtype: "m.image", info: image }],
    ["m.sticker", { ...media, info: sticker }],
  ] as const) {
    const pathParams = { roomId, eventType, txnId: "txn" };
    expect(putSend({ pathParams, body }).body).toBe(JSON.stringify(body));
  }
});
