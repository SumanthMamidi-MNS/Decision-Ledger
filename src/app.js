// Wires the service to real Jira and KVS. Only imported inside Forge.

import { createService } from './service.js';
import { loadIssueWithSources, recentIssueKeys, getBaseUrl, addComment } from './jira.js';
import { buildWarningAdf } from './core/adf.js';
import * as store from './store.js';

export const service = createService({
  loadIssueWithSources,
  recentIssueKeys,
  getBaseUrl,
  addComment,
  buildWarning: buildWarningAdf,
  store,
});
