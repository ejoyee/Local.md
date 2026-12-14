(() => {
  const heading = document.querySelector("#heading");
  const description = document.querySelector("#description");
  const statusText = document.querySelector("#status-text");
  const feedback = document.querySelector("#feedback");
  const settingsButton = document.querySelector("#open-settings");
  const recheckButton = document.querySelector("#recheck");
  const closeButton = document.querySelector("#close");
  const api = globalThis.chrome;
  let checking = false;

  function showState(allowed) {
    const nextState = allowed ? "ready" : "required";
    if (document.body.dataset.state === nextState) return;
    document.body.dataset.state = nextState;
    statusText.textContent = allowed ? "사용 준비 완료" : "파일 접근 허용 필요";
    heading.replaceChildren();
    heading.append(allowed ? "준비됐어요." : "마크다운을 읽기 전,", document.createElement("br"), allowed ? "이제 파일을 열어 보세요." : "설정 하나만.");
    description.textContent = allowed
      ? "파일 접근이 허용되어 있어요. 내 컴퓨터의 마크다운을 크롬에서 바로 읽을 수 있습니다."
      : "내 컴퓨터의 마크다운을 크롬에서 보려면 파일 URL 접근을 한 번 허용해 주세요.";
    settingsButton.classList.toggle("primary", !allowed);
    settingsButton.classList.toggle("text-button", allowed);
    closeButton.classList.toggle("primary", allowed);
    closeButton.classList.toggle("text-button", !allowed);
    closeButton.hidden = !allowed;
    recheckButton.hidden = allowed;
    document.querySelector("#setup-guide").hidden = allowed;
    document.querySelector("#ready-guide").hidden = !allowed;
    // Keep keyboard focus on a visible control when permission changes.
    if (allowed && document.activeElement === recheckButton) closeButton.focus();
    feedback.textContent = "";
  }

  async function checkAccess(manual = false) {
    if (checking) return;
    checking = true;
    recheckButton.disabled = true;
    try {
      if (!api?.extension?.isAllowedFileSchemeAccess) throw new Error("Extension API unavailable");
      const allowed = await api.extension.isAllowedFileSchemeAccess();
      showState(allowed);
      if (manual && !allowed) feedback.textContent = "아직 파일 접근이 꺼져 있어요. 크롬 설정에서 스위치를 켠 뒤 다시 확인해 주세요.";
    } catch {
      showState(false);
      document.body.dataset.state = "error";
      statusText.textContent = "설정 확인 필요";
      feedback.textContent = "접근 상태를 확인하지 못했어요. chrome://extensions에서 Local.md의 세부정보를 열어 직접 확인해 주세요.";
    } finally {
      checking = false;
      recheckButton.disabled = false;
    }
  }

  settingsButton.addEventListener("click", async () => {
    settingsButton.disabled = true;
    try {
      if (!api?.runtime?.id || !api?.tabs?.create) throw new Error("Extension API unavailable");
      const allowed = await api.extension.isAllowedFileSchemeAccess();
      if (!allowed) await api.storage.local.set({ fileAccessSetupPending: true });
      await api.tabs.create({ url: `chrome://extensions/?id=${api.runtime.id}` });
      feedback.textContent = "열린 설정 탭에서 파일 URL 접근을 허용해 주세요. 완료되면 안내가 다시 열립니다.";
    } catch {
      feedback.textContent = "설정을 열지 못했어요. 주소창에 chrome://extensions를 입력하고 Local.md의 세부정보를 열어 주세요.";
    } finally {
      settingsButton.disabled = false;
    }
  });

  closeButton.addEventListener("click", async () => {
    try {
      const tab = await api.tabs.getCurrent();
      if (tab?.id === undefined) throw new Error("Current tab unavailable");
      await api.tabs.remove(tab.id);
    } catch {
      feedback.textContent = "이 탭을 닫고 마크다운 파일을 크롬 창으로 끌어 놓으세요.";
    }
  });
  recheckButton.addEventListener("click", () => checkAccess(true));
  window.addEventListener("focus", () => checkAccess());
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkAccess();
  });
  const timer = window.setInterval(() => {
    if (!document.hidden) checkAccess();
  }, 1000);
  window.addEventListener("pagehide", () => window.clearInterval(timer), { once: true });
  checkAccess();
})();
