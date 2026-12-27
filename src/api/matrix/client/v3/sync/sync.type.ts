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
import {
  AccountDataEvent,
  ClientEventWithoutRoomId,
  DeviceLists,
  EphemeralEvent,
  Presence,
  PresenceEvent,
  RoomSummary,
  StateEventWithoutRoomId,
  StrippedStateEvent,
  ToDeviceEvent,
  UnreadNotificationCounts,
} from "../../../../types";

export type Timeline = {
  events: ClientEventWithoutRoomId[];
  limited?: boolean;
  prev_batch?: string;
};

export type RoomState = {
  events?: StateEventWithoutRoomId[];
};

export type InviteRoom = {
  invite_state?: {
    events?: StrippedStateEvent[];
  };
};

export type JoinRoom = {
  account_data?: {
    events?: AccountDataEvent[];
  };
  ephemeral?: {
    events?: EphemeralEvent[];
  };
  state?: RoomState;
  state_after?: RoomState;
  sticky?: {
    events?: ClientEventWithoutRoomId[];
  };
  summary?: RoomSummary;
  timeline?: Timeline;
  unread_notifications?: UnreadNotificationCounts;
  unread_thread_notifications?: Record<string, UnreadNotificationCounts>;
};

export type KnockRoom = {
  knock_state?: {
    events?: StrippedStateEvent[];
  };
};

export type LeaveRoom = {
  account_data?: {
    events?: AccountDataEvent[];
  };
  state?: RoomState;
  state_after?: RoomState;
  timeline?: Timeline;
};

/**
 * getSync types
 */
export type GetSyncSearchParams = {
  filter?: string;
  full_state?: boolean;
  set_presence?: Presence;
  since?: string;
  timeout?: number;
  use_state_after?: boolean;
};

export type GetSyncOK = {
  account_data?: {
    events?: AccountDataEvent[];
  };
  device_lists?: DeviceLists;
  device_one_time_keys_count?: Record<string, number>;
  device_unused_fallback_key_types?: string[];
  next_batch: string;
  presence?: {
    events?: PresenceEvent[];
  };
  rooms?: {
    invite?: Record<string, InviteRoom>;
    join?: Record<string, JoinRoom>;
    knock?: Record<string, KnockRoom>;
    leave?: Record<string, LeaveRoom>;
  };
  to_device?: {
    events?: ToDeviceEvent[];
  };
};

export type GetSyncEndpoint = MatrixEndpoint<{
  searchParams?: GetSyncSearchParams;
}>;
