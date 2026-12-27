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

import { PutDelayedEventEndpoint } from "./delayedEvent.type";

/**
 * https://spec.matrix.org/v1.20/client-server-api/#put_matrixclientv3roomsroomiddelayed_eventeventtypetxnid
 */
export const putDelayedEvent: PutDelayedEventEndpoint = ({
  pathParams,
  body,
}) => {
  if (!Number.isSafeInteger(body.delay_ms) || body.delay_ms <= 0) {
    throw new TypeError("Expected delay_ms to be a positive integer");
  }

  if (body.sticky_duration_ms !== undefined) {
    if (body.state_key !== undefined) {
      throw new TypeError("Cannot set both state_key and sticky_duration_ms");
    }
    if (
      !Number.isSafeInteger(body.sticky_duration_ms) ||
      body.sticky_duration_ms <= 0
    ) {
      throw new TypeError(
        "Expected sticky_duration_ms to be a positive integer",
      );
    }
  }

  const path = `/_matrix/client/v3/rooms/${encodeURIComponent(pathParams.roomId)}/delayed_event/${encodeURIComponent(pathParams.eventType)}/${encodeURIComponent(pathParams.txnId)}`;

  return {
    method: "PUT",
    path,
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body),
  };
};
