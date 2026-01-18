import { useState } from "react";
import styled from "styled-components";
import Header from "./components/Header";
import SidePanel from "./components/SidePanel";
import FinalProjectWindow from "./components/FinalProjectWindow";
import { useIsMobile } from "./utils/general";

const PortalOuter = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: white;
`;

const MainContainer = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const FinalProjectPortal = () => {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const isMobile = useIsMobile();

  const handleNewChat = () => {
    setMessages([]);
  };

  return (
    <PortalOuter>
      {!isMobile && <Header />}
      <MainContainer>
        {!isMobile && <SidePanel onNewChat={handleNewChat} />}
        <MainContent>
          <FinalProjectWindow onNewChat={handleNewChat} />
        </MainContent>
      </MainContainer>
    </PortalOuter>
  );
};

export default FinalProjectPortal;
