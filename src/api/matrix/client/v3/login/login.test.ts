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

import { getLogin, postLogin } from "./login";
import { GetLoginOK, PostLoginBody, PostLoginOK } from "./login.type";

test("login can omit discovery or provide a new homeserver URL", () => {
  const login: PostLoginOK = {
    access_token: "token",
    device_id: "DEVICE",
    user_id: "@user:example.org",
  };
  const configured: PostLoginOK = {
    ...login,
    well_known: { "m.homeserver": { base_url: "https://matrix.example.org" } },
  };

  expect(login.well_known).toBeUndefined();
  expect(configured.well_known?.["m.homeserver"].base_url).toBe(
    "https://matrix.example.org",
  );
});

test("get login flow request", () => {
  expect(getLogin({})).toEqual({
    method: "GET",
    path: "/_matrix/client/v3/login",
    rateLimited: true,
  });
});

test("login flows can indicate a preferred SSO flow", () => {
  const login: GetLoginOK = {
    flows: [
      { type: "m.login.password" },
      { type: "m.login.sso", oauth_aware_preferred: true },
    ],
  };

  const preferred = login.flows?.find((flow) => flow.oauth_aware_preferred);
  expect(preferred?.type).toBe("m.login.sso");
});

test("post login request", () => {
  const body: PostLoginBody = {
    type: "m.login.password",
    password: "some",
    identifier: {
      type: "m.id.user",
      user: "some",
    },
  };

  expect(postLogin({ body })).toEqual({
    method: "POST",
    path: "/_matrix/client/v3/login",
    rateLimited: true,
    body: JSON.stringify(body),
  });
});

test("application service login requires authentication", () => {
  const body: PostLoginBody = {
    type: "m.login.application_service",
    identifier: { type: "m.id.user", user: "_bridge_user" },
  };

  expect(postLogin({ body })).toEqual({
    method: "POST",
    path: "/_matrix/client/v3/login",
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body),
  });
});
