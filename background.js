async function openWelcome() {
  try {
    await chrome.tabs.create({ url: chrome.runtime.getURL("welcome/welcome.html") });
  } catch (error) {
    console.error("Local.md 안내 화면을 열지 못했습니다.", error);
  }
}

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === "install") openWelcome();
});

chrome.action.onClicked.addListener(openWelcome);

// Chrome reloads the extension (and closes its pages) when file access changes.
// Resume an explicit setup flow once access has actually been granted.
async function resumeSetup() {
  try {
    const { fileAccessSetupPending } = await chrome.storage.local.get("fileAccessSetupPending");
    if (!fileAccessSetupPending || !await chrome.extension.isAllowedFileSchemeAccess()) return;
    await chrome.storage.local.remove("fileAccessSetupPending");
    await openWelcome();
  } catch (error) {
    console.error("Local.md 설정 진행 상태를 확인하지 못했습니다.", error);
  }
}
resumeSetup();
