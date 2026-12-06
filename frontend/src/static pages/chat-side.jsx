import { useState } from "react";

const startingMessages = [
  {
    name: "Mika",
    text: "Anyone up for a quick study session?",
    time: "10:42",
    mine: false,
  },
  {
    name: "Jun",
    text: "I’m reviewing the data structures deck now.",
    time: "10:44",
    mine: false,
  },
  {
    name: "Alex",
    text: "Nice! I’ll join after this quest.",
    time: "10:46",
    mine: true,
  },
];

export default function SideChat() {
  const [messages, setMessages] = useState(startingMessages);
  const [draft, setDraft] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  function sendMessage(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { name: "You", text, time: "Now", mine: true },
    ]);
    setDraft("");
  }

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-5 right-5 z-40 grid size-12 place-items-center rounded-full bg-[#5b4bdb] text-xl text-white shadow-lg xl:hidden"
        aria-label="Open guild chat"
      >
        ▰
      </button>
      <aside
        className={`${mobileOpen ? "fixed inset-0 z-50 flex" : "hidden xl:flex"} h-screen w-full shrink-0 flex-col border-l border-[#e6e3f7] bg-white xl:sticky xl:top-0 xl:w-[300px]`}
      >
        <header className="flex items-center justify-between border-b border-[#eeeaf9] px-4 py-4">
          <div>
            <h2 className="m-0 text-[14px] font-bold">Guild chat</h2>
            <p className="mb-0 mt-1 text-[10px] text-[#77749a]">
              CSIT Study Squad ·{" "}
              <span className="text-[#22a873]">● 6 online</span>
            </p>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="grid size-8 place-items-center rounded-lg text-lg text-[#77749a] hover:bg-[#f6f5ff] xl:hidden"
            aria-label="Close chat"
          >
            ×
          </button>
          <button
            className="hidden size-8 place-items-center rounded-lg text-[#77749a] hover:bg-[#f6f5ff] xl:grid"
            aria-label="Chat options"
          >
            •••
          </button>
        </header>
        <div className="flex items-center gap-2 border-b border-[#f1eef9] px-4 py-3">
          <span className="grid size-8 place-items-center rounded-[10px] bg-[#eeeaff]">
            🏰
          </span>
          <span>
            <b className="block text-[11px]">CSIT Study Squad</b>
            <span className="block text-[9px] text-[#9995b5]">Study room</span>
          </span>
          <span className="ml-auto text-[10px] text-[#9995b5]">⌄</span>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto bg-[#fcfbff] px-3 py-4">
          <p className="m-0 text-center text-[9px] text-[#aaa6c3]">TODAY</p>
          {messages.map((message, index) => (
            <div
              key={`${message.name}-${index}`}
              className={`flex ${message.mine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[86%] ${message.mine ? "items-end" : "items-start"} flex flex-col`}
              >
                <div
                  className={`mb-1 flex items-center gap-2 text-[9px] text-[#9995b5] ${message.mine ? "flex-row-reverse" : ""}`}
                >
                  <span className="font-semibold text-[#5c587c]">
                    {message.name}
                  </span>
                  <span>{message.time}</span>
                </div>
                <p
                  className={`m-0 rounded-2xl px-3 py-2.5 text-[11px] leading-[1.5] ${message.mine ? "rounded-br-md bg-[#5b4bdb] text-white" : "rounded-bl-md bg-[#f0eef9] text-[#383553]"}`}
                >
                  {message.text}
                </p>
              </div>
            </div>
          ))}
        </div>
        <form
          onSubmit={sendMessage}
          className="border-t border-[#eeeaf9] bg-white p-3"
        >
          <div className="flex items-center gap-2 rounded-[12px] border border-[#e7e3f5] bg-white p-1.5 focus-within:border-[#a9a0e8]">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Message your guild…"
              className="min-w-0 flex-1 bg-transparent px-2 py-2 text-[11px] outline-none placeholder:text-[#aaa6c3]"
              aria-label="Write a message"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="grid size-8 place-items-center rounded-[9px] bg-[#5b4bdb] text-sm text-white hover:bg-[#4e3fc2] disabled:opacity-40"
              aria-label="Send message"
            >
              ➤
            </button>
          </div>
          <p className="mb-0 mt-2 px-1 text-[9px] text-[#aaa6c3]">
            Messages in this static preview are temporary.
          </p>
        </form>
      </aside>
    </>
  );
}
