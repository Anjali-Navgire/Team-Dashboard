import React, { useEffect, useRef, useState, useContext } from "react";
import Axios from "../Axios";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { createSocket, getSocket } from "../socket";

const ProjectChat = ({ projectId: propProjectId, projectName: propProjectName }) => {
  
  const params = useParams();
  const location = useLocation();
  const projectId = propProjectId || params.projectId;
  const projectName = propProjectName || location.state?.projectName || "Project";
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!projectId || !user) return;

    const token = localStorage.getItem("token");
    console.log("[chat] initializing socket for project:", projectId, "token:", token ? token.slice(0,12)+"..." : null);
    socketRef.current = getSocket() || createSocket(token);

    const joinRoom = () => {
      try {
        const payload = { projectId: String(projectId), userName: user.firstName || user.name || user.email || `user_${user._id}` };
        console.log("[chat] emit joinRoom ->", payload);
        socketRef.current.emit("joinRoom", payload);
      } catch (e) {
        console.warn("[chat] joinRoom emit failed", e);
      }
    };

    const onConnect = () => {
      console.log("[chat] socket connected ->", socketRef.current.id);
      setConnected(true);
      joinRoom();
    };
    const onDisconnect = (reason) => {
      console.log("[chat] socket disconnected ->", reason);
      setConnected(false);
    };

    if (socketRef.current.connected) onConnect();
    else socketRef.current.once("connect", onConnect);
    socketRef.current.on("disconnect", onDisconnect);

    // load persistent history once
    (async () => {
      try {
        const res = await Axios.get(`/chat/${projectId}`);
        console.log("[chat] fetched history count:", (res.data && res.data.length) || 0);
        setMessages(res.data || []);
        setTimeout(()=>bottomRef.current?.scrollIntoView({behavior:"smooth"}), 30);
      } catch (err) {
        console.error("[chat] fetch history failed", err);
      }
    })();

    const onChatMessage = (msg) => {
      console.log("[chat] recv chatMessage:", msg && msg._id);
      setMessages(prev => {
        if (msg && msg._id && prev.find(m => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
      setTimeout(()=>bottomRef.current?.scrollIntoView({behavior:"smooth"}), 20);
    };

    const onReceive = (msg) => {
      console.log("[chat] recv receive_message:", msg && msg._id);
      setMessages(prev => {
        if (msg && msg._id && prev.find(m => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
      setTimeout(()=>bottomRef.current?.scrollIntoView({behavior:"smooth"}), 20);
    };

    socketRef.current.on("chatMessage", onChatMessage);
    socketRef.current.on("receive_message", onReceive);

    return () => {
      try { socketRef.current.emit("leaveRoom", String(projectId)); } catch {}
      socketRef.current.off("chatMessage", onChatMessage);
      socketRef.current.off("receive_message", onReceive);
      socketRef.current.off("connect", onConnect);
      socketRef.current.off("disconnect", onDisconnect);
    };
  }, [projectId, user]);

  const sendMessage = () => {
    const msg = text.trim();
    if (!msg) return;
    if (!socketRef.current) {
      console.warn("[chat] cannot send, no socketRef");
      return;
    }
    if (!socketRef.current.connected) {
      console.warn("[chat] cannot send, socket not connected");
      return;
    }
    console.log("[chat] emit chatMessage ->", { projectId: String(projectId), message: msg });
    socketRef.current.emit("chatMessage", { projectId: String(projectId), message: msg }, (ack) => {
      if (ack) console.log("[chat] server ack:", ack);
    });
    setText("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-lg shadow h-[80vh] flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="px-2 py-1 rounded hover:bg-gray-100">← Back</button>
          <div>
            <div className="text-lg font-semibold">Group Chat — {projectName}</div>
            <div className="text-xs text-gray-500">{connected ? "connected" : "connecting..."}</div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-center text-gray-400">No messages yet.</div>
        ) : messages.map((m) => {
        
          const senderName = (m.sender && (m.sender.firstName )) || "User";
          const isMe = user && m.sender && (m.sender._id === user._id || m.sender.id === user._id);
          return (
            <div key={m._id || `${m.createdAt}-${Math.random()}`} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div className={`${isMe ? "bg-blue-500 text-white" : "bg-white text-gray-900"} p-3 rounded-lg shadow max-w-[80%]`}>
                <div className="text-xs font-medium mb-1">{senderName}</div>
                <div className="text-sm whitespace-pre-wrap break-words">{m.message}</div>
                <div className="text-[11px] text-gray-400 mt-2 text-right">{new Date(m.createdAt || m.ts).toLocaleString()}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="border-t p-3 bg-white">
        <div className="flex gap-2">
          <textarea rows={1} value={text} onChange={(e)=>setText(e.target.value)} onKeyDown={handleKeyDown}
            className="flex-1 border rounded px-3 py-2 focus:outline-none" placeholder="Write a message..." />
          <button onClick={sendMessage} className="bg-blue-600 text-white px-4 py-2 rounded">Send</button>
        </div>
      </div>
    </div>
  );
};

export default ProjectChat;
