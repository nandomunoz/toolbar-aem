/* Content scripts cannot open the options page themselves. They cannot read default-config.json
   or style.css either: those are not web-accessible (so web pages cannot read them), so this worker
   hands them over. */
const EXTENSION_FILES = {
  "get-default-config": { path: "default-config.json", read: (res) => res.json() },
  "get-toolbar-css": { path: "style.css", read: (res) => res.text() }
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message) return;
  if (message.type === "open-options") chrome.runtime.openOptionsPage();

  const file = Object.hasOwn(EXTENSION_FILES, message.type) ? EXTENSION_FILES[message.type] : null;
  if (!file) return;
  fetch(chrome.runtime.getURL(file.path))
    .then(file.read)
    .then(sendResponse, () => sendResponse(null));
  return true; // keeps the channel open for the async response
});

chrome.action?.onClicked?.addListener(() => chrome.runtime.openOptionsPage());
