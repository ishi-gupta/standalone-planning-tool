import * as functions from "firebase-functions";
import { OpenAI } from "openai";
import { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import * as admin from "firebase-admin";
import { error } from "firebase-functions/logger";

// Initialize Firebase Admin
admin.initializeApp();

// Export other course-related constants
export const timeLimit = "10 to 15 hour";


/**
 * Defines the following api functions:
 * firebase deploy --only functions:getProjectGuide 
 * firebase deploy --only functions:onProjectIdeaSubmit
 * firebase deploy --only functions:getQuestionAboutProject
 * 
 * Depricated:
 * firebase deploy --only functions:toggleGuideStepCompletion
 */

// Renamed modes to match what they actually do
// - BRAINSTORMING: When we're helping figure out what to build
// - PLANNING: When we're breaking down the project into steps
// - EXECUTING: When we're writing actual code
enum AssistantMode {
  BRAINSTORMING = "BRAINSTORMING",
  PLANNING = "PLANNING",
  EXECUTING = "EXECUTING"
}

// Define project environments
enum ProjectEnvironment {
  GRAPHICS = "GRAPHICS",
  CONSOLE = "CONSOLE",
  VS_CODE = "VS_CODE",
  UNDECIDED = "UNDECIDED" // Default state before selection
}

// Made the descriptions more natural and focused on helping students
const AssistantModeDescriptions = {
  [AssistantMode.BRAINSTORMING]: "helping student explore and generate project ideas",
  [AssistantMode.PLANNING]: "helping student plan and structure their project",
  [AssistantMode.EXECUTING]: "helping student implement and debug their code"
};

// TODO: Mode switching isn't working yet - need to hook this up
// Right now it stays in whatever mode it started in
import { BaseSystemPrompt } from './prompts/base';
import { BrainstormingPrompt } from './prompts/brainstorming';
// PLANNING PROMPTS
import { PlanningUndecidedPrompt } from './prompts/planning-undecided';
import { PlanningGraphicsPrompt } from './prompts/planning-graphics';
import { PlanningConsolePrompt } from './prompts/planning-console';
import { PlanningVSCodePrompt } from './prompts/planning-vscode';
// EXECUTING PROMPTS
import { ExecutingGraphicsPrompt } from './prompts/executing-graphics';
import { ExecutingConsolePrompt } from './prompts/executing-console';
import { ExecutingVSCodePrompt } from './prompts/executing-vscode';
import { ExecutingUndecidedPrompt } from './prompts/executing-undecided';

/**
 * Get the appropriate prompt based on mode and environment
 */
const getSystemPrompt = (mode: AssistantMode, environment: ProjectEnvironment = ProjectEnvironment.UNDECIDED): string => {
  let modeSpecificPrompt = "";

  // Select the appropriate prompt based on mode and environment
  if (mode === AssistantMode.BRAINSTORMING) {
    // Brainstorming mode only has one prompt regardless of environment
    modeSpecificPrompt = BrainstormingPrompt;
  } else if (mode === AssistantMode.PLANNING) {
    // Planning mode has environment-specific prompts
    if (environment === ProjectEnvironment.UNDECIDED) {
      modeSpecificPrompt = PlanningUndecidedPrompt;
    } else if (environment === ProjectEnvironment.GRAPHICS) {
      modeSpecificPrompt = PlanningGraphicsPrompt;
    } else if (environment === ProjectEnvironment.CONSOLE) {
      modeSpecificPrompt = PlanningConsolePrompt;
    } else if (environment === ProjectEnvironment.VS_CODE) {
      modeSpecificPrompt = PlanningVSCodePrompt;
    }
  } else if (mode === AssistantMode.EXECUTING) {
    // Executing mode has environment-specific prompts
    if (environment === ProjectEnvironment.GRAPHICS) {
      modeSpecificPrompt = ExecutingGraphicsPrompt;
    } else if (environment === ProjectEnvironment.CONSOLE) {
      modeSpecificPrompt = ExecutingConsolePrompt;
    } else if (environment === ProjectEnvironment.VS_CODE) {
      modeSpecificPrompt = ExecutingVSCodePrompt;
    } else if (environment === ProjectEnvironment.UNDECIDED) {
      modeSpecificPrompt = ExecutingUndecidedPrompt;
    }
  }
  
  // Combine the base prompt with the mode-specific instructions
  return `${BaseSystemPrompt}

Current Focus: ${AssistantModeDescriptions[mode]}
${modeSpecificPrompt}`;
};

enum ProjectGuidePhase {
    "INITIAL_CHECK",
    "BRAINSTORMING",
    "GET_PROJECT_IDEA_FROM_USER",
    "ENVISION",
    "GET_SCOPE_DECISION_FROM_USER",
    "PROJECT_CONVERSATION",
    "SHOW_PROJECT_GUIDE",

}

type QuestionAndAnswer = {
    question: string;
    answer?: string;
};

type GuideStepResource = {
    title: string;
    url: string;
};

type JargonTerm = {
    term: string;
    definition: string;
};

type GuideStep = {
    step: number;
    title: string;
    description: string;
    courseResources: GuideStepResource[];
    completed: boolean;
    jargon: JargonTerm[];
};

type FeasabilityFeedback = {
    feasible: boolean;
    feedback: string;
    alternativeideas: string[];
    name?: string;
};

type ProjectGuideState = {
    phase: ProjectGuidePhase;
    projectIdea?: string;
    questions?: QuestionAndAnswer[];
    guide?: GuideStep[];
    feasability?: FeasabilityFeedback;
    name?: string;
    InitialIdea?: boolean;
    hasStartedChat?: boolean;
};

// OpenAI API Key from environment variables
// Set this in .env file or Firebase environment config
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";

if (!OPENAI_API_KEY) {
  console.error("WARNING: OPENAI_API_KEY not set in environment variables!");
}

// Change the model to GPT-4
const MODEL = "gpt-4o";
console.log("Using model:", MODEL); // should be 'gpt-4o'


// // Add response caching
// const responseCache = new Map<string, string>();
// const CACHE_TTL = 1000 * 60 * 60; // 1 hour

const _getGptCompletionText = async (messages: ChatCompletionMessageParam[], openai: OpenAI, model: string = MODEL) => {
  try {
    const completion = await openai.chat.completions.create({
      model: model,
      messages
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No content in GPT response");
    }
    return content;
  } catch (error) {
    console.error("Error in GPT completion:", error);
    throw error;
  }
};

const _updateProjectGuideDoc = async (
    courseId: string,
    uid: string,
    projectId: string,
    update: Partial<ProjectGuideState>
) => {
    const doc = admin
        .firestore()
        .doc(`/finalProjects/${courseId}/users/${uid}/projects/${projectId}`);

    return doc.set(update, { merge: true });
};

const _shouldGenerateProjectName = async (messages: ChatCompletionMessageParam[], openai: OpenAI): Promise<boolean> => {
  const checkMessages: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: "You are a helpful assistant that determines if there is enough context to generate a meaningful project name. Respond with ONLY 'yes' or 'no'. Consider: Is the project direction clear? Are there specific implementation details? Has the conversation revealed the core purpose?"
    },
    ...messages,
    {
      role: "user",
      content: "Based on the conversation above, is there enough context to generate a meaningful project name?"
    }
  ];

  const response = await _getGptCompletionText(checkMessages, openai);
  return response.toLowerCase().trim() === 'yes';
};

const _generateProjectName = async (messages: ChatCompletionMessageParam[], openai: OpenAI): Promise<string> => {
  const namingMessages: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: `You are a helpful assistant that generates project names. Follow these rules:
1. If the user mentions a specific project name (like "Tetris", "Weather App"), keep that name
2. If the project type is clear (like "calculator", "todo list"), use that as the name
3. Only add descriptive words if they add clarity (like "Space Shooter Game", "Recipe Finder App")
4. Keep names simple and recognizable
5. Don't add unnecessary prefixes like "Py-" or technical terms unless specifically mentioned
6. Return ONLY the name, nothing else
7. Use title case (capitalize main words)`
    },
    ...messages,
    {
      role: "user",
      content: "Based on our conversation, what would be a clear and simple name for this project?"
    }
  ];

  const projectName = await _getGptCompletionText(namingMessages, openai);
  return projectName.trim();
};

// const _determineAssistantMode = async (messages: ChatCompletionMessageParam[], openai: OpenAI): Promise<{ 
//   suggestedMode: AssistantMode | null;
//   reason: string | null;
// }> => {
//   const modeMessages: ChatCompletionMessageParam[] = [
//     {
//       role: "system",
//       content: `You are a teaching assistant that determines how best to help a student. Based on their conversation, determine if we should switch modes.

// Current modes:
// BRAINSTORMING: Student needs help finding or brainstorming project ideas
// PLANNING: Student has an idea and needs help developing or implementing it
// EXECUTING: Student is stuck on a specific problem or challenge

// If you think we should switch modes, respond in this format:
// SWITCH:MODE:REASON
// Example: "SWITCH:EXECUTING:Student is encountering errors and needs debugging help"

// If we should stay in current mode, respond with:
// STAY`
//     },
//     ...messages.slice(-3) // Only look at last 3 messages for efficiency
//   ];

//   const result = await _getGptCompletionText(modeMessages, openai);
//   const trimmed = result.trim();
  
//   if (trimmed === 'STAY') {
//     return { suggestedMode: null, reason: null };
//   }

//   if (trimmed.startsWith('SWITCH:')) {
//     const [_, mode, ...reasonParts] = trimmed.split(':');
//     return { 
//       suggestedMode: mode as AssistantMode,
//       reason: reasonParts.join(':')
//     };
//   }

//   return { suggestedMode: null, reason: null };
// };

// const _checkAndUpdateMode = async (
//   doc: admin.firestore.DocumentReference,
//   messages: ChatCompletionMessageParam[],
//   currentMode: AssistantMode,
//   openai: OpenAI
// ): Promise<void> => {
//   try {
//     const { suggestedMode, reason } = await _determineAssistantMode(messages, openai);
//     if (suggestedMode !== null) {
//       await doc.update({ 
//         suggestedMode,
//         suggestedModeReason: reason,
//         suggestedModeAt: admin.firestore.FieldValue.serverTimestamp()
//       });
//     }
//   } catch (error) {
//     console.error("Background mode check failed:", error);
//     // Don't throw - this is a background task
//   }
// };

// Helper to update project mode in Firestore
const updateProjectMode = async (courseId: string, projectId: string, newMode: AssistantMode, uid: string) => {
  if (!uid) throw new Error('User ID is required')
  const projectRef = admin.firestore()
    .collection("finalProjects")
    .doc(courseId)
    .collection("users")
    .doc(uid)
    .collection("projects")
    .doc(projectId);

  await projectRef.update({ mode: newMode });
};

// Helper to update project environment in Firestore
const updateProjectEnvironment = async (courseId: string, projectId: string, newEnvironment: ProjectEnvironment, uid: string) => {
  if (!uid) throw new Error('User ID is required')
  const projectRef = admin.firestore()
    .collection("finalProjects")
    .doc(courseId)
    .collection("users")
    .doc(uid)
    .collection("projects")
    .doc(projectId);

  await projectRef.update({ environment: newEnvironment });
};

// Ask GPT to determine if we should switch modes
const detectModeWithGPT = async (messages: Array<any>, openai: OpenAI): Promise<AssistantMode | null> => {
  const recentMessages = messages.slice(-3);
  
  const modeDetectionPrompt: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: `You are a mode detector for a programming teaching assistant. Based on the conversation, determine if we should switch modes.
Current modes are:
- BRAINSTORMING: When helping explore and generate project ideas
- PLANNING: When helping plan and structure the project
- EXECUTING: When helping implement and debug code

Respond with ONLY the mode name if we should switch, or "NO_CHANGE" if we should stay in current mode.`
    },
    {
      role: "user",
      content: `Here are the last 3 messages. What mode should we be in?\n\n${recentMessages.map(m => `${m.role}: ${m.content}`).join('\n')}`
    }
  ];

  try {
    const response = await _getGptCompletionText(modeDetectionPrompt, openai);
    const suggestedMode = response.trim().toUpperCase();
    
    if (suggestedMode === "NO_CHANGE") {
      return null;
    }
    
    if (Object.values(AssistantMode).includes(suggestedMode as AssistantMode)) {
      return suggestedMode as AssistantMode;
    }
    
    return null;
  } catch (error) {
    console.error("Error detecting mode:", error);
    return null;
  }
};

// Background mode check function
const checkAndUpdateModeAsync = async (courseId: string, projectId: string, messages: Array<any>, openai: OpenAI, uid: string) => {
  try {
    console.log(`Starting mode check for project ${projectId} with uid ${uid}`);
    
    console.log('Detecting if mode should change...');
    const newMode = await detectModeWithGPT(messages, openai);
    console.log(`Detected mode: ${newMode || 'No change needed'}`);
    
    if (newMode) {
      console.log(`Updating project mode to ${newMode}`);
      await updateProjectMode(courseId, projectId, newMode, uid);
      console.log('Mode updated successfully');
    } else {
      console.log('No mode change needed');
    }
  } catch (error) {
    console.error("Background mode check failed:", error);
  }
};

// Ask GPT to determine if an environment has been decided
const detectEnvironmentWithGPT = async (messages: Array<any>, openai: OpenAI): Promise<ProjectEnvironment | null> => {
  // Get the most recent messages for context
  const recentMessages = messages.slice(-8); // Use more messages for better context
  
  const environmentDetectionPrompt: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: `You are an environment detector for a programming teaching assistant. Based on the conversation, determine if a project environment has been EXPLICITLY decided or mentioned by the student.

Available environments are:
- GRAPHICS: For visual or game-based projects using the Code in Place graphics library
- CONSOLE: For text-based tools, games, or logic apps using input() and print()
- VS_CODE: For students working independently with external libraries
- UNDECIDED: If no clear environment has been chosen yet

RULES FOR DETECTION:
1. Select an environment if the student has EXPLICITLY mentioned or agreed to it
2. Accept direct statements like "I am using Graphics" or "I think I am in the graphics IDE"
3. Also accept clear exchanges where the assistant suggests an environment AND the student confirms it
4. If the student mentions keywords strongly associated with an environment (e.g., "canvas", "drawing" for Graphics; "print", "input" for Console; "external libraries" for VS_CODE), consider that as evidence
5. If there's significant doubt, respond with "UNDECIDED"

Examples of VALID confirmation:
- Assistant: "Would you like to use the Graphics environment for this?" Student: "Yes, that sounds good"
- Student: "I want to use the Console environment"
- Student: "I think I am in the graphics IDE"
- Student: "I'm trying to make a game with the graphics library"

Respond with ONLY the environment name if one has been explicitly mentioned or confirmed, or "UNDECIDED" if not clear.`
    },
    {
      role: "user",
      content: `Here are the recent messages. What environment should the project use?\n\n${recentMessages.map(m => `${m.role}: ${m.content}`).join('\n')}`
    }
  ];

  try {
    const response = await _getGptCompletionText(environmentDetectionPrompt, openai);
    console.log("Environment detection raw response:", response);
    
    // Handle different formats of responses
    let suggestedEnvironment = response.trim().toUpperCase();
    
    // Check for environment names within the response
    if (suggestedEnvironment.includes("GRAPHICS")) {
      console.log("Detected GRAPHICS environment from response");
      return ProjectEnvironment.GRAPHICS;
    } else if (suggestedEnvironment.includes("CONSOLE")) {
      console.log("Detected CONSOLE environment from response");
      return ProjectEnvironment.CONSOLE;
    } else if (suggestedEnvironment.includes("VS_CODE") || suggestedEnvironment.includes("VSCODE") || suggestedEnvironment.includes("VS CODE")) {
      console.log("Detected VS_CODE environment from response");
      return ProjectEnvironment.VS_CODE;
    } else if (suggestedEnvironment === "UNDECIDED") {
      console.log("Environment remains UNDECIDED");
      return null;
    }
    
    // If we get here, try the original exact match approach
    if (Object.values(ProjectEnvironment).includes(suggestedEnvironment as ProjectEnvironment)) {
      console.log("Detected environment through exact match:", suggestedEnvironment);
      return suggestedEnvironment as ProjectEnvironment;
    }
    
    console.log("No environment detected, remaining UNDECIDED");
    return null;
  } catch (error) {
    console.error("Error detecting environment:", error);
    return null;
  }
};

// Background environment check function
const checkAndUpdateEnvironmentAsync = async (courseId: string, projectId: string, messages: Array<any>, openai: OpenAI, uid: string) => {
  try {
    const newEnvironment = await detectEnvironmentWithGPT(messages, openai);
    if (newEnvironment) {
      await updateProjectEnvironment(courseId, projectId, newEnvironment, uid);
    }
  } catch (error) {
    console.error("Background environment check failed:", error);
  }
};

// Background name check function
const checkAndUpdateNameAsync = async (courseId: string, projectId: string, messages: Array<any>, openai: OpenAI, uid: string) => {
  try {
    console.log(`Starting name check for project ${projectId} with uid ${uid}`);
    const projectRef = admin.firestore()
      .collection("finalProjects")
      .doc(courseId)
      .collection("users")
      .doc(uid)
      .collection("projects")
      .doc(projectId);

    const projectDoc = await projectRef.get();
    if (!projectDoc.exists) {
      console.log(`Project ${projectId} does not exist, skipping name check`);
      return;
    }

    const project = projectDoc.data();
    console.log(`Current project name: ${project?.name}`);
    if (project?.name && project.name !== "New Project") {
      console.log(`Project already has a custom name: ${project.name}, skipping name generation`);
      return; // Skip if project already has a non-default name
    }

    console.log('Checking if we should generate a name...');
    const shouldGenerateName = await _shouldGenerateProjectName(messages, openai);
    console.log(`Should generate name? ${shouldGenerateName}`);
    if (!shouldGenerateName) return;

    console.log('Generating project name...');
    const projectName = await _generateProjectName(messages, openai);
    console.log(`Generated name: ${projectName}`);
    
    // Update both the project doc and the guide doc
    await Promise.all([
      projectRef.update({ name: projectName }),
      _updateProjectGuideDoc(courseId, uid, projectId, { name: projectName })
    ]);

    console.log("Generated and updated project name:", projectName);
  } catch (error) {
    console.error("Background name check failed:", error);
    // Don't throw - this is a background task
  }
};

export const continueProjectChat = functions.https.onCall(async (data: any, context) => {
  try {
    const openai = new OpenAI({
      apiKey: OPENAI_API_KEY
    });

    // WARNING: Remove "testUser" for real deployment!!!
    const uid = context.auth?.uid || "testUser";
    if (!uid) {
      // The user is not authenticated! Return.
      return {};
    }
    
    const { courseId, projectId, message } = data;
    
    const projectRef = admin.firestore()
      .collection("finalProjects")
      .doc(courseId)
      .collection("users")
      .doc(uid)
      .collection("projects")
      .doc(projectId);

    const projectDoc = await projectRef.get();
    if (!projectDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Project not found');
    }

    const project = projectDoc.data();
    const messages = project?.messages || [];
    const mode = (project?.mode || "PLANNING") as AssistantMode;
    const environment = (project?.environment || ProjectEnvironment.UNDECIDED) as ProjectEnvironment;

    // Initialize allMessages with existing messages
    const allMessages: ChatCompletionMessageParam[] = messages as ChatCompletionMessageParam[];
    
    // Add user message to the conversation
    allMessages.push({ role: "user", content: message } as ChatCompletionMessageParam);
    
    // Check for environment on every message in both Planning and Executing modes when environment is Undecided
    // For MVP, we're making this aggressive to ensure it works
    let detectedEnvironment = null;
    if ((mode === AssistantMode.PLANNING || mode === AssistantMode.EXECUTING) && environment === ProjectEnvironment.UNDECIDED) {
      console.log("Checking for environment update in " + mode + " mode");
      
      try {
        detectedEnvironment = await detectEnvironmentWithGPT(allMessages, openai);
        if (detectedEnvironment) {
          console.log("Environment detected:", detectedEnvironment);
          await updateProjectEnvironment(courseId, projectId, detectedEnvironment, uid);
          console.log("Environment updated in database");
        } else {
          console.log("No environment detected yet");
        }
      } catch (err) {
        console.error("Environment check failed:", err);
      }
    }
    
    // Add system prompt with the current environment (which may have been updated)
    // Use the detected environment if available, otherwise use the current environment
    const currentEnvironment = (detectedEnvironment) ? 
                               detectedEnvironment : environment;
    
    const systemPrompt: ChatCompletionMessageParam = { role: "system", content: getSystemPrompt(mode, currentEnvironment) };
    
    // Replace the system message if it exists, or add it to the beginning
    if (allMessages[0]?.role === "system") {
      allMessages[0] = systemPrompt;
    } else {
      allMessages.unshift(systemPrompt);
    }
    
    // Get response from GPT
    const response = await _getGptCompletionText(allMessages, openai);
    allMessages.push({ role: "assistant", content: response } as ChatCompletionMessageParam);

    // Store messages without system prompt
    await projectRef.update({ 
      messages: allMessages.slice(1),
      lastUpdated: admin.firestore.FieldValue.serverTimestamp()
    });

    // Run mode detection synchronously
    console.log("Starting mode detection...");
    try {
      const newMode = await detectModeWithGPT(allMessages, openai);
      if (newMode) {
        console.log("Mode detected:", newMode);
        // Update mode directly in the project document
        await projectRef.update({ mode: newMode });
        console.log("Mode updated in database");
      } else {
        console.log("No mode change needed");
      }
    } catch (err) {
      console.error("Mode detection failed:", err);
    }
    
    console.log("Starting name detection...");
    try {
      // Get current project data to check name
      const currentProject = await projectRef.get();
      const projectData = currentProject.data();
      
      // Only generate name if it's still the default
      if (projectData?.name && projectData.name !== "New Project") {
        console.log(`Project already has a custom name: ${projectData.name}, skipping name generation`);
      } else {
        const shouldGenerateName = await _shouldGenerateProjectName(allMessages, openai);
        console.log(`Should generate name? ${shouldGenerateName}`);
        
        if (shouldGenerateName) {
          const projectName = await _generateProjectName(allMessages, openai);
          console.log(`Generated name: ${projectName}`);
          
          // Update both the project doc and the guide doc
          await Promise.all([
            projectRef.update({ name: projectName }),
            _updateProjectGuideDoc(courseId, uid, projectId, { name: projectName })
          ]);
          console.log("Name updated in database");
        }
      }
    } catch (err) {
      console.error("Name detection failed:", err);
    }

    return { response };
  } catch (err) {
    console.error("Error in continueProjectChat:", err);
    throw new functions.https.HttpsError(
      'internal',
      err instanceof Error ? err.message : 'An unknown error occurred'
    );
  }
});

export const startProjectChat = functions.https.onCall(
  async (
    data: {
      projectIdea: string;
      courseId: string;
      projectId: string;
      startType: string;
    },
    context
  ) => {
    try {
      const openai = new OpenAI({
        apiKey: OPENAI_API_KEY
      });

      // WARNING: Remove "testUser" for real deployment!!!
      const uid = context.auth?.uid || "testUser";
      if (!uid) {
        // The user is not authenticated! Return.
        return {};
      }

      const mode = AssistantMode.PLANNING; // Default mode

      // Initialize messages with system prompt
      const messages: ChatCompletionMessageParam[] = [
        { role: "system", content: getSystemPrompt(mode) }
      ];

      // Add project idea if provided
      if (data.projectIdea) {
        messages.push({ role: "user", content: data.projectIdea });
      }

      const response = await _getGptCompletionText(messages, openai);

      // Try to generate a name from the initial conversation
      let projectName = null;
      if (data.projectIdea) {
        const shouldGenerateName = await _shouldGenerateProjectName(messages, openai);
        if (shouldGenerateName) {
          projectName = await _generateProjectName(messages, openai);
        }
      }

      // Create project document
      const doc = admin.firestore()
        .collection('finalProjects')
        .doc(data.courseId)
        .collection("users")
        .doc(uid)
        .collection("projects")
        .doc(data.projectId);

      const projectData: any = {
        messages: [
          ...messages.slice(1), // Don't store system prompt
          { role: "assistant", content: response }
        ],
        startedAt: admin.firestore.FieldValue.serverTimestamp(),
        lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
        started: true,
        startType: data.startType,
        mode: mode // Store the current mode
      };

      // Add name if we generated one
      if (projectName) {
        projectData.name = projectName;
        await Promise.all([
          doc.set(projectData),
          _updateProjectGuideDoc(data.courseId, uid, data.projectId, { name: projectName })
        ]);
      } else {
        await doc.set(projectData);
      }

      return { response };
    } catch (error) {
      console.error("Error in startProjectChat:", error);
      throw new functions.https.HttpsError(
        "internal",
        "An error occurred while starting the chat"
      );
    }
  }
);

export const renameProject = functions.https.onCall(
  async (
    data: {
      courseId: string;
      projectId: string;
      newName: string;
    },
    context
  ) => {
    try {
      // Input validation
      if (!data.courseId || !data.projectId || !data.newName) {
        throw new functions.https.HttpsError(
          'invalid-argument',
          'Missing required fields'
        );
      }

      // WARNING: Remove "testUser" for real deployment!!!
      const uid = context.auth?.uid || "testUser";
      if (!uid) {
        // The user is not authenticated! Return.
        return { success: false };
      }

      // Get reference to the project document
      const projectRef = admin.firestore()
        .collection('finalProjects')
        .doc(data.courseId)
        .collection("users")
        .doc(uid)
        .collection("projects")
        .doc(data.projectId);

      // Update the project name
      await projectRef.update({
        name: data.newName
      });

      return { success: true };
    } catch (error: any) {
      console.error('Error in renameProject:', error);
      throw new functions.https.HttpsError(
        'internal',
        error.message || 'Failed to rename project'
      );
    }
  }
);

export const setPrimaryProject = functions.https.onCall(
  async (data: { projectId: string; courseId: string; isPrimary: boolean }, context) => {
    console.log('setPrimaryProject function called with data:', data);
    try {
      if (!data.projectId || !data.courseId) {
        throw new functions.https.HttpsError(
          'invalid-argument',
          'Project ID and course ID are required'
        );
      }

      // WARNING: Remove "testUser" for real deployment!!!
      const uid = context.auth?.uid || "testUser";
      if (!uid) {
        // The user is not authenticated! Return.
        return { success: false };
      }

      const projectRef = admin.firestore()
        .collection('finalProjects')
        .doc(data.courseId)
        .collection("users")
        .doc(uid)
        .collection("projects")
        .doc(data.projectId);

      const projectDoc = await projectRef.get();
      if (!projectDoc.exists) {
        throw new functions.https.HttpsError(
          'not-found',
          'Project not found'
        );
      }

      const project = projectDoc.data();
      const mode = project?.mode || AssistantMode.PLANNING;
      const systemPrompt = getSystemPrompt(mode);

      // Update the messages with the new system prompt
      const messages = project?.messages || [];
      if (messages.length > 0 && messages[0].role === 'system') {
        messages[0].content = systemPrompt;
      } else {
        messages.unshift({ role: 'system', content: systemPrompt });
      }

      await projectRef.update({
        isPrimary: data.isPrimary,
        messages
      });

      return { success: true };
    } catch (error: any) {
      console.error('Error in setPrimaryProject:', error);
      throw new functions.https.HttpsError(
        'internal',
        error.message || 'Failed to set primary project'
      );
    }
  }
);

export const deleteProject = functions.https.onCall(
  async (data: { projectId: string; courseId: string }, context) => {
    console.log('deleteProject function called with data:', data);
    try {
      if (!data.projectId || !data.courseId) {
        throw new functions.https.HttpsError(
          'invalid-argument',
          'Project ID and course ID are required'
        );
      }

      // WARNING: Remove "testUser" for real deployment!!!
      const uid = context.auth?.uid || "testUser";
      if (!uid) {
        // The user is not authenticated! Return.
        return { success: false };
      }

      const projectRef = admin.firestore()
        .collection('finalProjects')
        .doc(data.courseId)
        .collection("users")
        .doc(uid)
        .collection("projects")
        .doc(data.projectId);

      const projectDoc = await projectRef.get();
      if (!projectDoc.exists) {
        throw new functions.https.HttpsError(
          'not-found',
          'Project not found'
        );
      }

      await projectRef.delete();

      return { success: true };
    } catch (error) {
      console.error('Error in deleteProject function:', error);
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          stack: error.stack
        });
      }
      throw new functions.https.HttpsError(
        'internal',
        'Failed to delete project: ' + (error instanceof Error ? error.message : 'Unknown error')
      );
    }
  }
);

export const startProject = functions.https.onCall(
  async (
    data: {
      courseId: string;
      projectId: string;
      startType: string;
      projectIdea?: string;
    },
    context
  ) => {
    try {
      const openai = new OpenAI({
        apiKey: OPENAI_API_KEY
      });

      // WARNING: Remove "testUser" for real deployment!!!
      const uid = context.auth?.uid || "testUser";
      if (!uid) {
        // The user is not authenticated! Return.
        return {};
      }

      // Set initial mode based on which button they clicked
      let initialMode = AssistantMode.PLANNING;  // default fallback
      if (data.startType.includes("need help finding a project idea")) {
        initialMode = AssistantMode.BRAINSTORMING;
      } else if (data.startType.includes("stuck and need help")) {
        initialMode = AssistantMode.EXECUTING;
      }
      // "I have an idea" stays in PLANNING mode

      const projectRef = admin.firestore()
        .collection("finalProjects")
        .doc(data.courseId)
        .collection("users")
        .doc(uid)
        .collection("projects")
        .doc(data.projectId);

      // Generate system prompt with explicit environment parameter
      const systemPrompt = getSystemPrompt(initialMode, ProjectEnvironment.UNDECIDED);
      const messages: ChatCompletionMessageParam[] = [
        { role: "system", content: systemPrompt },
        { role: "user", content: data.startType }
      ];

      const response = await _getGptCompletionText(messages, openai);

      // Attempt to detect environment when starting in executing mode
      let detectedEnvironment = ProjectEnvironment.UNDECIDED;
      if (initialMode === AssistantMode.EXECUTING) {
        try {
          console.log("Attempting to detect environment during project start in executing mode");
          const detectedEnv = await detectEnvironmentWithGPT(messages, openai);
          if (detectedEnv) {
            console.log("Environment detected during project start:", detectedEnv);
            detectedEnvironment = detectedEnv;
          } else {
            console.log("No environment detected during project start, remaining UNDECIDED");
          }
        } catch (err) {
          console.error("Environment detection failed during project start:", err);
        }
      }

      await projectRef.set({
        messages: [
          { role: "user", content: data.startType },
          { role: "assistant", content: response }
        ],
        mode: initialMode,
        environment: detectedEnvironment, // Use detected environment instead of hardcoded UNDECIDED
        started: true,
        name: "New Project",
        lastUpdated: admin.firestore.FieldValue.serverTimestamp()
      });

      return { response };
    } catch (error) {
      console.error("Error in startProject:", error);
      throw new functions.https.HttpsError(
        "internal",
        error instanceof Error ? error.message : "An unknown error occurred"
      );
    }
  }
);

export const updateProjectEnvironmentFn = functions.https.onCall(async (data: any, context) => {
  try {
    if (!data.courseId || !data.projectId || !data.environment) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Missing required fields'
      );
    }

    // WARNING: Remove "testUser" for real deployment!!!
    const uid = context.auth?.uid || "testUser";
    if (!uid) {
      // The user is not authenticated! Return.
      return { success: false };
    }

    await updateProjectEnvironment(data.courseId, data.projectId, data.environment, uid);

    return { success: true, environment: data.environment };
  } catch (error) {
    console.error("Error in updateProjectEnvironment:", error);
    throw new functions.https.HttpsError(
      "internal",
      "An error occurred while updating environment"
    );
  }
});

export const acceptModeChange = functions.https.onCall(
  async (
    data: {
      courseId: string;
      projectId: string;
      newMode: AssistantMode;
    },
    context
  ) => {
    try {
      if (!data.courseId || !data.projectId || !data.newMode) {
        throw new functions.https.HttpsError(
          'invalid-argument',
          'Missing required fields'
        );
      }

      // WARNING: Remove "testUser" for real deployment!!!
      const uid = context.auth?.uid || "testUser";
      if (!uid) {
        // The user is not authenticated! Return.
        return { success: false };
      }

      const doc = admin.firestore()
        .collection('finalProjects')
        .doc(data.courseId)
        .collection("users")
        .doc(uid)
        .collection("projects")
        .doc(data.projectId);

      await doc.update({
        mode: data.newMode,
        suggestedMode: null,
        suggestedModeReason: null,
        suggestedModeAt: null,
        lastModeChange: admin.firestore.FieldValue.serverTimestamp()
      });

      return { success: true };
    } catch (error) {
      console.error("Error in acceptModeChange:", error);
      throw new functions.https.HttpsError(
        "internal",
        "An error occurred while updating mode"
      );
    }
  }
);
