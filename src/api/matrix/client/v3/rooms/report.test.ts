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

import { postReport, postReportEventId } from "./report";

test("post room report request", () => {
  const roomId = "!roomId:server.name";

  const body = {
    reason: "xyz",
  };

  expect(postReport({ pathParams: { roomId }, body })).toEqual({
    method: "POST",
    path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/report`,
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});

test("room report supplies a blank reason when the body is omitted", () => {
  const pathParams = { roomId: "!roomId:server.name" };
  expect(postReport({ pathParams }).body).toBe(JSON.stringify({ reason: "" }));
});

test("event report omits the removed score field", () => {
  const pathParams = { roomId: "!roomId:server.name", eventId: "$event" };
  const body = { reason: "spam", score: -100, "org.example.category": "abuse" };

  expect(postReportEventId({ pathParams, body }).body).toBe(
    JSON.stringify({ reason: "spam", "org.example.category": "abuse" }),
  );
  expect(postReportEventId({ pathParams }).body).toBe("{}");
});

test("post event report request", () => {
  const roomId = "!roomId:server.name";
  const eventId = "$eventId:server.name";

  const body = {
    reason: "xyz",
  };

  expect(postReportEventId({ pathParams: { roomId, eventId }, body })).toEqual({
    method: "POST",
    path: `/_matrix/client/v3/rooms/${encodeURIComponent(roomId)}/report/${encodeURIComponent(eventId)}`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});
