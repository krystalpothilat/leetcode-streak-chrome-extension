/**
 * Sends a message to the background service worker and returns a promise.
 * @param {string} type - Message type
 * @param {*} [data] - Optional payload
 */
export function sendMsg(type, data) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      { type, ...(data !== undefined ? { data, username: data } : {}) },
      (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(response);
        }
      },
    );
  });
}
