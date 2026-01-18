import React from 'react';
import styled from 'styled-components';
import { LoadingOutlined, SendOutlined } from '@ant-design/icons';

const ChatBarContainer = styled.div`
  display: flex;
  align-items: center;
  padding: 16px;
  background-color: white;
  border-top: 1px solid #eee;
`;

const Input = styled.input`
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-right: 12px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: #2196f3;
  }

  &:disabled {
    background-color: #f5f5f5;
    cursor: not-allowed;
  }
`;

const SendButton = styled.button<{ disabled?: boolean }>`
  background-color: ${props => props.disabled ? '#e0e0e0' : '#2196f3'};
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;

  &:hover {
    background-color: ${props => props.disabled ? '#e0e0e0' : '#1976d2'};
  }

  .anticon {
    font-size: 18px;
  }
`;

interface ChatBarProps {
  inputValue: string;
  setInputValue: (value: string) => void;
  handleSendMessage: () => void;
  isLoading?: boolean;
}

const ChatBar: React.FC<ChatBarProps> = ({
  inputValue,
  setInputValue,
  handleSendMessage,
  isLoading
}) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && inputValue.trim() && !isLoading) {
      handleSendMessage();
    }
  };

  return (
    <ChatBarContainer>
      <Input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Type your message..."
        disabled={isLoading}
      />
      <SendButton 
        onClick={handleSendMessage} 
        disabled={!inputValue.trim() || isLoading}
      >
        {isLoading ? <LoadingOutlined /> : <SendOutlined />}
      </SendButton>
    </ChatBarContainer>
  );
};

export default ChatBar;
