// Background service worker for LeetCode Tracker
// Listens for messages from content script and manages storage

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "PROBLEM_SOLVED") {
    handleProblemSolved(message.data)
      .then(() => sendResponse({ success: true }))
      .catch((e) => sendResponse({ error: e.message }));
    return true; // async — keep channel open
  } else if (message.type === "GET_SUBMISSIONS") {
    getSubmissions().then(sendResponse);
    return true; // async
  } else if (message.type === "GET_USER") {
    getUser().then(sendResponse);
    return true;
  } else if (message.type === "SET_USER") {
    setUser(message.data).then(sendResponse);
    return true;
  } else if (message.type === "CLEAR_USER") {
    clearUser().then(sendResponse);
    return true;
  } else if (message.type === "FETCH_SUBMISSIONS") {
    fetchLeetCodeSubmissions(message.username)
      .then(sendResponse)
      .catch((e) => sendResponse({ error: e.message }));
    return true;
  }
});

// Look up title and difficulty; falls back to the slug if LeetCode is unreachable
async function fetchProblemDetails(slug) {
  try {
    const response = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query question($titleSlug: String!) {
          question(titleSlug: $titleSlug) { title difficulty }
        }`,
        variables: { titleSlug: slug },
      }),
    });
    const question = (await response.json())?.data?.question;
    if (question) return question;
  } catch {
    // saving the solve matters more than its details
  }
  return { title: slug.replaceAll("-", " "), difficulty: null };
}

async function handleProblemSolved(data) {
  const { title, difficulty } = await fetchProblemDetails(data.slug);
  const result = await chrome.storage.local.get("submissions");
  const submissions = result.submissions || {};

  // Use local date for "today"
  const today = getLocalDateString();

  if (!submissions[today]) {
    submissions[today] = [];
  }

  // Avoid duplicates by slug
  const alreadyExists = submissions[today].some((s) => s.slug === data.slug);
  if (!alreadyExists) {
    submissions[today].push({
      slug: data.slug,
      title,
      difficulty,
      timestamp: Date.now(),
      url: `https://leetcode.com/problems/${data.slug}/`,
      submissionUrl: data.submissionId
        ? `https://leetcode.com/submissions/detail/${data.submissionId}/`
        : null,
      language: data.language || null,
    });

    await chrome.storage.local.set({ submissions });
    console.log("[LeetCode Tracker] Saved submission:", title, "for", today);
  }
}

async function getSubmissions() {
  const result = await chrome.storage.local.get("submissions");
  return result.submissions || {};
}

async function getUser() {
  const result = await chrome.storage.local.get("user");
  return result.user || null;
}

async function setUser(user) {
  await chrome.storage.local.set({ user });
  return { success: true };
}

async function clearUser() {
  // Keep submissions, only clear user session
  await chrome.storage.local.remove("user");
  return { success: true };
}

function getLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Fetch recent accepted submissions from LeetCode GraphQL API
async function fetchLeetCodeSubmissions(username) {
  const query = `
    query recentAcSubmissions($username: String!, $limit: Int!) {
      recentAcSubmissionList(username: $username, limit: $limit) {
        id
        title
        titleSlug
        timestamp
        lang
        url
      }
    }
  `;

  const response = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: "https://leetcode.com",
    },
    body: JSON.stringify({
      query,
      variables: { username, limit: 50 },
    }),
  });

  if (!response.ok) {
    throw new Error(`LeetCode API error: ${response.status}`);
  }

  const json = await response.json();
  const submissions = json?.data?.recentAcSubmissionList || [];

  // Also get problem difficulties
  const result = await chrome.storage.local.get("submissions");
  const storedSubmissions = result.submissions || {};

  // Group by local date
  for (const sub of submissions) {
    const date = new Date(parseInt(sub.timestamp) * 1000);
    const dateStr = formatDate(date);

    if (!storedSubmissions[dateStr]) {
      storedSubmissions[dateStr] = [];
    }

    const alreadyExists = storedSubmissions[dateStr].some(
      (s) => s.slug === sub.titleSlug,
    );
    if (!alreadyExists) {
      storedSubmissions[dateStr].push({
        slug: sub.titleSlug,
        title: sub.title,
        difficulty: null, // not returned by this endpoint
        timestamp: parseInt(sub.timestamp) * 1000,
        url: `https://leetcode.com/problems/${sub.titleSlug}/`,
        submissionUrl: `https://leetcode.com/submissions/detail/${sub.id}/`,
        language: sub.lang,
      });
    }
  }

  await chrome.storage.local.set({ submissions: storedSubmissions });
  return { success: true, count: submissions.length };
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
