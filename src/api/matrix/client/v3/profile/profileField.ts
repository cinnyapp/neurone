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

import {
  DeleteProfileFieldEndpoint,
  GetProfileFieldEndpoint,
  GetProfileFieldPathParams,
  PutProfileFieldEndpoint,
} from "./profileField.type";

const profileFieldPath = ({ userId, keyName }: GetProfileFieldPathParams) =>
  `/_matrix/client/v3/profile/${encodeURIComponent(userId)}/${encodeURIComponent(keyName)}`;

/**
 * https://spec.matrix.org/v1.16/client-server-api/#get_matrixclientv3profileuseridkeyname
 */
export const getProfileField: GetProfileFieldEndpoint = ({ pathParams }) => {
  return {
    method: "GET",
    path: profileFieldPath(pathParams),
  };
};

/**
 * https://spec.matrix.org/v1.16/client-server-api/#put_matrixclientv3profileuseridkeyname
 */
export const putProfileField: PutProfileFieldEndpoint = ({
  pathParams,
  body,
}) => {
  const keys = Object.keys(body);
  if (
    keys.length !== 1 ||
    keys[0] !== pathParams.keyName ||
    body[pathParams.keyName] === undefined
  ) {
    throw new TypeError("Expected a single profile field matching keyName");
  }

  return {
    method: "PUT",
    path: profileFieldPath(pathParams),
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body),
  };
};

/**
 * https://spec.matrix.org/v1.16/client-server-api/#delete_matrixclientv3profileuseridkeyname
 */
export const deleteProfileField: DeleteProfileFieldEndpoint = ({
  pathParams,
}) => {
  return {
    method: "DELETE",
    path: profileFieldPath(pathParams),
    rateLimited: true,
    requireAuthentication: true,
  };
};
