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

import { StrippedStateEvent } from "./StrippedStateEvent";

export type StickyData = {
  duration_ms?: number;
};

export type UnsignedData<
  PrevContent extends object = object,
  RedirectedBecause extends MessageEvent = MessageEvent,
> = {
  age?: number;
  delay_id?: string;
  invite_room_state?: StrippedStateEvent[];
  knock_room_state?: StrippedStateEvent[];
  membership?: string;
  prev_content?: PrevContent;
  prev_sender?: string;
  redacted_because?: RedirectedBecause;
  replaces_state?: string;
  sticky_duration_remaining_ms?: number;
  transaction_id?: string;
  [key: string]: unknown;
};

export type MessageEvent<
  EventContent extends object = object,
  UnsignedData extends object = object,
> = {
  event_id: string;
  room_id: string;
  sender: string;
  type: string;
  content: EventContent;
  origin_server_ts: number;
  sticky?: StickyData;
  unsigned?: UnsignedData;
};

export type StateEvent<
  EventContent extends object = object,
  Unsigned extends object = UnsignedData,
> = { state_key: string } & MessageEvent<EventContent, Unsigned>;

export type ClientEvent<
  EventContent extends object = object,
  Unsigned extends object = UnsignedData,
> = StateEvent<EventContent, Unsigned> | MessageEvent<EventContent, Unsigned>;

export type ClientEventWithoutRoomId<
  EventContent extends object = object,
  Unsigned extends object = UnsignedData,
> =
  | Omit<StateEvent<EventContent, Unsigned>, "room_id">
  | Omit<MessageEvent<EventContent, Unsigned>, "room_id">;

export type StateEventWithoutRoomId<
  EventContent extends object = object,
  Unsigned extends object = UnsignedData,
> = Omit<StateEvent<EventContent, Unsigned>, "room_id">;

export type MessageEventWithoutRoomId<
  EventContent extends object = object,
  Unsigned extends object = UnsignedData,
> = Omit<MessageEvent<EventContent, Unsigned>, "room_id">;
