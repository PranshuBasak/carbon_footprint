(function registerChat(app) {
  const { ui, utils } = app;

  const avatarSvg = {
    terra: `<svg width="28" height="28" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle cx="48" cy="48" r="42" fill="#EAFBF0"/>
      <rect x="24" y="30" width="48" height="38" rx="18" fill="#FFFFFF" stroke="#1F8F4D" stroke-width="3"/>
      <circle cx="39" cy="48" r="4" fill="#1F2933"/>
      <circle cx="57" cy="48" r="4" fill="#1F2933"/>
      <path d="M39 58C44 62 52 62 57 58" fill="none" stroke="#1F2933" stroke-width="3" stroke-linecap="round"/>
      <path d="M58 18C68 15 75 21 73 31C63 32 57 27 58 18Z" fill="#1F8F4D"/>
    </svg>`,
    user: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>`
  };

  function renderAssistantMessage(sender, text) {
    ["full-chat-history", "popup-chat-history"].forEach((historyId) => {
      const container = document.getElementById(historyId);
      if (container) appendChatBubble(container, sender, text);
    });
  }

  function appendChatBubble(container, sender, text) {
    const message = utils.createElement("div", { className: `chat-message ${sender === "user" ? "user-message" : "terra-message"}` });
    const bubble = utils.createElement("div", { className: "message-bubble" });
    bubble.append(...formatMessage(text));

    if (sender === "terra") message.append(createAvatar("terra"), bubble);
    else message.append(bubble, createAvatar("user"));

    container.append(message);
    setTimeout(() => {
      container.scrollTop = container.scrollHeight;
    }, 50);
  }

  function createAvatar(sender) {
    const avatar = utils.createElement("div", { className: `chat-avatar${sender === "user" ? " user" : ""}` });
    avatar.append(ui.createSvgFragment(avatarSvg[sender]));
    return avatar;
  }

  function formatMessage(text) {
    const nodes = [];
    const lines = String(text || "").split("\n");
    let list = null;
    let paragraphLines = [];

    function flushParagraph() {
      const paragraphText = paragraphLines.join(" ").trim();
      paragraphLines = [];
      if (!paragraphText) return;
      nodes.push(formatParagraph(paragraphText));
    }

    function flushList() {
      if (list) nodes.push(list);
      list = null;
    }

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        flushParagraph();
        flushList();
        return;
      }
      if (trimmed.startsWith("### ")) {
        flushParagraph();
        flushList();
        nodes.push(utils.createElement("h4", { className: "chat-header-styled", text: trimmed.slice(4) }));
        return;
      }
      if (trimmed.startsWith("- ")) {
        flushParagraph();
        if (!list) list = utils.createElement("ul");
        list.append(utils.createElement("li", { text: stripMarkdown(trimmed.slice(2)) }));
        return;
      }
      flushList();
      paragraphLines.push(trimmed);
    });

    flushParagraph();
    flushList();
    return nodes.length ? nodes : [utils.createElement("p", { text: "" })];
  }

  function formatParagraph(text) {
    const labels = [
      ["**Observation:**", "Observation:", "obs"],
      ["**Reason:**", "Reason:", "rsn"],
      ["**Recommended Action:**", "Action:", "act"],
      ["**Expected Impact:**", "Impact:", "imp"],
      ["**Encouraging Line:**", "Terra:", "enc"]
    ];
    const paragraph = utils.createElement("p");
    const match = labels.find(([prefix]) => text.startsWith(prefix));
    if (match) {
      paragraph.append(
        utils.createElement("span", { className: `label-bold ${match[2]}`, text: match[1] }),
        document.createTextNode(` ${stripMarkdown(text.slice(match[0].length).trim())}`)
      );
    } else {
      paragraph.textContent = stripMarkdown(text);
    }
    return paragraph;
  }

  function stripMarkdown(text) {
    return String(text || "").replace(/\*\*/g, "").replace(/\*/g, "");
  }

  ui.renderAssistantMessage = renderAssistantMessage;
  ui.clearChatHistories = function() {
    ["full-chat-history", "popup-chat-history"].forEach((historyId) => {
      document.getElementById(historyId)?.replaceChildren();
    });
  };
})(window.CarbonCompanion);
