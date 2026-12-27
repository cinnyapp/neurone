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

import { getSupport } from "./support";
import { GetSupportOK } from "./support.type";

test("get server support information without authentication", () => {
  expect(getSupport({})).toEqual({
    method: "GET",
    path: "/.well-known/matrix/support",
  });
});

test("support information can provide a page or administrator contacts", () => {
  const page: GetSupportOK = { support_page: "https://example.org/help" };
  const contacts: GetSupportOK = {
    contacts: [
      { role: "m.role.admin", matrix_id: "@admin:example.org" },
      { role: "m.role.security", email_address: "security@example.org" },
    ],
  };

  expect(page.contacts).toBeUndefined();
  expect(contacts.contacts?.[0].matrix_id).toBe("@admin:example.org");
  expect(contacts.contacts?.[1].email_address).toBe("security@example.org");
});
