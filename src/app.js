// Wires the service to real Jira and KVS. Only imported inside Forge.

import { createService } from './service.js';
import { loadIssueWithSources, recentIssueKeys, getBaseUrl } from './jira.js';
import * as store from './store.js';

export const service = createService({ loadIssueWithSources, recentIssueKeys, getBaseUrl, store });
