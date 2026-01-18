import { useContext, useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FinalProjectContext } from "../contexts/FinalProjectContext";
import { useCourseId } from "../hooks/useUrlParams";
import styled from "styled-components";
import StartPage from "./StartPage";
import ChatInterface from "./ChatInterface";
import { startProject, continueProjectChat } from "../api/api";
import { message as antMessage } from "antd";
import { httpsCallable } from "firebase/functions";
import { functions } from "../firebaseApp";
import { useIsMobile } from "../utils/general";
import MobileLayout from "./MobileLayout";
import { ProjectGuidePhase } from "../types/types";

const ContentPanel = styled.div`
  flex: 1;
  overflow: hidden;
  padding: 20px;
`;

const MobileContentPanel = styled.div`
  flex: 1;
  overflow: hidden;
  height: 100%;
`;

const GPTContainer = styled.div`
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  position: relative;
  padding-top: 10px; /* Added padding to make more room for the environment badge */
`;

// Show current mode in top-left, just like ChatGPT
const ModeIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  color: #666;
  font-size: 13px;
  position: absolute;
  top: 12px;
  left: 12px;
  background: #f5f5f5; /* Match container background */
  z-index: 1;

  strong {
    font-weight: 500;
  }
`;
const EnvironmentBadge = styled.div<{ environment: string }>`
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 6px 12px;
  border-radius: 16px;
  font-weight: 600;
  font-size: 14px;
  color: white;
  background-color: ${props => {
    switch(props.environment) {
      case 'GRAPHICS': return '#4CAF50'; // Green
      case 'CONSOLE': return '#2196F3'; // Blue
      case 'VS_CODE': return '#9C27B0'; // Purple
      default: return '#757575'; // Gray
    }
  }};
  z-index: 10;
`;
// Made sure the chat container doesn't overlap with the mode indicator
const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-top: 40px; /* Make room for mode indicator */
  overflow-y: auto;
`;

interface FinalProjectWindowProps {
  onNewChat: () => void;
}

const FinalProjectWindow: React.FC<FinalProjectWindowProps> = ({ onNewChat }) => {
  const navigate = useNavigate();
  const courseId = useCourseId();
  const { projects, createProjectAndNavigate } = useContext(FinalProjectContext);
  const projectId = useParams<{ proposalId: string }>().proposalId;
  // Store messages from Firestore and maintain pending messages that haven't been synced yet
  const [messages, setMessages] = useState<Array<{ role: string; content: string; id?: string }>>([]);
  // Keep track of pending messages that have been sent but not yet synced with Firestore
  const [pendingMessages, setPendingMessages] = useState<Array<{ role: string; content: string; id?: string }>>([]);
  // Track when the last message was sent to help manage loading state
  const lastMessageSentAt = useRef<number>(0);
  // Flag to prevent loading messages from Firestore while we're sending a new message
  const isSendingMessage = useRef(false);
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const isMobile = useIsMobile();
  
  // Add a cleanup effect to ensure loading state doesn't get stuck
  useEffect(() => {
    // If loading has been on for more than 30 seconds, turn it off
    // This prevents the typing indicator from getting stuck indefinitely
    if (isLoading) {
      const loadingTimeout = setTimeout(() => {
        const timeElapsed = Date.now() - lastMessageSentAt.current;
        if (timeElapsed > 30000) { // 30 seconds
          console.log('Loading state timed out after 30 seconds');
          setIsLoading(false);
        }
      }, 30000);
      
      return () => clearTimeout(loadingTimeout);
    }
  }, [isLoading]);

  useEffect(() => {
    // Only update messages from Firestore if we're not in the middle of sending a message
    if (projects && projects[projectId] && projects[projectId].messages) {
      console.log('Loading messages from Firestore');
      
      // Merge Firestore messages with any pending messages
      const firestoreMessages = projects[projectId].messages;
      
      // Check if our pending messages are already in Firestore
      if (pendingMessages.length > 0) {
        // Filter out pending messages that are already in Firestore
        const newPendingMessages = pendingMessages.filter(pendingMsg => {
          // Check if this pending message is already in Firestore messages
          return !firestoreMessages.some(firestoreMsg => 
            firestoreMsg.role === pendingMsg.role && 
            firestoreMsg.content === pendingMsg.content
          );
        });
        
        // Update pending messages state
        if (newPendingMessages.length !== pendingMessages.length) {
          setPendingMessages(newPendingMessages);
        }
        
        // Combine Firestore messages with any remaining pending messages
        setMessages([...firestoreMessages, ...newPendingMessages]);
      } else {
        // No pending messages, just use Firestore messages
        setMessages(firestoreMessages);
      }
      
      // If we were loading and the last message is from the assistant, turn off loading
      // This helps ensure the loading indicator disappears when messages sync from Firestore
      if (isLoading && firestoreMessages.length > 0 && 
          firestoreMessages[firestoreMessages.length - 1].role === 'assistant') {
        setIsLoading(false);
      }
    }
  }, [projects, projectId, pendingMessages, isLoading]);

  
  const ensureProjectExists = async () => {
    if (!projectId) {
      try {
        const newProjectId = await createProjectAndNavigate();
        
        
        return newProjectId;
      } catch (error) {
        console.error("Error creating new project:", error);
        antMessage.destroy();
        antMessage.error('Failed to create a new project. Please try again.');
        return null;
      }
    }
    return projectId;
  };
  
  // Check for project ID on component mount
  useEffect(() => {
    ensureProjectExists();
  }, []);
  const handleStartProject = async (text: string) => {
    try {
      setIsLoading(true);
      // Record when we started loading
      lastMessageSentAt.current = Date.now();
      
      console.log('Starting project with:', { courseId, projectId, text });
      const { response } = await startProject(courseId, projectId, text);
      console.log(`Started project with response: ${response.substring(0, 50)}...`);
      
      // Update messages with the response
      setMessages([
        { role: "user", content: text },
        { role: "assistant", content: response }
      ]);
      
      // Explicitly set loading to false immediately after updating messages
      setIsLoading(false);
    } catch (error) {
      console.error("Error starting project:", error);
      antMessage.error('Failed to start project. Please try again.');
      setIsLoading(false); // Make sure to reset loading state on error
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;
    
    try {
      // Save the current input and clear the input field immediately
      const currentInput = inputValue.trim();
      setInputValue("");
      
      // Set loading state and record when we started loading
      setIsLoading(true);
      lastMessageSentAt.current = Date.now();
      
      // Ensure project exists
      const currentProjectId = await ensureProjectExists();
      if (!currentProjectId) {
        antMessage.error('Unable to create or find a project ID. Please try again.');
        setIsLoading(false);
        return;
      }
      
      // Create a permanent user message (not temporary)
      const userMessage = { role: "user", content: currentInput };
      
      // Add the user message to pending messages
      setPendingMessages(prevPending => [...prevPending, userMessage]);
      
      // Add the user message directly to the state as well
      setMessages(prevMessages => [...prevMessages, userMessage]);
      
      // Make the API call
      console.log(`Sending message to API: ${currentInput}`);
      const { response } = await continueProjectChat(courseId, projectId, currentInput);
      console.log(`Received response from API: ${response.substring(0, 50)}...`);
      
      // Create the assistant message
      const assistantMessage = { role: "assistant", content: response };
      
      // Add the assistant message to pending messages
      setPendingMessages(prevPending => [...prevPending, assistantMessage]);
      
      // Add the assistant message directly to the state as well
      setMessages(prevMessages => [...prevMessages, assistantMessage]);
      
      // Explicitly set loading to false immediately after updating messages
      // This ensures the loading indicator is removed right after the response is shown
      setIsLoading(false);
    } catch (error) {
      console.error("Error sending message:", error);
      antMessage.error('Failed to send message. Please try again.');
      setIsLoading(false); // Make sure to reset loading state on error
    }
  };

  // if (!projects || !projects[projectId]) return <>Unknown Project {projectId}</>;

  const isStarted = projects?.[projectId]?.started ?? false;
  const currentMode = projects?.[projectId]?.mode ?? 'PLANNING';
  const currentEnvironment = projects?.[projectId]?.environment; 

  // Updated the mode names to be more descriptive and less robotic
  const getModeLabel = (mode: string): string => {
    switch (mode) {
      case 'BRAINSTORMING':
        return 'Brainstorming';
      case 'PLANNING':
        return 'Planning';
      case 'EXECUTING':
        return 'Executing';
      default:
        return 'Planning';
    }
  };



  // For mobile view, show a simplified layout with just the hamburger menu and chat
  if (isMobile) {
    return (
      <MobileLayout 
        projectGuideState={{ phase: ProjectGuidePhase.PROJECT_CONVERSATION }}
        projectName={projects?.[projectId]?.name || 'New Project'}
        environment={currentEnvironment}
        mode={getModeLabel(currentMode)}
        onNewChat={onNewChat}
      >
        {!isStarted ? (
          <StartPage onBoxClick={handleStartProject} isMobile={isMobile} />

        ) : (
          <ChatInterface
            messages={messages}
            inputValue={inputValue}
            setInputValue={setInputValue}
            handleSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        )}
      </MobileLayout>
    );
  }
  
  // For desktop view, use the original layout
  return (
    <ContentPanel>
      <GPTContainer>
        {!isStarted ? (
          <StartPage onBoxClick={handleStartProject} />
        ) : (
          <>
            {/* Environment badge at the top right */}
            <EnvironmentBadge environment={currentEnvironment || 'UNDECIDED'}>
              {currentEnvironment || 'UNDECIDED'}
            </EnvironmentBadge>
            <ModeIndicator>
              <span>Current Mode:</span>
              <strong>{getModeLabel(currentMode)}</strong>
            </ModeIndicator>
            <ChatContainer>
              <ChatInterface
                messages={messages}
                inputValue={inputValue}
                setInputValue={setInputValue}
                handleSendMessage={handleSendMessage}
                isLoading={isLoading}
              />
            </ChatContainer>
          </>
        )}
      </GPTContainer>
    </ContentPanel>
  );
};

export default FinalProjectWindow;
