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

import { MatrixEndpoint } from "../../../../MatrixEndpoint";

export type ThumbnailInfo = {
  h?: number;
  mimetype?: string;
  size?: number;
  w?: number;
};

export type ImageInfo = ThumbnailInfo & {
  is_animated?: boolean;
  thumbnail_file?: object;
  thumbnail_info?: ThumbnailInfo;
  thumbnail_url?: string;
};

/**
 * putSend types
 */
export type PutSendPathParams = {
  roomId: string;
  eventType: string;
  txnId: string;
};
export type PutSendSearchParams = {
  sticky_duration_ms?: number;
};
export type PutSendBody = object;
export type PutSendOK = {
  event_id: string;
};
export type PutSendEndpoint = MatrixEndpoint<{
  pathParams: PutSendPathParams;
  searchParams?: PutSendSearchParams;
  body: PutSendBody;
}>;
