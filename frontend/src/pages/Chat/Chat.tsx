import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { socket } from "../../socket";
import "./chat.css";

type Message = {
  from: string;
  message: string;
};

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const { sessionId, myId } = location.state || {};

  useEffect(() => {
    // if someone refreshes /chat directly
    if (!sessionId) {
      navigate("/");
      return;
    }

    socket.on("chat_message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("chat_ended", () => {
      socket.disconnect();
      navigate("/");
    });


    return () => {
      socket.off("chat_message");
      socket.off("chat_ended");
    };
  }, [navigate, sessionId]);

  const sendMessage = () => {
    if (!input.trim()) return;
    if (!sessionId) return;

    socket.emit("chat_message", {
      sessionId,
      message: input,
    });

    setMessages((prev) => [
      ...prev,
      { from: myId || "me", message: input },
    ]);

    setInput("");
  };

  const endChat = () => {
    if (!sessionId) return;

    socket.emit("end_chat", { sessionId });
  };


  return (
    <div className="chat">
      <h1 data-testid="txt__chat_title">Chat</h1>

      <div className="messages" data-testid="txt__messages">
        {messages.map((m, idx) => (
          <p className="message" key={idx}>
            <strong>{m.from}:</strong> {m.message}
          </p>
        ))}
      </div>

      <div className="control-panel">
        <div className="composer">
          <input
            data-testid="txt__chat_input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <button
            className="send-button"
            data-testid="txt__send_button"
            onClick={sendMessage}
          >
            Send
          </button>
        </div>
        <button
          className="end-chat-button"
          data-testid="txt__end_chat_button"
          onClick={endChat}
        >
          End Chat
        </button>
      </div>

    </div>
  );
}
