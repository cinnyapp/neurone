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

import { putDelayedEvent, putSend, putStateEvent } from "../../v3/rooms";
import { RtcMemberContent, RtcSlotContent } from "./events.type";

const roomId = "!room:server.name";
const slotId = "org.example.app#default";
const application = { type: "org.example.app", "org.example.muted": false };

test("open and close a MatrixRTC slot with its slot ID as the state key", () => {
  const pathParams = { roomId, eventType: "m.rtc.slot", stateKey: slotId };
  const open: RtcSlotContent = {
    status: "open",
    application,
    encryption: { type: "m.per_member" },
  };
  const closed: RtcSlotContent = { status: "closed" };

  const request = putStateEvent({ pathParams, body: open });
  expect(request.path).toBe(
    "/_matrix/client/v3/rooms/!room%3Aserver.name/state/m.rtc.slot/org.example.app%23default",
  );
  expect(request.body).toBe(JSON.stringify(open));
  expect(putStateEvent({ pathParams, body: closed }).body).toBe(
    JSON.stringify(closed),
  );
});

test("send a sticky MatrixRTC membership and schedule its delayed leave", () => {
  const eventType = "m.rtc.member";
  const memberId = "member-id";
  const join: RtcMemberContent = {
    application,
    member: { id: memberId, membership: "join" },
    slot_id: slotId,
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
  const leave: RtcMemberContent = {
    member: { id: memberId, membership: "leave" },
    slot_id: slotId,
    sticky_key: memberId,
    leave_reason: { code: "delayed_leave" },
  };
  const sticky_duration_ms = 3600000;
  const request = putSend({
    pathParams: { roomId, eventType, txnId: "join" },
    searchParams: { sticky_duration_ms },
    body: join,
  });
  expect(request.path).toContain(
    "/send/m.rtc.member/join?sticky_duration_ms=3600000",
  );
  expect(request.body).toBe(JSON.stringify(join));

  const delayed = putDelayedEvent({
    pathParams: { roomId, eventType, txnId: "leave" },
    body: { content: leave, delay_ms: 30000, sticky_duration_ms },
  });
  expect(JSON.parse(delayed.body as string)).toEqual({
    content: leave,
    delay_ms: 30000,
    sticky_duration_ms,
  });
});
