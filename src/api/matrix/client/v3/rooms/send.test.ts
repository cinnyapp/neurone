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
