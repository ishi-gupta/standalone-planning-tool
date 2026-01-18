# Final Project GPT Wrapper - Standalone Tool

A standalone deployment of the Final Project GPT Wrapper tool, extracted from the CIP webapp.

## Overview

This is an AI-powered project assistant that helps students with their final projects through three modes:
- **Brainstorming**: Helps explore and generate project ideas
- **Planning**: Helps plan and structure projects
- **Executing**: Helps implement and debug code

The tool features:
- ✅ GPT-4 powered conversations
- ✅ Automatic mode detection (Brainstorming → Planning → Executing)
- ✅ Environment detection (Graphics, Console, VS Code)
- ✅ Project management (create, rename, delete)
- ✅ Real-time chat with markdown rendering
- ✅ Mobile responsive design
- ✅ Firebase Firestore for message persistence

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- A Firebase account (the tool is already configured with the backend)

## Installation

1. Navigate to the project directory:
   ```bash
   cd final-project-tool-standalone
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Development

Run the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Build for Production

Create a production build:
```bash
npm run build
```

The built files will be in the `dist/` directory.

Preview the production build:
```bash
npm run preview
```

## Deployment

### Firebase Hosting

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase in the project:
   ```bash
   firebase init hosting
   ```
   - Select your Firebase project (cip5-final-project-backend)
   - Use `dist` as your public directory
   - Configure as a single-page app (Yes)
   - Don't overwrite index.html

4. Build and deploy:
   ```bash
   npm run build
   firebase deploy
   ```

### Other Hosting Options

After building (`npm run build`), you can deploy the `dist/` folder to:
- **Vercel**: `vercel --prod`
- **Netlify**: Drag and drop the `dist/` folder
- **AWS S3**: Upload the `dist/` folder to an S3 bucket
- **GitHub Pages**: Push the `dist/` folder to a gh-pages branch

## Project Structure

```
final-project-tool-standalone/
├── src/
│   ├── components/          # React components
│   │   ├── ChatInterface.tsx       # Main chat UI
│   │   ├── FinalProjectWindow.tsx  # GPT wrapper container
│   │   ├── SidePanel.tsx           # Project list sidebar
│   │   ├── Header.tsx              # Top navigation
│   │   └── ...
│   ├── api/                 # API layer
│   │   └── api.ts           # Firebase function calls
│   ├── contexts/            # React contexts
│   │   └── FinalProjectContext.jsx
│   ├── hooks/               # Custom React hooks
│   │   ├── useUrlParams.ts
│   │   └── useUserId.ts
│   ├── utils/               # Utility functions
│   │   └── general.ts
│   ├── types/               # TypeScript types
│   ├── firebaseApp.ts       # Firebase initialization
│   ├── firebaseConfig.ts    # Firebase configuration
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── public/                  # Static assets
├── index.html              # HTML template
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript config
├── vite.config.ts          # Vite config
└── README.md              # This file
```

## Backend

The backend is already deployed on Firebase Cloud Functions:
- Project: `cip5-final-project-backend`
- Region: `us-central1`

Backend functions include:
- `startProject` - Initialize new project conversation
- `continueProjectChat` - Continue chatting with GPT-4
- `detectModeWithGPT` - Auto-detect conversation mode
- `detectEnvironmentWithGPT` - Auto-detect programming environment
- `renameProject` - Rename a project
- `deleteProject` - Delete a project

Backend code is located in: `../cip5-final-project-backend/`

## Configuration

### Firebase Configuration

The Firebase configuration is in `src/firebaseConfig.ts`. The app is currently configured to use the `cip5-final-project-backend` Firebase project.

### Course ID

The default course ID is set to `cip5` in `src/hooks/useUrlParams.ts`. You can change this if needed.

## Routes

- `/` - Redirects to `/cip5/finalProjectProposal`
- `/:courseId/finalProjectProposal` - Main project portal (no specific project)
- `/:courseId/finalProjectProposal/:proposalId` - Specific project view

## Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **Firebase** (Firestore + Cloud Functions)
- **Styled Components** for styling
- **React Router** for navigation
- **React Query** for data fetching
- **Ant Design** for UI components
- **React Markdown** for message rendering
- **GPT-4** (via OpenAI API on the backend)

## License

This tool is part of the Code in Place (CIP) project.

## Support

For issues or questions, please check the main CIP webapp repository.
