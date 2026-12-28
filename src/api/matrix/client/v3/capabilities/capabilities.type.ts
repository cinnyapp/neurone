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

/**
 * getCapabilities types
 */
export type AccountModerationCapability = {
  lock?: boolean;
  suspend?: boolean;
};

export type BooleanCapability = {
  enabled: boolean;
};

export type DelayedEventsCapability = {
  max_delay_ms: number;
  max_scheduled: number;
};

export type ProfileFieldsCapability = {
  enabled: boolean;
  allowed?: string[];
  disallowed?: string[];
};

export type GetCapabilitiesOK = {
  capabilities: Record<string, object> & {
    "m.account_moderation"?: AccountModerationCapability;
    "m.delayed_events"?: DelayedEventsCapability;
    "m.forget_forced_upon_leave"?: BooleanCapability;
    "m.preview_url"?: BooleanCapability;
    "m.profile_fields"?: ProfileFieldsCapability;
  };
};
export type GetCapabilitiesEndpoint = MatrixEndpoint<object>;
