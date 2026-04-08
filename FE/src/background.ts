chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;

  await chrome.sidePanel.open({ tabId: tab.id });
});

// nhận request từ UI
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "FETCH_IMAGES") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tabId = tabs?.[0]?.id;

      if (!tabId) {
        sendResponse([]);
        return;
      }

      chrome.tabs.sendMessage(
        tabId,
        { type: "GET_IMAGES" },
        (res) => {
          if (chrome.runtime.lastError) {
            console.error("sendMessage error:", chrome.runtime.lastError.message);
            sendResponse([]);
            return;
          }

          sendResponse(res || []);
        }
      );
    });

    return true;
  }
});