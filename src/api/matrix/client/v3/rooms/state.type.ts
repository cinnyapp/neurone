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
import { StateEvent } from "../../../../types";
import { PolicyServerPublicKeys } from "../../../../wellKnown/matrix";
import { ImageInfo } from "./send.type";

export type RoomPolicyContent = {
  public_keys: PolicyServerPublicKeys;
  via: string;
};

export type ImagePackImage = {
  body?: string;
  info?: ImageInfo;
  url: string;
};

export type ImagePackMeta = {
  attribution?: string;
  avatar_url?: string;
  display_name?: string;
  usage?: string[];
};

export type RoomImagePackContent = {
  images: Record<string, ImagePackImage>;
  pack?: ImagePackMeta;
};

/**
 * getState types
 */
export type GetStatePathParams = {
  roomId: string;
};

export type GetStateOK = StateEvent[];
export type GetStateEnpoint = MatrixEndpoint<{
  pathParams: GetStatePathParams;
}>;

/**
 * getStateEvent types
 */
export type GetStateEventPathParams = {
  roomId: string;
  eventType: string;
  stateKey: string;
};

export type GetStateEventSearchParams = {
  format?: "content" | "event";
};

export type GetStateEventOK<
  Content extends object,
  Format extends GetStateEventSearchParams["format"] = "content",
> = Format extends "event" ? StateEvent<Content> : Content;

export type GetStateEventEndpoint = MatrixEndpoint<{
  pathParams: GetStateEventPathParams;
  searchParams?: GetStateEventSearchParams;
}>;

/**
 * putStateEvent types
 */
export type PutStateEventPathParams = {
  roomId: string;
  eventType: string;
  stateKey: string;
};

export type PutStateEventBody = object;

export type PutStateEventOK = {
  event_id: string;
};

export type PutStateEventEndpoint = MatrixEndpoint<{
  pathParams: PutStateEventPathParams;
  body: PutStateEventBody;
}>;
