// import React, { useState, useEffect } from "react";
// import { Input, Button } from "antd";

// export const ChatComponent = () => {
//   const [chatInput, setChatInput] = useState("");
//   const [chatMessages, setChatMessages] = useState<{ sender: string; text: string }[]>([]);

//   // Add an introductory message on component load
//   useEffect(() => {
//     const introMessage = {
//       sender: "Coala 🐨",
//       text: "Hi Ishita! What would you like to create? Here are some ideas: a to-do list app, a weather tracker, or a game. Let's brainstorm together!",
//     };
//     setChatMessages([introMessage]);
//   }, []);

//   const handleSendMessage = () => {
//     if (chatInput.trim()) {
//       const userMessage = { sender: "You", text: chatInput };
//       const coalaReply = { sender: "Coala 🐨", text: "That's a great idea! Tell me more about it." };

//       setChatMessages((prevMessages) => [...prevMessages, userMessage, coalaReply]);
//       setChatInput(""); // Clear input field after sending
//     }
//   };

//   return (
//     <div className="chat-section mt-5" style={{ maxWidth: "600px", margin: "auto" }}>
//       <h3>Brainstorm with Coala 🐨</h3>
//       <p>What do you want to make? Let's brainstorm!</p>
//       <div
//         style={{
//           maxHeight: "300px",
//           overflowY: "auto",
//           border: "1px solid #ccc",
//           borderRadius: "10px",
//           padding: "10px",
//           marginBottom: "10px",
//           backgroundColor: "#f9f9f9",
//         }}
//       >
//         {chatMessages.map((message, index) => (
//           <div
//             key={index}
//             style={{
//               display: "flex",
//               justifyContent: message.sender === "You" ? "flex-end" : "flex-start",
//               marginBottom: "10px",
//             }}
//           >
//             {message.sender === "Coala 🐨" && <div style={{ marginRight: "10px" }}>🐨</div>}
//             <div
//               style={{
//                 maxWidth: "70%",
//                 padding: "10px",
//                 borderRadius: "10px",
//                 backgroundColor: message.sender === "You" ? "#d1e7dd" : "#f8d7da",
//                 color: message.sender === "You" ? "#0f5132" : "#842029",
//                 textAlign: "left",
//               }}
//             >
//               <strong>{message.sender}:</strong> {message.text}
//             </div>
//           </div>
//         ))}
//       </div>
//       <div style={{ display: "flex", gap: "10px" }}>
//         <Input
//           placeholder="Ask Coala anything about coding!"
//           value={chatInput}
//           onChange={(e) => setChatInput(e.target.value)}
//           onPressEnter={handleSendMessage}
//           style={{ flex: 1 }}
//         />
//         <Button
//           type="primary"
//           onClick={handleSendMessage}
//           style={{ backgroundColor: "#007bff", borderColor: "#007bff" }}
//         >
//           Send
//         </Button>
//       </div>
//     </div>
//   );
// };
import React, { useState, useEffect } from "react";
import { Input, Button } from "antd";

export const ChatComponent = () => {
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ sender: string; text: string }[]>([]);

  // Add a simulated conversation on component load
  useEffect(() => {
        const initialConversation = [
            {
              sender: "Coala 🐨",
              text: "Hi Ishita! I see you’re interested in edtech and helping students. Let’s brainstorm a project! What would you like to create? Maybe something like a to-do list app, a quiz app, or even a small game?"
            },
            {
              sender: "You",
              text: "I would love to make something in edtech. I would love to do something that could help people and allow me to test with them."
            },
            {
              sender: "Coala 🐨",
              text: "That’s awesome! Since you’re passionate about education, how about starting with a quiz app? It’s simple, fun, and you can use it to teach concepts like phonetics or even basic math!"
            },
            {
              sender: "You",
              text: "Yes, a quiz app would be cool! Would I make it on the App Store or on a website? And I would love to teach phonetics."
            },
            {
              sender: "Coala 🐨",
              text: "Great choice! Let’s start with a web-based app—it’s easier for beginners and quick to test. Once it’s ready, you can always explore converting it into a mobile app later."
            },
            {
              sender: "You",
              text: "That sounds really cool! I’m a bit scared as it sounds hard."
            },
            {
              sender: "Coala 🐨",
              text: "Don’t worry! Let’s take it step by step. First, we’ll create a simple app with a few phonetics questions and multiple-choice answers. You’ll learn as we go!"
            },
            {
              sender: "You",
              text: "That sounds good. How can I get the materials for the app?"
            },
            {
              sender: "Coala 🐨",
              text: "Start small! You can write down 5-10 simple phonetic words yourself. For example, words like 'cat,' 'bat,' and 'dog.' Once we have those, we can design the quiz around them!"
            }
          ];
    setChatMessages(initialConversation);
  }, []);

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      const userMessage = { sender: "You", text: chatInput };
      const coalaReply = {
        sender: "Coala 🐨",
        text: "That's a great idea! Let's dive deeper into it.",
      };

      setChatMessages((prevMessages) => [...prevMessages, userMessage, coalaReply]);
      setChatInput(""); // Clear input field after sending
    }
  };

  return (
    <div className="chat-section mt-5" style={{ maxWidth: "600px", margin: "auto" }}>
      <h3>Brainstorm with Coala 🐨</h3>
      <p>What do you want to make? Let's brainstorm!</p>
      <div
        style={{
          maxHeight: "300px",
          overflowY: "auto",
          border: "1px solid #ccc",
          borderRadius: "10px",
          padding: "10px",
          marginBottom: "10px",
          backgroundColor: "#f9f9f9",
        }}
      >
        {chatMessages.map((message, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              justifyContent: message.sender === "You" ? "flex-end" : "flex-start",
              marginBottom: "10px",
            }}
          >
            {message.sender === "Coala 🐨" && <div style={{ marginRight: "10px" }}>🐨</div>}
            <div
              style={{
                maxWidth: "70%",
                padding: "10px",
                borderRadius: "10px",
                backgroundColor: message.sender === "You" ? "#d1e7dd" : "#f8d7da",
                color: message.sender === "You" ? "#0f5132" : "#842029",
                textAlign: "left",
              }}
            >
              <strong>{message.sender}:</strong> {message.text}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "10px" }}>
        <Input
          placeholder="Ask Coala anything about your project!"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onPressEnter={handleSendMessage}
          style={{ flex: 1 }}
        />
        <Button
          type="primary"
          onClick={handleSendMessage}
          style={{ backgroundColor: "#007bff", borderColor: "#007bff" }}
        >
          Send
        </Button>
      </div>
    </div>
  );
};
