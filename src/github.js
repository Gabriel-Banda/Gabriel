// ==========================================================================
// github.js — live data straight from the GitHub REST API for Gabriel-Banda
// No API key needed (public, unauthenticated, rate-limited to 60 req/hr/IP).
// Results are cached in sessionStorage for a few minutes so navigating
// between pages doesn't burn through the rate limit.
// ==========================================================================

const GH_USER = 'Gabriel-Banda';
const GH_API = 'https://api.github.com';
const CACHE_TTL = 5 * 60 * 1000; // 5 min

async function ghFetch(path) {
  const cacheKey = 'gh_cache_' + path;
  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
    if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.data;
  } catch (_) {}

  const res = await fetch(GH_API + path, {
    headers: { Accept: 'application/vnd.github+json' }
  });
  if (!res.ok) {
    const err = new Error('GitHub API ' + res.status);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  try { sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data })); } catch (_) {}
  return data;
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return mins + 'm ago';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + 'h ago';
  const days = Math.floor(hrs / 24);
  if (days < 30) return days + 'd ago';
  const months = Math.floor(days / 30);
  if (months < 12) return months + 'mo ago';
  return Math.floor(months / 12) + 'y ago';
}

function repoCardHTML(repo) {
  const desc = repo.description ? repo.description : 'No description yet.';
  const lang = repo.language || '—';
  return `
    <article class="panel repo-card reveal">
      <div class="repo-head">
        <h4>${repo.name}</h4>
        ${repo.fork ? '<span class="tech-row"><span>fork</span></span>' : ''}
      </div>
      <p>${desc}</p>
      <div class="repo-meta">
        <span><span class="dot"></span>${lang}</span>
        <span>★ ${repo.stargazers_count}</span>
        <span>⑂ ${repo.forks_count}</span>
        <span>updated ${timeAgo(repo.pushed_at)}</span>
      </div>
      <div class="card-links">
        <a href="${repo.html_url}" target="_blank" rel="noopener">Source →</a>
        ${repo.homepage ? `<a href="${repo.homepage}" target="_blank" rel="noopener">Live site →</a>` : ''}
      </div>
    </article>`;
}

function skeletons(n) {
  return Array.from({ length: n }).map(() => '<div class="skeleton"></div>').join('');
}

/* ---------- hero mini stats (index.html) ---------- */
async function renderHeroStats() {
  const el = document.getElementById('heroStats');
  if (!el) return;
  try {
    const [profile, repos] = await Promise.all([
      ghFetch(`/users/${GH_USER}`),
      ghFetch(`/users/${GH_USER}/repos?per_page=100`)
    ]);
    const stars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);
    el.innerHTML = `
      <div><b>${profile.public_repos}</b>public repos</div>
      <div><b>${stars}</b>stars earned</div>
      <div><b>${profile.followers}</b>followers</div>
      <div><span class="badge-live"><span class="rec-dot green"></span>live from github.com/${GH_USER}</span></div>`;
  } catch (e) {
    el.innerHTML = `<span class="error-note">GitHub API unavailable right now — <a href="https://github.com/${GH_USER}" target="_blank" style="color:var(--amber);text-decoration:underline;">view profile directly ↗</a></span>`;
  }
}

/* ---------- repo grid (projects.html + github.html) ---------- */
async function renderRepoGrid() {
  const el = document.getElementById('repoGrid');
  if (!el) return;
  el.innerHTML = skeletons(6);
  try {
    let repos = await ghFetch(`/users/${GH_USER}/repos?sort=pushed&per_page=100`);
    repos = repos.filter(r => !r.fork).sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    if (!repos.length) {
      el.innerHTML = '<p class="error-note">No public repositories found.</p>';
      return;
    }
    el.innerHTML = repos.map(repoCardHTML).join('');
  } catch (e) {
    el.innerHTML = `<p class="error-note">Couldn\u2019t load live repos (GitHub API rate limit or network issue). <a href="https://github.com/${GH_USER}?tab=repositories" target="_blank" style="color:var(--amber);text-decoration:underline;">Browse repositories on GitHub ↗</a></p>`;
  }
}

/* ---------- full profile header (github.html) ---------- */
async function renderProfileHead() {
  const el = document.getElementById('profileHead');
  if (!el) return;
  try {
    const profile = await ghFetch(`/users/${GH_USER}`);
    el.innerHTML = `
      <div class="avatar-wrap"><img src="${profile.avatar_url}" alt="${profile.name || profile.login}'s avatar"></div>
      <div>
        <div class="badge-live" style="margin-bottom:.8rem;"><span class="rec-dot green"></span>live profile data</div>
        <h2 class="section-title" style="margin-bottom:.4rem;">${profile.name || profile.login}</h2>
        <p style="color:var(--text-dim); max-width:52ch;">${profile.bio || ''}</p>
        <div class="profile-stats">
          <div><b>${profile.public_repos}</b><span>repositories</span></div>
          <div><b>${profile.followers}</b><span>followers</span></div>
          <div><b>${profile.following}</b><span>following</span></div>
          ${profile.location ? `<div><b style="font-size:1rem;">📍</b><span>${profile.location}</span></div>` : ''}
        </div>
      </div>`;
  } catch (e) {
    el.innerHTML = `<p class="error-note">GitHub profile temporarily unavailable — <a href="https://github.com/${GH_USER}" target="_blank" style="color:var(--amber);text-decoration:underline;">view on github.com ↗</a></p>`;
  }
}

/* ---------- recent public activity (github.html) ---------- */
const EVENT_LABELS = {
  PushEvent: e => `pushed ${e.payload.commits ? e.payload.commits.length : ''} commit(s) to <strong>${e.repo.name.split('/')[1]}</strong>`,
  CreateEvent: e => `created ${e.payload.ref_type} <strong>${e.payload.ref || e.repo.name.split('/')[1]}</strong>`,
  WatchEvent: e => `starred <strong>${e.repo.name}</strong>`,
  ForkEvent: e => `forked <strong>${e.repo.name}</strong>`,
  IssuesEvent: e => `${e.payload.action} an issue on <strong>${e.repo.name.split('/')[1]}</strong>`,
  PullRequestEvent: e => `${e.payload.action} a pull request on <strong>${e.repo.name.split('/')[1]}</strong>`,
  PublicEvent: e => `made <strong>${e.repo.name.split('/')[1]}</strong> public`,
  ReleaseEvent: e => `published a release on <strong>${e.repo.name.split('/')[1]}</strong>`,
  DeleteEvent: e => `deleted ${e.payload.ref_type} on <strong>${e.repo.name.split('/')[1]}</strong>`
};

async function renderActivity() {
  const el = document.getElementById('activityList');
  if (!el) return;
  try {
    const events = await ghFetch(`/users/${GH_USER}/events/public?per_page=15`);
    const usable = events.filter(e => EVENT_LABELS[e.type]).slice(0, 8);
    if (!usable.length) {
      el.innerHTML = '<li>No recent public activity to show right now.</li>';
      return;
    }
    el.innerHTML = usable.map(e => `
      <li><time>${timeAgo(e.created_at)}</time><span>${EVENT_LABELS[e.type](e)}</span></li>
    `).join('');
  } catch (e) {
    el.innerHTML = `<li class="error-note">Activity feed unavailable — <a href="https://github.com/${GH_USER}" target="_blank" style="color:var(--amber);text-decoration:underline;">check GitHub directly ↗</a></li>`;
  }
}

renderHeroStats();
renderRepoGrid();
renderProfileHead();
renderActivity();
