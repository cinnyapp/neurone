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

export type InvitePermissionConfigContent = {
  default_action?: "block";
};

export type RecentEmojiContent = {
  recent_emoji: {
    emoji: string;
    total: number;
  }[];
};

export type ImagePackRoomsContent = {
  rooms: Record<string, Record<string, Record<string, never>>>;
};

export type KeyBackupContent = {
  enabled: boolean;
};

export type MediaPreviewConfigContent = {
  invite_avatars?: "off" | "on";
  media_previews?: "off" | "private" | "on";
};

/**
 * getAccountData types
 */
export type GetAccountDataPathParams = {
  userId: string;
  type: string;
};

export type GetAccountDataOK<Content extends object> = Content;
export type GetAccountDataEndpoint = MatrixEndpoint<{
  pathParams: GetAccountDataPathParams;
}>;

/**
 * putAccountData types
 */
export type PutAccountDataPathParams = {
  userId: string;
  type: string;
};

export type PutAccountDataBody = object;

export type PutAccountDataOK = Record<string, never>;
export type PutAccountDataEndpoint = MatrixEndpoint<{
  pathParams: PutAccountDataPathParams;
  body: PutAccountDataBody;
}>;
