import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "../../socket";
import "./home.css";


export function Home() {
  const [myId, setMyId] = useState("");
  const [targetId, setTargetId] = useState("");
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState("");


  useEffect(() => {
    // listen once for session confirmation
    socket.on("chat_started", ({ sessionId }) => {
      navigate("/chat", {
        state: { sessionId, myId },
      });
    });

    socket.on("chat_error", (error: string) => {
      // using state to display error message
      setErrorMessage(error);
    });

    return () => {
      socket.off("chat_started");
      socket.off("chat_error");
    };
  }, [navigate, myId]);

  const connect = () => {
    if (!myId || !targetId) return;

    if (!socket.connected) {
      socket.connect();
    }

    socket.emit("register", myId);

    socket.emit("request_chat", {
      from: myId,
      to: targetId,
    });
  };

  return (
    <div className="home">
      <h1 data-testid="txt__home_title">Wave Chat</h1>

      <div>
        <label data-testid="txt__my_id_label">Your ID</label>
        <input
          data-testid="txt__my_id_input"
          value={myId}
          onChange={(e) => setMyId(e.target.value)}
        />
      </div>

      <div>
        <label data-testid="txt__target_id_label">Connect To</label>
        <input
          data-testid="txt__target_id_input"
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
        />
      </div>

      <button
        data-testid="txt__connect_button"
        onClick={connect}
      >
        Start Chat
      </button>
      {errorMessage && (
        <p className="error-text" data-testid="txt__error_message">
          {errorMessage}
        </p>
      )}

    </div>
  );
}
