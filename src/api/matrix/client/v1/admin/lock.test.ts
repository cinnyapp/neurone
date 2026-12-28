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

import { getLock, putLock } from "./lock";

test("get account lock status", () => {
  const userId = "@user/name:server.name";

  expect(getLock({ pathParams: { userId } })).toEqual({
    method: "GET",
    path: `/_matrix/client/v1/admin/lock/${encodeURIComponent(userId)}`,
    requireAuthentication: true,
  });
});

test.each([true, false])("set account locked=%s", (locked) => {
  const userId = "@user/name:server.name";
  const body = { locked };

  expect(putLock({ pathParams: { userId }, body })).toEqual({
    method: "PUT",
    path: `/_matrix/client/v1/admin/lock/${encodeURIComponent(userId)}`,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});
