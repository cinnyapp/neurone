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
import {
  GetPublicRoomsEndpoint,
  PostPublicRoomsEndpoint,
} from "./publicRooms.type";

/**
 * https://spec.matrix.org/v1.19/client-server-api/#get_matrixclientv3publicrooms
 */
export const getPublicRooms: GetPublicRoomsEndpoint = ({ searchParams }) => {
  const path = withSearchParams(`/_matrix/client/v3/publicRooms`, searchParams);

  return {
    method: "GET",
    path,
  };
};

/**
 * https://spec.matrix.org/v1.19/client-server-api/#post_matrixclientv3publicrooms
 */
export const postPublicRooms: PostPublicRoomsEndpoint = ({
  searchParams,
  body,
}) => {
  const path = withSearchParams(`/_matrix/client/v3/publicRooms`, searchParams);

  return {
    method: "POST",
    path,
    requireAuthentication: true,
    body: JSON.stringify(body ?? {}),
  };
};
