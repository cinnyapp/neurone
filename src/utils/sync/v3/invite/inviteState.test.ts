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

import { InviteRoom } from "../../../../api/matrix/client/v3/sync";
import { StrippedStateEvent } from "../../../../api/types";
import { roomInviteState } from "./inviteState";

test("get room invite state events from sync response", () => {
  const events: StrippedStateEvent[] = [
    {
      content: {
        room_version: "12",
        additional_creators: ["@creator:server.name"],
      },
      sender: "@sender:server.name",
      state_key: "",
      type: "m.room.create",
    },
    {
      content: {
        name: "some",
      },
      sender: "@sender:server.name",
      state_key: "",
      type: "m.room.name",
    },
  ];

  const inviteRoom: InviteRoom = {
    invite_state: {
      events,
    },
  };

  expect(roomInviteState(inviteRoom)).toEqual(events);
  expect(roomInviteState({})).toEqual([]);
});
