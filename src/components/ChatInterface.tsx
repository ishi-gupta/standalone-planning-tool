/**
 * ChatInterface Component
 * 
 * Main chat interface for student-AI interaction.
 * Features:
 * 1. Real-time message display
 * 2. Mode indicator showing current assistant mode
 * 3. Input area with support for multiline (Shift+Enter)
 * 4. Loading states and error handling
 */

import React from 'react';
import styled, { keyframes } from 'styled-components';
import ReactMarkdown from 'react-markdown';
import { useIsMobile } from '../utils/general';
import { FaPaperPlane } from 'react-icons/fa';

interface Message {
  role: string;
  content: string;
  id?: string;
}

interface ChatInterfaceProps {
  messages: Array<{ role: string; content: string }>;
  inputValue: string;
  setInputValue: (value: string) => void;
  handleSendMessage: () => void;
  isLoading: boolean;
}

// Container for the entire chat interface
const ChatContainer = styled.div<{ isMobile?: boolean }>`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
  padding: ${props => props.isMobile ? '10px' : '20px'};
  background-color: white;
`;

// Header showing current mode (Brainstorming/Planning/Executing)
// const ModeIndicator = styled.div`
//   padding: 0.5rem 1rem;
//   background: #f5f5f5;
//   border-bottom: 1px solid #e0e0e0;
//   font-weight: 500;
//   color: #666;
// `;

// Message display area with auto-scroll
const MessagesContainer = styled.div`
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const MessageBubble = styled.div<{ isUser: boolean; isMobile?: boolean }>`
  max-width: ${props => props.isMobile ? '85%' : '70%'};
  padding: 12px 16px;
  border-radius: 12px;
  ${props => props.isUser ? `
    align-self: flex-end;
    background-color: #2196f3;
    color: white;
    border-bottom-right-radius: 4px;
  ` : `
    align-self: flex-start;
    background-color: white;
    color: #333;
    border-bottom-left-radius: 4px;
    box-shadow: 0 1px 2px rgba(0,0,0,0.1);
  `}

  /* Markdown styles */
  p {
    margin: 0 0 1em 0;
    &:last-child {
      margin-bottom: 0;
    }
  }

  strong {
    font-weight: 600;
  }

  ul, ol {
    margin: 0 0 1em 0;
    padding-left: 1.5em;
    &:last-child {
      margin-bottom: 0;
    }
  }

  li {
    margin-bottom: 0.5em;
    &:last-child {
      margin-bottom: 0;
    }
  }

  code {
    background-color: ${props => props.isUser ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'};
    padding: 2px 4px;
    border-radius: 4px;
    font-family: monospace;
  }
`;

// Added these bouncy dots to make the loading state less boring
// Stolen from how iMessage shows typing indicators
const bounce = keyframes`
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-6px); }
`;

const TypingIndicator = styled.div`
  display: flex;
  gap: 4px;
  padding: 12px 16px;
  background: #f0f0f0;
  border-radius: 12px;
  width: fit-content;
`;

const Dot = styled.div`
  width: 6px;
  height: 6px;
  background: #666;
  border-radius: 50%;
  animation: ${bounce} 1s infinite;

  // Stagger the animations a bit so they bounce one after another
  &:nth-child(2) { animation-delay: 0.2s; }
  &:nth-child(3) { animation-delay: 0.4s; }
`;

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  inputValue,
  setInputValue,
  handleSendMessage,
  isLoading
}) => {
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Made the input more user-friendly:
  // - Enter to send (like Slack/Discord)
  // - Shift+Enter for new lines (for those long messages)
  // - Disable while loading to prevent double-sends
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (inputValue.trim() && !isLoading) {
        handleSendMessage();
      }
    }
  };

  return (
    <ChatContainer isMobile={isMobile}>
      <MessagesContainer>
        {/* Deduplicate messages on render and use better keys */}
        {messages
          .filter((message, index, self) => 
            // Filter out duplicate messages that appear consecutively
            index === 0 || 
            message.content !== self[index-1].content || 
            message.role !== self[index-1].role
          )
          .map((message, index) => (
            <MessageBubble 
              key={`${message.role}-${index}-${message.content.substring(0, 20)}`} 
              isUser={message.role === 'user'} 
              isMobile={isMobile}
            >
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </MessageBubble>
          ))}
        {isLoading && (
          <MessageBubble isUser={false} isMobile={isMobile}>
            <TypingIndicator>
              <Dot />
              <Dot />
              <Dot />
            </TypingIndicator>
          </MessageBubble>
        )}
        <div ref={messagesEndRef} />
      </MessagesContainer>
      <InputContainer isMobile={isMobile}>
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={isMobile ? "Ask anything..." : "Type your message... (Enter to send, Shift+Enter for new line)"}
          disabled={isLoading}
        />
        {isMobile ? (
          <MobileSendButton
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
          >
            <FaPaperPlane />
          </MobileSendButton>
        ) : (
          <SendButton
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
          >
            {isLoading ? 'Thinking...' : 'Send'}
          </SendButton>
        )}
      </InputContainer>
    </ChatContainer>
  );
};

const InputContainer = styled.div<{ isMobile?: boolean }>`
  display: flex;
  gap: 8px;
  padding: ${props => props.isMobile ? '12px' : '16px'};
  background: white;
  border-top: 1px solid #eee;
  margin-top: auto;
`;

const Input = styled.textarea`
  flex: 1;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  resize: none;
  min-height: 24px;
  max-height: 120px;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: #2196F3;
  }
`;

const SendButton = styled.button<{ disabled: boolean }>`
  padding: 8px 16px;
  background: ${props => props.disabled ? '#ccc' : '#2196F3'};
  color: white;
  border: none;
  border-radius: 8px;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.2s;

  &:hover {
    background: ${props => props.disabled ? '#ccc' : '#1976D2'};
  }
`;

const MobileSendButton = styled.button<{ disabled: boolean }>`
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.disabled ? '#ccc' : '#2196F3'};
  color: white;
  border: none;
  border-radius: 50%;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.2s;
  font-size: 16px;
  padding: 0;
  
  &:hover {
    background: ${props => props.disabled ? '#ccc' : '#1976D2'};
  }
`;

export default ChatInterface;
