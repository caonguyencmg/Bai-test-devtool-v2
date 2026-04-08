function getImages() {
  const imgs = Array.from(document.querySelectorAll("img"));

  return imgs.map((img: HTMLImageElement) => ({
    src: img.src || img.dataset?.src,
    width: img.naturalWidth,
    height: img.naturalHeight
  }));
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "GET_IMAGES") {
    sendResponse(getImages());
  }
});