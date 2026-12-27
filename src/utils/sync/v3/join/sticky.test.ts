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

import { JoinRoom } from "../../../../api/matrix/client/v3/sync";
import { roomSticky } from "./sticky";
import { roomTimeline } from "./timeline";

test("return an empty list when the sticky section or event list is absent", () => {
  expect(roomSticky({})).toEqual([]);
  expect(roomSticky({ sticky: {} })).toEqual([]);
});

test("read unexpired sticky events separately from the timeline", () => {
  const event = {
    content: { sticky_key: "key" },
    event_id: "$sticky",
    origin_server_ts: 123,
    sender: "@user:server.name",
    type: "org.example.notice",
    sticky: { duration_ms: 600000 },
    unsigned: { sticky_duration_remaining_ms: 1000 },
  };
  const room: JoinRoom = {
    sticky: { events: [event] },
    timeline: { events: [], limited: true },
  };

  const [sticky] = roomSticky(room);
  expect(sticky.sticky?.duration_ms).toBe(600000);
  expect(sticky.unsigned?.sticky_duration_remaining_ms).toBe(1000);
  expect(roomTimeline(room)).toEqual([]);
});
