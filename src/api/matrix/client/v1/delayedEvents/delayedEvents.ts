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
  GetDelayedEventEndpoint,
  GetDelayedEventPathParams,
  PostDelayedEventCancelEndpoint,
  PostDelayedEventRestartEndpoint,
  PostDelayedEventSendEndpoint,
} from "./delayedEvents.type";

const delayedEventPath = ({ delayId }: GetDelayedEventPathParams) =>
  `/_matrix/client/v1/delayed_events/${encodeURIComponent(delayId)}`;

/**
 * https://spec.matrix.org/v1.20/client-server-api/#get_matrixclientv1delayed_eventsdelayid
 */
export const getDelayedEvent: GetDelayedEventEndpoint = ({ pathParams }) => {
  return {
    method: "GET",
    path: delayedEventPath(pathParams),
    rateLimited: true,
    requireAuthentication: true,
  };
};

/**
 * https://spec.matrix.org/v1.20/client-server-api/#post_matrixclientv1delayed_eventsdelayidcancel
 */
export const postDelayedEventCancel: PostDelayedEventCancelEndpoint = ({
  pathParams,
}) => {
  return {
    method: "POST",
    path: `${delayedEventPath(pathParams)}/cancel`,
    rateLimited: true,
    requireAuthentication: true,
  };
};

/**
 * https://spec.matrix.org/v1.20/client-server-api/#post_matrixclientv1delayed_eventsdelayidrestart
 */
export const postDelayedEventRestart: PostDelayedEventRestartEndpoint = ({
  pathParams,
}) => {
  return {
    method: "POST",
    path: `${delayedEventPath(pathParams)}/restart`,
    rateLimited: true,
    requireAuthentication: true,
  };
};

/**
 * https://spec.matrix.org/v1.20/client-server-api/#post_matrixclientv1delayed_eventsdelayidsend
 */
export const postDelayedEventSend: PostDelayedEventSendEndpoint = ({
  pathParams,
}) => {
  return {
    method: "POST",
    path: `${delayedEventPath(pathParams)}/send`,
    rateLimited: true,
    requireAuthentication: true,
  };
};
