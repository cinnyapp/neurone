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

import { withSearchParams } from "../../../../utils";
import { PostRegisterEndpoint } from "./register.type";

/**
 * https://spec.matrix.org/v1.17/client-server-api/#post_matrixclientv3register
 */
export const postRegister: PostRegisterEndpoint = ({ searchParams, body }) => {
  const path = withSearchParams("/_matrix/client/v3/register", searchParams);

  return {
    method: "POST",
    path,
    rateLimited: true,
    ...(body?.type === "m.login.application_service" && {
      requireAuthentication: true,
    }),
    body: JSON.stringify(body ?? {}),
  };
};
