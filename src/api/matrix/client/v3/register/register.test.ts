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

import { postRegister } from "./register";
import { PostRegisterBody } from "./register.type";

test("post register request", () => {
  expect(postRegister({ searchParams: { kind: "user" } })).toEqual({
    method: "POST",
    path: "/_matrix/client/v3/register?kind=user",
    rateLimited: true,
    body: JSON.stringify({}),
  });
});

test("application service registration without legacy login", () => {
  const body: PostRegisterBody = {
    type: "m.login.application_service",
    username: "_bridge_user",
    inhibit_login: true,
  };

  expect(postRegister({ body })).toEqual({
    method: "POST",
    path: "/_matrix/client/v3/register",
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});
