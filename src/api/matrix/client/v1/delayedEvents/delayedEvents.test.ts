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
  getDelayedEvent,
  postDelayedEventCancel,
  postDelayedEventRestart,
  postDelayedEventSend,
} from "./delayedEvents";
import { GetDelayedEventOK } from "./delayedEvents.type";

const pathParams = { delayId: "delay/1?x#2" };

test("get a delayed event by its opaque ID", () => {
  expect(getDelayedEvent({ pathParams })).toEqual({
    method: "GET",
    path: "/_matrix/client/v1/delayed_events/delay%2F1%3Fx%232",
    rateLimited: true,
    requireAuthentication: true,
  });
});

test.each([
  ["cancel", postDelayedEventCancel],
  ["restart", postDelayedEventRestart],
  ["send", postDelayedEventSend],
] as const)("%s a delayed event", (action, endpoint) => {
  expect(endpoint({ pathParams })).toEqual({
    method: "POST",
    path: `/_matrix/client/v1/delayed_events/delay%2F1%3Fx%232/${action}`,
    rateLimited: true,
    requireAuthentication: true,
  });
});

test("read pending, sent and cancelled delayed events", () => {
  const pending: GetDelayedEventOK<{ topic: string }> = {
    content: { topic: "New topic" },
    delay_id: pathParams.delayId,
    delay_ms: 60000,
    delayed_since_ts: 1000,
    room_id: "!room:server.name",
    state_key: "",
    type: "m.room.topic",
  };
  const sent: GetDelayedEventOK = {
    ...pending,
    finalised: { event_id: "$sent", finalised_ts: 61000 },
  };
  const cancelled: GetDelayedEventOK = {
    ...pending,
    finalised: { finalised_ts: 3000 },
  };
  const failed: GetDelayedEventOK = {
    ...pending,
    finalised: { finalised_ts: 61000, error: { errcode: "M_FORBIDDEN" } },
  };

  expect(pending.finalised).toBeUndefined();
  expect(sent.finalised?.event_id).toBe("$sent");
  expect(cancelled.finalised).toEqual({ finalised_ts: 3000 });
  expect(failed.finalised?.error?.errcode).toBe("M_FORBIDDEN");
});
