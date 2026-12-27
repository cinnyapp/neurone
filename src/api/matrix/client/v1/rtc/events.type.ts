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

import { RtcTransport } from "./transports.type";

export type RtcApplication = {
  type: string;
  [key: string]: unknown;
};

export type RtcSlotContent = {
  encryption?: {
    type: string;
    [key: string]: unknown;
  };
} & (
  | { status: "open"; application: RtcApplication }
  | { status: "closed"; application?: RtcApplication }
);

export type RtcMemberContent = {
  slot_id: string;
  sticky_key: string;
  transports?: {
    can_subscribe?: string[];
    published?: RtcTransport[];
  };
} & (
  | {
      member: { id: string; membership: "join" };
      application: RtcApplication;
      leave_reason?: never;
    }
  | {
      member: { id: string; membership: "leave" };
      application?: RtcApplication;
      leave_reason?: { code: string; reason?: string };
    }
);

export type RtcEncryptionKeyContent = {
  media_key: { index: number; key: string };
  member_id: string;
  room_id: string;
};
