import { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { Send, Zap, User, Loader2, Paperclip, X } from "lucide-react";

const SUGGESTIONS = [
  "What's the overall financial health of my business? 🏥",
  "Any red flags or risks I should worry about? 🚨",
];

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={"flex gap-3 " + (isUser ? "flex-row-reverse" : "flex-row")}>
      <div className={"w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center " + (isUser ? "bg-blue-500/10 text-blue-500" : "bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-md shadow-cyan-500/20")}>
        {isUser ? <User size={15} /> : <Zap size={15} className="fill-white" />}
      </div>
      <div className={"max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed " + (isUser ? "bg-blue-500 text-white rounded-tr-sm" : "bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 rounded-tl-sm")}>
        {isUser ? (
          <p>{msg.content}</p>
        ) : (
          <ReactMarkdown
            components={{
              p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
              ul: ({ children }) => <ul className="space-y-1.5 mb-2 ml-1">{children}</ul>,
              li: ({ children }) => (
                <li className="flex items-start gap-2">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-cyan-400 flex-shrink-0" />
                  <span>{children}</span>
                </li>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-gray-900 dark:text-white">{children}</strong>
              ),
              h2: ({ children }) => (
                <h2 className="font-bold text-gray-900 dark:text-white text-sm mt-3 mb-1 first:mt-0">{children}</h2>
              ),
            }}
          >
            {msg.content}
          </ReactMarkdown>
        )}
      </div>
    </div>
  );
}

export default function Assistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [csvContext, setCsvContext] = useState(null);
  const [csvName, setCsvName] = useState(null);
  const bottomRef = useRef(null);
  const fileRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const uploadCsv = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await axios.post("https://acuity-backend-vojw.onrender.com//assistant/context", formData);
      setCsvContext(res.data.context);
      setCsvName(file.name);
    } catch {
      alert("Failed to load CSV context");
    }
  };

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText) return;

    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);

    try {
      const res = await axios.post("https://acuity-backend-vojw.onrender.com//assistant/chat", {
        messages: newMessages,
        csv_context: csvContext || null,
      });
      setMessages([...newMessages, { role: "assistant", content: res.data.reply }]);
    } catch {
      setMessages([...newMessages, {
        role: "assistant",
        content: "Oops, I couldn't reach the backend! Make sure FastAPI is running and try again 😊",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="max-w-3xl mx-auto flex flex-col" style={{ height: "calc(100vh - 4rem)" }}>

      {/* Header */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
          AI Assistant
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Your friendly AI CFO — here to help, not just report
        </p>
      </div>

      {/* CSV Banner */}
      <div className="mb-4 flex-shrink-0">
        {csvContext ? (
          <div className="flex items-center justify-between bg-cyan-500/10 border border-cyan-500/20 rounded-xl px-4 py-2.5">
            <div className="flex items-center gap-2 text-sm text-cyan-600 dark:text-cyan-400">
              <Paperclip size={14} />
              <span className="font-medium">{csvName}</span>
              <span className="text-cyan-400/60 hidden sm:inline">· I've read your data!</span>
            </div>
            <button
              onClick={() => { setCsvContext(null); setCsvName(null); }}
              className="text-cyan-400 hover:text-red-400 transition-colors ml-3"
            >
              <X size={15} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileRef.current.click()}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-cyan-500 dark:hover:text-cyan-400 border border-dashed border-gray-200 dark:border-gray-700 hover:border-cyan-500/40 rounded-xl px-4 py-2.5 transition-all duration-150 w-full justify-center"
          >
            <Paperclip size={14} />
            Attach a CSV so I can answer from your actual data (optional)
          </button>
        )}
        <input ref={fileRef} type="file" accept=".csv" className="hidden"
          onChange={(e) => e.target.files[0] && uploadCsv(e.target.files[0])} />
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-8 mb-4 min-h-0">
        {isEmpty ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
<h2 className="font-bold text-gray-900 dark:text-white text-xl mb-2">
              Hey there! I'm Acuity 👋
            </h2>
            <p className="text-sm text-gray-400 max-w-sm mb-10">
              Think of me as your personal CFO. Ask me anything — I'll keep it simple, honest, and useful.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(s)}
                  className="text-left text-sm text-gray-600 dark:text-gray-300
                    bg-gray-50 dark:bg-gray-900/60
                    hover:bg-cyan-50 dark:hover:bg-cyan-500/10
                    hover:text-cyan-600 dark:hover:text-cyan-400
                    border border-gray-200 dark:border-gray-700
                    hover:border-cyan-500/40
                    rounded-xl px-5 py-4
                    shadow-sm hover:shadow-md
                    transition-all duration-150"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((msg, i) => <Message key={i} msg={msg} />)}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                  <Zap size={15} className="text-white fill-white" />
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-800 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin text-cyan-500" />
                  <span className="text-sm text-gray-400">Acuity is thinking...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="flex-shrink-0 bg-white dark:bg-[#0d1424] border border-gray-200 dark:border-gray-800 rounded-2xl p-3 flex items-end gap-3">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Type anything — I'm here to help!"
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none py-1.5 px-2 max-h-32"
          onInput={(e) => {
            e.target.style.height = "auto";
            e.target.style.height = e.target.scrollHeight + "px";
          }}
        />
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
        >
          <Send size={15} />
        </button>
      </div>

    </div>
  );
}