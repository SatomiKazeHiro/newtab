// 监听
chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  if (message.type === "download") {
    chrome.downloads.download(message.downloadObj, function (size) {
      sendResponse({ size });
    });
  }
  return true;
});


