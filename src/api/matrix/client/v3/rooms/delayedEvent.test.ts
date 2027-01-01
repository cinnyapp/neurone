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

import { putDelayedEvent } from "./delayedEvent";
import { PutDelayedEventBody, PutDelayedEventOK } from "./delayedEvent.type";
import { GetEventOK } from "./event.type";

const pathParams = {
  roomId: "!room:server.name",
  eventType: "org.example/notice",
  txnId: "txn/1?x",
};

const invalidDurations = [
  0,
  -1,
  1.5,
  NaN,
  Infinity,
  Number.MAX_SAFE_INTEGER + 1,
];

test.each(invalidDurations)("reject invalid delay_ms %s", (delay_ms) => {
  const body = { content: {}, delay_ms };
  expect(() => putDelayedEvent({ pathParams, body })).toThrow("delay_ms");
});

test.each(invalidDurations)(
  "reject invalid sticky_duration_ms %s",
  (sticky_duration_ms) => {
    const body = { content: {}, delay_ms: 1000, sticky_duration_ms };
    expect(() => putDelayedEvent({ pathParams, body })).toThrow(
      "sticky_duration_ms",
    );
  },
);

test("reject a sticky state event even with an empty state key", () => {
  const body = {
    content: {},
    delay_ms: 1000,
    state_key: "",
    sticky_duration_ms: 300000,
  } as unknown as PutDelayedEventBody;
  expect(() => putDelayedEvent({ pathParams, body })).toThrow("state_key");
});

test("schedule a delayed event with encoded path parameters", () => {
  const body = { content: { body: "Hello" }, delay_ms: 60000 };

  expect(putDelayedEvent({ pathParams, body })).toEqual({
    method: "PUT",
    path: "/_matrix/client/v3/rooms/!room%3Aserver.name/delayed_event/org.example%2Fnotice/txn%2F1%3Fx",
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test.each([
  { state_key: "" },
  { state_key: "key" },
  { sticky_duration_ms: 600000 },
])("preserve delayed event options %j", (options) => {
  const body: PutDelayedEventBody = { content: {}, delay_ms: 1, ...options };
  expect(putDelayedEvent({ pathParams, body }).body).toBe(JSON.stringify(body));
});

test("schedule a sticky MatrixRTC leave event", () => {
  const memberId = "member-id";
  const body = {
    content: {
      member: { id: memberId, membership: "leave" },
      slot_id: "org.example.app#default",
      sticky_key: memberId,
      leave_reason: { code: "delayed_leave" },
    },
    delay_ms: 30000,
    sticky_duration_ms: 3600000,
  };
  const request = putDelayedEvent({
    pathParams: {
      roomId: "!room:server.name",
      eventType: "m.rtc.member",
      txnId: "leave",
    },
    body,
  });

  expect(request.path).toBe(
    "/_matrix/client/v3/rooms/!room%3Aserver.name/delayed_event/m.rtc.member/leave",
  );
  expect(request.body).toBe(JSON.stringify(body));
});

test("match a scheduled event to its delay ID in unsigned data", () => {
  const scheduled: PutDelayedEventOK = { delay_id: "delay/1" };
  const unsigned: GetEventOK["unsigned"] = {
    delay_id: scheduled.delay_id,
  };
  const delayId: string | undefined = unsigned.delay_id;
  expect(delayId).toBe("delay/1");
});
