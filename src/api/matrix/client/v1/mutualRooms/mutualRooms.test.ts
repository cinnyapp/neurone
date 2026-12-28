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

import { getMutualRooms } from "./mutualRooms";
import { GetMutualRoomsOK } from "./mutualRooms.type";

test("get mutual rooms without a pagination token", () => {
  expect(
    getMutualRooms({ searchParams: { user_id: "@user:server.name" } }),
  ).toEqual({
    method: "GET",
    path: "/_matrix/client/v1/mutual_rooms?user_id=%40user%3Aserver.name",
    rateLimited: true,
    requireAuthentication: true,
  });
});

test("get the next page of mutual rooms with an encoded token", () => {
  const page: GetMutualRoomsOK = {
    count: 3,
    joined: ["!room:server.name"],
    next_batch: "page+/2=",
  };

  expect(
    getMutualRooms({
      searchParams: { user_id: "@user:server.name", from: page.next_batch },
    }),
  ).toEqual({
    method: "GET",
    path: "/_matrix/client/v1/mutual_rooms?user_id=%40user%3Aserver.name&from=page%2B%2F2%3D",
    rateLimited: true,
    requireAuthentication: true,
  });
});
