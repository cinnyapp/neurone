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

export type DelayedEventFinalisation = {
  finalised_ts: number;
} & (
  | { event_id: string; error?: never }
  | { event_id?: never; error?: { errcode: string; error?: string } }
);

export type GetDelayedEventPathParams = {
  delayId: string;
};
export type GetDelayedEventOK<Content extends object = object> = {
  content: Content;
  delay_id: string;
  delay_ms: number;
  delayed_since_ts: number;
  finalised?: DelayedEventFinalisation;
  room_id: string;
  state_key?: string;
  type: string;
};
export type GetDelayedEventEndpoint = MatrixEndpoint<{
  pathParams: GetDelayedEventPathParams;
}>;

export type PostDelayedEventCancelPathParams = GetDelayedEventPathParams;
export type PostDelayedEventCancelOK = Record<string, never>;
export type PostDelayedEventCancelEndpoint = MatrixEndpoint<{
  pathParams: PostDelayedEventCancelPathParams;
}>;

export type PostDelayedEventRestartPathParams = GetDelayedEventPathParams;
export type PostDelayedEventRestartOK = Record<string, never>;
export type PostDelayedEventRestartEndpoint = MatrixEndpoint<{
  pathParams: PostDelayedEventRestartPathParams;
}>;

export type PostDelayedEventSendPathParams = GetDelayedEventPathParams;
export type PostDelayedEventSendOK = Record<string, never>;
export type PostDelayedEventSendEndpoint = MatrixEndpoint<{
  pathParams: PostDelayedEventSendPathParams;
}>;
