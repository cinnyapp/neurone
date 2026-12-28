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

import { withSearchParams } from "../../../../utils";
import {
  GetSSORedirectEndpoint,
  GetSSORedirectIdpIdEndpoint,
} from "./sso.type";

/**
 * https://spec.matrix.org/v1.18/client-server-api/#get_matrixclientv3loginssoredirect
 */
export const getSSORedirect: GetSSORedirectEndpoint = ({ searchParams }) => {
  const path = withSearchParams(
    "/_matrix/client/v3/login/sso/redirect",
    searchParams,
  );

  return {
    method: "GET",
    path,
  };
};
/**
 * https://spec.matrix.org/v1.18/client-server-api/#get_matrixclientv3loginssoredirectidpid
 */
export const getSSORedirectIdpId: GetSSORedirectIdpIdEndpoint = ({
  pathParams,
  searchParams,
}) => {
  const path = withSearchParams(
    `/_matrix/client/v3/login/sso/redirect/${encodeURIComponent(pathParams.idpId)}`,
    searchParams,
  );

  return {
    method: "GET",
    path,
  };
};
