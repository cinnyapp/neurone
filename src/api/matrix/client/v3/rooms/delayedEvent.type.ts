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
import { PutSendPathParams } from "./send.type";

export type PutDelayedEventPathParams = PutSendPathParams;
export type PutDelayedEventBody = {
  content: object;
  delay_ms: number;
} & (
  | { state_key?: string; sticky_duration_ms?: never }
  | { state_key?: never; sticky_duration_ms: number }
);
export type PutDelayedEventOK = {
  delay_id: string;
};
export type PutDelayedEventEndpoint = MatrixEndpoint<{
  pathParams: PutDelayedEventPathParams;
  body: PutDelayedEventBody;
}>;
