import {
  getFunctions,
  httpsCallable,
} from "firebase/functions";
import { ProjectGuidePhase, ProjectGuideState } from "../types/types";
import { functions } from "../firebaseApp";
import { doc, getFirestore, updateDoc } from "firebase/firestore";
import { ChatCompletionMessageParam } from "openai/resources/chat/completions";

type SubmitProjectIdeaRequest = {
  courseId: string;
  projectId: string;
  projectIdea: string;
};

type SubmitProjectIdeaResponse = {
  newPhase: ProjectGuidePhase;
};

export async function submitProjectIdea(
  courseId: string,
  projectId: string,
  projectIdea: string
): Promise<SubmitProjectIdeaResponse> {
  const submitProjectIdea = httpsCallable<
    SubmitProjectIdeaRequest,
    SubmitProjectIdeaResponse
  >(functions, "submitProjectIdea");
  const response = await submitProjectIdea({ 
    courseId,
    projectId,
    projectIdea
  });
  return response.data;
}

export async function updateProjectName(
  userId: string,
  courseId: string,
  projectId: string,
  name: string
) {
  const docRef = doc(getFirestore(), `finalProjects/${courseId}/users/${userId}/projects/${projectId}`);
  await updateDoc(docRef, {
    name
  });
}

export const startProjectChat = async (
  courseId: string,
  projectId: string,
  message: string
): Promise<{ response: string }> => {
  try {
    const startProjectChatFn = httpsCallable(functions, 'startProjectChat');
    const result = await startProjectChatFn({ courseId, projectId, message });
    return result.data as { response: string };
  } catch (error) {
    console.error('Error starting project chat:', error);
    throw error;
  }
};

export const continueProjectChat = async (
  courseId: string,
  projectId: string,
  message: string
): Promise<{ response: string }> => {
  try {
    const continueProjectChatFn = httpsCallable(functions, 'continueProjectChat');
    const result = await continueProjectChatFn({ courseId, projectId, message });
    return result.data as { response: string };
  } catch (error) {
    console.error('Error continuing project chat:', error);
    throw error;
  }
};

export const startProject = async (courseId: string, projectId: string, startType: string) => {
  const startProjectFunction = httpsCallable(functions, 'startProject');
  const result = await startProjectFunction({ courseId, projectId, startType });
  return result.data as { response: string };
};

export async function deleteProject(
  courseId: string,
  projectId: string
): Promise<{ success: boolean }> {
  const deleteProjectFn = httpsCallable<
    { courseId: string; projectId: string },
    { success: boolean }
  >(functions, "deleteProject");
  
  const response = await deleteProjectFn({ courseId, projectId });
  return response.data;
}

// Assuming conversationPrompt, previousMessages, and message are defined somewhere in your code
const conversationPrompt = "";
const previousMessages = [];
const message = "";

const messages: ChatCompletionMessageParam[] = [
  { role: "system", content: "You are a helpful assistant." },
  { role: "system", content: conversationPrompt },
  ...previousMessages.map(msg => ({
    role: msg.role as "system" | "user" | "assistant",
    content: msg.content
  })),
  { role: "user", content: message }
];
