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

import { GetInitialSyncOK } from "../rooms";
import { getEvents } from "./events";
import { GetEventsOK } from "./events.type";

test("peek into a room using its initial sync token", () => {
  const initial: GetInitialSyncOK = {
    room_id: "!room:server.name",
    account_data: [],
    messages: { chunk: [], end: "from+/=" },
  };

  expect(
    getEvents({
      searchParams: {
        room_id: initial.room_id,
        from: initial.messages?.end,
        timeout: 0,
      },
    }),
  ).toEqual({
    method: "GET",
    path: "/_matrix/client/v3/events?room_id=%21room%3Aserver.name&from=from%2B%2F%3D&timeout=0",
    requireAuthentication: true,
  });
});

test("peek into a version 12 room with only a room ID", () => {
  expect(getEvents({ searchParams: { room_id: "!opaque" } }).path).toBe(
    "/_matrix/client/v3/events?room_id=%21opaque",
  );
});

test("continue peeking after an empty result", () => {
  const page: GetEventsOK = { chunk: [], start: "a", end: "b" };
  expect(
    getEvents({ searchParams: { room_id: "!opaque", from: page.end } }).path,
  ).toBe("/_matrix/client/v3/events?room_id=%21opaque&from=b");
});
