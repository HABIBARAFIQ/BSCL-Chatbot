import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = { role: "user" | "assistant"; text: string };

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(
    () => "sess_" + Math.random().toString(36).slice(2, 9)
  );
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, sessionId }),
      });

      if (!res.ok) throw new Error("Network response was not ok");

      const data = await res.json();
      const botMsg: Message = {
        role: "assistant",
        text: data.reply || "No reply",
      };
      setMessages((m) => [...m, botMsg]);
    } catch (err) {
      console.error(err);
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: "Error: Could not connect to server. Please ensure the backend is running on port 4000.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "75vh",
        width: "100%",
        maxWidth: 900,
        background: "rgba(249, 250, 251, 0.25)",
        backdropFilter: "blur(20px)",
        borderRadius: 16,
        boxShadow: "0 10px 30px rgba(15,23,42,0.3)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif',
      }}
    >
      <div
        style={{
          flex: 1,
          overflow: "auto",
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {messages.length === 0 && (
          <div
            style={{
              textAlign: "center",
              color: "#6b7280",
              marginTop: 48,
            }}
          >
            <h3
              style={{
                fontSize: 18,
                fontWeight: 600,
                marginBottom: 6,
                letterSpacing: 0.2,
              }}
            >
              Welcome to BSCL Support Chat
            </h3>
            <p
              style={{
                fontSize: 14,
                lineHeight: 1.6,
              }}
            >
              Ask anything about Bangladesh Satellite Communication Limited
              services, coverage, or pricing.
            </p>
          </div>
        )}

        {messages.map((m, i) => {
          const isUser = m.role === "user";

          return (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: isUser ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  maxWidth: "78%",
                  padding: "10px 14px",
                  borderRadius: 16,
                  borderTopLeftRadius: isUser ? 16 : 4,
                  borderTopRightRadius: isUser ? 4 : 16,
                  background: isUser
                    ? "linear-gradient(135deg,#2563eb,#1d4ed8)"
                    : "#ffffff",
                  color: isUser ? "#f9fafb" : "#111827",
                  boxShadow: "0 4px 10px rgba(15,23,42,0.18)",
                  fontSize: 14,
                  lineHeight: 1.6,
                  // allow block elements like <table> to layout normally
                  whiteSpace: "normal",
                  wordBreak: "break-word",
                  letterSpacing: 0.1,
                }}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    table: (
                      props: React.TableHTMLAttributes<HTMLTableElement>
                    ) => (
                      <table
                        style={{
                          borderCollapse: "collapse",
                          width: "100%",
                          marginTop: 8,
                        }}
                        {...props}
                      />
                    ),
                    thead: (
                      props: React.HTMLAttributes<HTMLTableSectionElement>
                    ) => (
                      <thead
                        style={{
                          backgroundColor: "#eff6ff",
                        }}
                        {...props}
                      />
                    ),
                    th: (
                      props: React.ThHTMLAttributes<HTMLTableHeaderCellElement>
                    ) => (
                      <th
                        style={{
                          border: "1px solid #d1d5db",
                          padding: "6px 8px",
                          fontWeight: 600,
                          fontSize: 13,
                          textAlign: "left",
                        }}
                        {...props}
                      />
                    ),
                    td: (
                      props: React.TdHTMLAttributes<HTMLTableDataCellElement>
                    ) => (
                      <td
                        style={{
                          border: "1px solid #e5e7eb",
                          padding: "6px 8px",
                          fontSize: 13,
                          verticalAlign: "top",
                        }}
                        {...props}
                      />
                    ),
                    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
                      <p style={{ margin: "0 0 4px 0" }} {...props} />
                    ),
                    li: (props: React.LiHTMLAttributes<HTMLLIElement>) => (
                      <li style={{ marginBottom: 2 }} {...props} />
                    ),
                  }}
                >
                  {m.text}
                </ReactMarkdown>
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={{ display: "flex", justifyContent: "flex-start" }}>
            <div
              style={{
                maxWidth: "60%",
                padding: "10px 14px",
                borderRadius: 16,
                borderTopLeftRadius: 4,
                borderTopRightRadius: 16,
                background: "#ffffff",
                color: "#111827",
                boxShadow: "0 4px 10px rgba(15,23,42,0.12)",
                fontSize: 13,
                letterSpacing: 0.2,
              }}
            >
              Typing…
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      <form
        onSubmit={sendMessage}
        style={{
          display: "flex",
          gap: 10,
          padding: 14,
          borderTop: "1px solid #e5e7eb",
          background: "rgba(248,250,252,0.95)",
          backdropFilter: "blur(6px)",
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about BSCL services, pricing, coverage areas..."
          disabled={loading}
          style={{
            flex: 1,
            padding: "11px 12px",
            borderRadius: 999,
            border: "1px solid #d4d4d8",
            fontSize: 14,
            outline: "none",
            background: "#ffffff",
            color: "#0f172a",
            boxShadow: "0 1px 2px rgba(15,23,42,0.05) inset",
          }}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{
            padding: "11px 22px",
            borderRadius: 999,
            background:
              loading || !input.trim()
                ? "#cbd5f5"
                : "linear-gradient(135deg,#2563eb,#1d4ed8)",
            color: "#f9fafb",
            border: 0,
            cursor: loading || !input.trim() ? "not-allowed" : "pointer",
            fontWeight: 600,
            fontSize: 14,
            boxShadow:
              loading || !input.trim()
                ? "none"
                : "0 6px 16px rgba(37,99,235,0.45)",
            transition:
              "transform 0.1s ease, box-shadow 0.1s ease, background 0.15s ease",
          }}
          onMouseDown={(e) => {
            if (loading || !input.trim()) return;
            (e.currentTarget as HTMLButtonElement).style.transform =
              "translateY(1px)";
          }}
          onMouseUp={(e) => {
            (e.currentTarget as HTMLButtonElement).style.transform =
              "translateY(0)";
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
}
