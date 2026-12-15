import { execFileSync } from "node:child_process";
import { readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(await readFile(resolve(root, "profile/config.json"), "utf8"));
const endpoint = "https://api.github.com/graphql";
const query = `
  query ProfileData($login: String!, $from: DateTime!, $to: DateTime!, $after: String) {
    user(login: $login) {
      login
      followers { totalCount }
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays { date contributionCount }
          }
        }
      }
      repositories(
        first: 25
        after: $after
        privacy: PUBLIC
        ownerAffiliations: OWNER
        orderBy: { field: UPDATED_AT, direction: DESC }
      ) {
        totalCount
        pageInfo { hasNextPage endCursor }
        nodes {
          name
          url
          stargazerCount
          languages(first: 100, orderBy: { field: SIZE, direction: DESC }) {
            edges { size node { name } }
          }
        }
      }
    }
    rateLimit { remaining resetAt }
  }
`;

function getToken() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) return token;
  try {
    return execFileSync("gh", ["auth", "token"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    }).trim();
  } catch {
    throw new Error("Set GITHUB_TOKEN or GH_TOKEN, or authenticate with `gh auth login`.");
  }
}

const token = getToken();

function wait(ms) {
  return new Promise((resolveWait) => setTimeout(resolveWait, ms));
}

async function graphQL(variables) {
  let lastError;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          authorization: `bearer ${token}`,
          "content-type": "application/json",
          "user-agent": "madx-animated-profile"
        },
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({ query, variables })
      });
      const body = await response.json();
      const errorText = body.errors?.map((error) => error.message).join("; ") ?? "";
      const rateLimited = response.status === 403
        || response.status === 429
        || /rate limit|secondary rate|abuse detection/i.test(errorText)
        || body.data?.rateLimit?.remaining === 0;
      const transient = response.status >= 500;
      if (!response.ok || body.errors?.length) {
        const message = errorText
          || `GitHub GraphQL returned HTTP ${response.status}`;
        if (rateLimited || transient) {
          const retryAfter = Number(response.headers.get("retry-after"));
          const resetAt = body.data?.rateLimit?.resetAt
            ? Date.parse(body.data.rateLimit.resetAt) - Date.now() + 1000
            : Number(response.headers.get("x-ratelimit-reset")) * 1000 - Date.now() + 1000;
          const delay = Math.min(3_600_000, Math.max(retryAfter * 1000, resetAt, 1000 * (2 ** attempt)));
          await wait(delay);
          lastError = new Error(message);
          continue;
        }
        const error = new Error(message);
        error.name = "GraphQLError";
        throw error;
      }
      return body.data;
    } catch (error) {
      if (attempt === 4 || error.name === "GraphQLError" || error.message.includes("GraphQL returned")) throw error;
      lastError = error;
      await wait(Math.min(30_000, 1000 * (2 ** attempt)));
    }
  }
  throw lastError ?? new Error("GitHub GraphQL request failed after retries.");
}

const today = new Date().toISOString().slice(0, 10);
const year = Number(today.slice(0, 4));
const variables = {
  login: config.person.username,
  from: `${year}-01-01T00:00:00Z`,
  to: `${today}T23:59:59Z`,
  after: null
};

const repositories = [];
let profile;
let totalPublicRepositories = 0;
let hasNextPage = true;

while (hasNextPage) {
  const result = await graphQL(variables);
  profile = result.user;
  if (!profile) throw new Error(`GitHub user "${config.person.username}" was not found.`);
  totalPublicRepositories = profile.repositories.totalCount;
  repositories.push(...profile.repositories.nodes.map((repository) => ({
    name: repository.name,
    url: repository.url,
    stars: repository.stargazerCount,
    languages: repository.languages.edges.map((edge) => ({
      name: edge.node.name,
      bytes: edge.size
    }))
  })));
  hasNextPage = profile.repositories.pageInfo.hasNextPage;
  variables.after = profile.repositories.pageInfo.endCursor;
}

const languageBytes = new Map();
for (const repository of repositories) {
  for (const language of repository.languages) {
    languageBytes.set(language.name, (languageBytes.get(language.name) ?? 0) + language.bytes);
  }
}

const collection = profile.contributionsCollection;
const contributionDays = collection.contributionCalendar.weeks
  .flatMap((week) => week.contributionDays)
  .filter(({ date }) => date >= `${year}-01-01` && date <= today)
  .sort((a, b) => a.date.localeCompare(b.date))
  .map(({ date, contributionCount }) => ({ date, count: contributionCount }));

const reposByName = new Map(repositories.map((repository) => [repository.name.toLowerCase(), repository]));
const projectRepositories = {};
for (const project of config.projects) {
  const canonicalName = project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const candidates = [...new Set([...project.repositoryCandidates, canonicalName])];
  const match = candidates
    .map((candidate) => reposByName.get(candidate.toLowerCase()))
    .find(Boolean);
  if (match) projectRepositories[project.name] = match.url;
}

const data = {
  schemaVersion: 1,
  fetchedAt: new Date().toISOString(),
  username: profile.login,
  period: {
    year,
    from: `${year}-01-01`,
    to: today
  },
  statistics: {
    commits: collection.totalCommitContributions,
    pullRequests: collection.totalPullRequestContributions,
    issues: collection.totalIssueContributions,
    stars: repositories.reduce((sum, repository) => sum + repository.stars, 0),
    publicRepositories: totalPublicRepositories,
    followers: profile.followers.totalCount
  },
  contributions: {
    total: collection.contributionCalendar.totalContributions,
    days: contributionDays
  },
  languages: [...languageBytes].map(([name, bytes]) => ({ name, bytes }))
    .sort((a, b) => b.bytes - a.bytes),
  repositories: repositories.map(({ name, url, stars }) => ({ name, url, stars })),
  projectRepositories
};

const output = resolve(root, "profile/data.json");
const temporary = `${output}.tmp`;
await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, { flag: "w" });
await rename(temporary, output);
console.log(`Fetched public GitHub data for ${profile.login} (${repositories.length}/${totalPublicRepositories} repositories, ${data.contributions.total} contributions in ${year} YTD).`);
