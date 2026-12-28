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

import { PostReportEndpoint, PostReportEventIdEndpoint } from "./report.type";

/**
 * https://spec.matrix.org/v1.18/client-server-api/#post_matrixclientv3roomsroomidreport
 */
export const postReport: PostReportEndpoint = ({ pathParams, body }) => {
  const path = `/_matrix/client/v3/rooms/${encodeURIComponent(pathParams.roomId)}/report`;

  return {
    method: "POST",
    path,
    rateLimited: true,
    requireAuthentication: true,
    body: JSON.stringify(body ?? { reason: "" }),
  };
};

/**
 * https://spec.matrix.org/v1.18/client-server-api/#post_matrixclientv3roomsroomidreporteventid
 */
export const postReportEventId: PostReportEventIdEndpoint = ({
  pathParams,
  body,
}) => {
  const path = `/_matrix/client/v3/rooms/${encodeURIComponent(pathParams.roomId)}/report/${encodeURIComponent(pathParams.eventId)}`;
  const report = { ...body };
  if ("score" in report) delete report.score;

  return {
    method: "POST",
    path,
    requireAuthentication: true,
    body: JSON.stringify(report),
  };
};
