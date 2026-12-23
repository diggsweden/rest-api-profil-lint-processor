// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import client from '@prometheus-io/client';

export const register = new client.Registry();

client.collectDefaultMetrics({
  register,
});
