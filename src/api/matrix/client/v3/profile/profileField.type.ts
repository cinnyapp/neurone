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
import { UserProfile } from "../../../../types";

export type GetProfileFieldPathParams = {
  userId: string;
  keyName: string;
};
export type GetProfileFieldOK<KeyName extends string = string> = Required<
  Pick<UserProfile, KeyName>
>;
export type GetProfileFieldEndpoint = MatrixEndpoint<{
  pathParams: GetProfileFieldPathParams;
}>;

export type PutProfileFieldPathParams = GetProfileFieldPathParams;
export type PutProfileFieldBody = UserProfile;
export type PutProfileFieldOK = Record<string, never>;
export type PutProfileFieldEndpoint = MatrixEndpoint<{
  pathParams: PutProfileFieldPathParams;
  body: PutProfileFieldBody;
}>;

export type DeleteProfileFieldPathParams = GetProfileFieldPathParams;
export type DeleteProfileFieldOK = Record<string, never>;
export type DeleteProfileFieldEndpoint = MatrixEndpoint<{
  pathParams: DeleteProfileFieldPathParams;
}>;
