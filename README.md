# LeetCode Daily Tracker

A Chrome extension that turns your LeetCode activity into a daily streak. Solve at least one problem a day to keep it going.

It picks up accepted solutions automatically and shows them on a monthly calendar, along with your current streak and whether today is done. No manual logging, and it never asks for your password, only your LeetCode username.

## How it's made

- **Syncing solves:** LeetCode's GraphQL endpoint (`https://leetcode.com/graphql`) (unofficial)
- **Detecting new solves:** a [content script](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) that spots submissions with [PerformanceObserver](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceObserver)
- **Saving data:** [chrome.storage](https://developer.chrome.com/docs/extensions/reference/api/storage), kept locally in your browser

## Run it locally

```bash
npm install
npm run build
```

Then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and select the `dist` folder.
