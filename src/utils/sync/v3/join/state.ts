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

import { JoinRoom } from "../../../../api/matrix/client/v3/sync/sync.type";
import { StateEventWithoutRoomId } from "../../../../api/types";

export const roomState = (joinRoom: JoinRoom): StateEventWithoutRoomId[] => {
  if (joinRoom.state_after) {
    return joinRoom.state_after.events ?? [];
  }

  const stateEvents = joinRoom.state?.events;
  const timelineEvents = joinRoom.timeline?.events;
  const collection: StateEventWithoutRoomId[] = [];

  stateEvents?.forEach((event) => collection.push(event));

  timelineEvents?.forEach((timelineEventWithoutRoomId) => {
    if ("state_key" in timelineEventWithoutRoomId) {
      collection.push(timelineEventWithoutRoomId);
    }
  });

  return collection;
};
