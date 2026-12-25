// Content script injected into leetcode.com
// Detects new submissions from the page's own network activity, then asks
// LeetCode for the verdict. This works across in-page navigation, and viewing
// an old submission does not count because nothing is submitted.

const SUBMIT_PATTERN = /\/problems\/([^/?#]+)\/submit\//;
// Numeric ids only: "Run code" uses ids like "runcode_123"
const CHECK_PATTERN = /\/submissions\/detail\/(\d+)\/(?:[\w-]+\/)*check\//;
const POLL_INTERVAL_MS = 1500;
const MAX_POLLS = 40;

const handledIds = new Set();
let lastSubmittedSlug = null;

function getSlugFromUrl(url) {
  return url.match(/\/problems\/([^/?#]+)/)?.[1] ?? null;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Poll until LeetCode finishes judging; returns null if it never does
async function fetchVerdict(checkUrl) {
  for (let i = 0; i < MAX_POLLS; i++) {
    try {
      const response = await fetch(checkUrl);
      if (response.ok) {
        const result = await response.json();
        if (result.state === "SUCCESS") return result;
      }
    } catch {
      // temporary network problem; try again
    }
    await wait(POLL_INTERVAL_MS);
  }
  return null;
}

async function handleSubmission(submissionId, slug, checkUrl) {
  const verdict = await fetchVerdict(checkUrl);
  if (verdict?.status_msg !== "Accepted") return;

  try {
    const response = await chrome.runtime.sendMessage({
      type: "PROBLEM_SOLVED",
      data: { slug, submissionId, language: verdict.lang },
    });
    if (response?.error) throw new Error(response.error);
  } catch (e) {
    console.warn("[LeetCode Tracker] Could not save solved problem:", e);
  }
}

function handleRequest(url) {
  const submittedSlug = url.match(SUBMIT_PATTERN)?.[1];
  if (submittedSlug) {
    lastSubmittedSlug = submittedSlug;
    return;
  }

  const submissionId = url.match(CHECK_PATTERN)?.[1];
  if (!submissionId || handledIds.has(submissionId)) return;

  const slug = lastSubmittedSlug || getSlugFromUrl(location.href);
  if (!slug) return;

  handledIds.add(submissionId);
  handleSubmission(submissionId, slug, url);
}

new PerformanceObserver((list) => {
  list.getEntries().forEach((entry) => handleRequest(entry.name));
}).observe({ type: "resource", buffered: true });
