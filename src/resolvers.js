// Backend functions called by the issue panel via invoke().

import ResolverModule from '@forge/resolver';

import { service } from './app.js';

// @forge/resolver is CommonJS (exports.default); depending on bundler interop the default
// import may be the whole exports object, so unwrap it.
const Resolver = ResolverModule.default ?? ResolverModule;

const resolver = new Resolver();

const issueKeyOf = (req) => req.context?.extension?.issue?.key;
const projectKeyOf = (req) => req.context?.extension?.project?.key;

resolver.define('getPanelData', async (req) => {
  const issueKey = issueKeyOf(req);
  if (!issueKey) return { error: 'No issue in context.' };
  const data = await service.relatedToIssue(issueKey);
  return data ?? { error: `Issue ${issueKey} not found.` };
});

resolver.define('scanProject', async (req) => {
  const projectKey = projectKeyOf(req);
  if (!projectKey) return { error: 'No project in context.' };
  return service.scanProject(projectKey, { recordedBy: req.context?.accountId });
});

resolver.define('recordDecision', async (req) => {
  const issueKey = issueKeyOf(req);
  const quote = String(req.payload?.quote ?? '');
  if (!issueKey) return { ok: false, reason: 'No issue in context.' };
  return service.recordDecision(issueKey, quote, { recordedBy: req.context?.accountId });
});

resolver.define('getProjectDecisions', async (req) => {
  const projectKey = projectKeyOf(req);
  if (!projectKey) return { error: 'No project in context.' };
  return { projectKey, decisions: await service.listProject(projectKey) };
});

export const resolverHandler = resolver.getDefinitions();
