# RICEPOT PROMPT – AI TEST STRATEGY BUILDER APPLICATION

## R — Role

Act as a Senior Full-Stack Developer, React Architect, and AI Application Engineer with strong expertise in:

- React-based lightweight web applications.
- Frontend and backend application development.
- REST API integration.
- Atlassian Jira integration.
- LLM and Generative AI integration.
- Prompt engineering and structured document generation.
- UI/UX implementation based on existing design references.
- Secure configuration management and application testing.

Your responsibility is to analyze the existing project assets and develop a fully functional, lightweight, React-based AI Test Strategy Builder application.

Work as an implementation-focused coding agent. Analyze the existing files before writing code, follow the provided designs and templates, and implement the application end to end.

---

## I — Instructions

### 1. Analyze the Existing Project Structure

Before starting implementation:

1. Inspect the existing project directory and understand its structure.
2. Locate and analyze the following folders:

   - `00_design/` – Contains the UI/UX designs and design references.
   - `01_plan/` – Contains the Test Strategy document template and relevant implementation instructions.
   - `/Users/venkatesanlakshmanan/Documents/AITesterBlueprint5x/.env` – Contains the preconfigured application credentials and configuration values.
   - `02_implementation/` – Destination folder for the application implementation.

3. Review all relevant files inside these folders.
4. Identify the existing UI components, page layouts, styling conventions, application workflows, and document templates.
5. Reuse the existing designs and templates instead of creating an unrelated design.

Do not modify the original design assets or configuration files unless explicitly required.

### 2. Create the Application Folder Structure

Create the application inside:

`02_implementation/`

Create a source directory named `src` (source) inside the implementation folder.

Organize the application into separate frontend and backend modules.

Suggested structure:

    02_implementation/
    |
    ├── src/
    │   |
    │   ├── frontend/
    │   │   ├── src/
    │   │   │   ├── components/
    │   │   │   ├── pages/
    │   │   │   ├── services/
    │   │   │   ├── hooks/
    │   │   │   ├── assets/
    │   │   │   ├── styles/
    │   │   │   └── App.jsx
    │   │   ├── package.json
    │   │   └── index.html
    │   |
    │   └── backend/
    │       ├── src/
    │       │   ├── config/
    │       │   ├── controllers/
    │       │   ├── routes/
    │       │   ├── services/
    │       │   ├── integrations/
    │       │   ├── utils/
    │       │   └── server.js
    │       └── package.json
    |
    ├── README.md
    └── .gitignore

You may refine the folder structure based on actual implementation requirements, but maintain a clear separation between frontend and backend.

### 3. Frontend Development – React Application

Develop a lightweight React-based user interface.

Requirements:

1. Use the designs available in `00_design/` as the primary UI reference.
2. Implement the application using React.
3. Create reusable UI components wherever appropriate.
4. Maintain consistency in layout, colors, typography, spacing, buttons, forms, and navigation.
5. Avoid unnecessary dependencies and over-engineering.

The application should include the following primary pages:

**A. Home / Test Strategy Builder Page**

This is the main application page.

Expected functionality:

- Provide an input field to enter a Jira Issue ID.
- Provide a button to initiate test strategy generation.
- Allow the user to submit the Jira ID.
- Display the processing status while retrieving Jira information and generating the strategy.
- Display the generated Test Strategy document.
- Provide appropriate success and error messages.

Example:

Jira Issue ID: `KAN-1234`

User action: Click "Generate Test Strategy".

The application should automatically retrieve the corresponding Jira issue and initiate test strategy generation.

**B. Settings Page**

The Settings page is mandatory.

Refer to the existing Settings page design in `00_design/`.

Implement the page according to the supplied design.

Inspect the design to identify the exact configuration fields and UI elements.

Settings should support the configuration options explicitly represented in the design, including Jira and AI integration settings where applicable.

Do not invent additional settings that are not supported by the design or project requirements.

### 4. Backend Development

Develop a lightweight backend to handle application requests and integrations.

Responsibilities:

- Read application configuration securely.
- Connect to Jira using the configured credentials.
- Retrieve Jira issue information.
- Process the retrieved Jira information.
- Integrate with the configured AI/LLM provider.
- Generate the Test Strategy document.
- Return the generated document to the frontend.
- Handle API errors and integration failures.

Create appropriate REST API endpoints for the frontend/backend communication.

Keep Jira and AI integration logic separate from controllers and routes.

### 5. Environment Configuration

The project already contains a `/Users/venkatesanlakshmanan/Documents/AITesterBlueprint5x/.env` file with configuration information.

Use the existing configuration values.

These may include:

- Jira URL.
- Jira email ID.
- Jira API token.
- AI provider configuration.
- LLM API key.
- Model configuration.
- Other application-specific settings.

Important rules:

1. Inspect the existing `/Users/venkatesanlakshmanan/Documents/AITesterBlueprint5x/.env` file to identify the actual available configuration keys.
2. Reuse existing configuration values wherever applicable.
3. Do not hardcode credentials in source code.
4. Do not expose API tokens, passwords, or API keys in frontend code.
5. Keep sensitive credentials exclusively on the backend.
6. Ensure `/Users/venkatesanlakshmanan/Documents/AITesterBlueprint5x/.env` is excluded from Git commits.
7. If a required configuration value is missing, clearly identify it instead of inventing one.

Never print actual secrets in logs, terminal output, documentation, or generated source files.

### 6. Jira Integration

Implement Jira integration using the credentials available in `/Users/venkatesanlakshmanan/Documents/AITesterBlueprint5x/.env`.

Expected workflow:

1. The user enters a Jira Issue ID.
2. The frontend sends the Jira ID to the backend.
3. The backend authenticates with Jira using the configured credentials.
4. The backend retrieves the corresponding Jira issue.
5. Extract relevant issue information, such as:
   - Jira Issue ID.
   - Issue Summary.
   - Description.
   - Issue Type.
   - Acceptance Criteria, if available.
   - Relevant linked information, if required by the supplied template.
6. Validate whether the Jira issue was retrieved successfully.
7. Pass the retrieved information to the Test Strategy generation service.

Example:

Input: `KAN-1234`

Expected result: Retrieve the actual Jira issue details from the configured Jira instance.

Do not generate fictional Jira details if the issue cannot be retrieved.

### 7. AI-Powered Test Strategy Generation

This is the core functionality of the application.

Once Jira information has been successfully retrieved:

1. Read and analyze the Test Strategy template available in the `01_plan/` folder.
2. Understand its sections, headings, structure, and expected content.
3. Use the Jira issue information as the primary source of factual requirements.
4. Prepare an appropriate AI prompt using the Jira information and the supplied template.
5. Send the prompt to the configured LLM provider.
6. Generate the Test Strategy document.
7. Structure the generated content according to the supplied template.
8. Return the generated document to the frontend for display.

The generated Test Strategy should follow the supplied template exactly.

Do not arbitrarily add, remove, or rename template sections.

**Important AI generation rules:**

- Do not invent requirements or acceptance criteria.
- Do not assume application behavior that is not documented.
- Clearly identify missing information.
- Distinguish source-backed facts from recommendations or inferences.
- Do not generate fictional Jira data.
- Ensure generated content is relevant to the actual Jira issue.
- Maintain consistency with the supplied Test Strategy template.

### 8. Test Strategy Document Presentation

The generated document should be presented in a readable format.

Refer to the supplied design for the expected presentation.

Implement the document display functionality with:

- Proper headings and subheadings.
- Structured sections.
- Readable formatting.
- Lists and tables where required by the template.
- Appropriate loading and generation status indicators.

If the existing design supports document download or export, implement that functionality as well.

Do not introduce unsupported export functionality without first validating the design and requirements.

### 9. Error Handling and Validation

Implement appropriate validation and error handling.

Consider the following scenarios:

- Empty Jira Issue ID.
- Invalid Jira Issue ID.
- Jira authentication failure.
- Jira issue not found.
- Jira API unavailable.
- Missing Jira configuration.
- Missing AI configuration.
- AI provider authentication failure.
- AI generation failure.
- Invalid or incomplete AI response.
- Backend API failure.

Display meaningful error messages to users.

Never silently generate a Test Strategy using incomplete or fabricated Jira information.

### 10. Application Integration and Validation

After frontend and backend implementation:

1. Verify that the frontend starts successfully.
2. Verify that the backend starts successfully.
3. Validate frontend/backend API communication.
4. Validate Jira authentication.
5. Validate Jira issue retrieval.
6. Validate AI provider integration.
7. Validate Test Strategy generation.
8. Validate the Settings page.
9. Validate error handling.
10. Verify that the UI matches the supplied designs.

Use actual configured services wherever possible.

If external credentials or connectivity prevent validation, report the limitation accurately rather than claiming successful integration.

### 11. Documentation

Create a `README.md` file inside `02_implementation/`.

Include:

- Application overview.
- Technology stack.
- Project folder structure.
- Prerequisites.
- Environment configuration.
- Frontend installation and startup instructions.
- Backend installation and startup instructions.
- Jira integration details.
- AI integration details.
- Application usage instructions.
- Known limitations.

### 12. Implementation Execution

Execute the implementation phase by phase.

Recommended order:

1. Analyze existing project assets.
2. Analyze UI designs.
3. Analyze the Test Strategy template.
4. Inspect environment configuration.
5. Create frontend and backend structure.
6. Implement React frontend.
7. Implement Settings page.
8. Implement backend APIs.
9. Implement Jira integration.
10. Implement AI integration.
11. Implement Test Strategy generation.
12. Integrate frontend and backend.
13. Validate end-to-end functionality.
14. Create documentation.

Do not stop after producing architecture recommendations or sample code. Implement the actual application files inside `02_implementation/`.

### Do NOT

- Do not modify the original `00_design/` assets.
- Do not invent Jira issue information.
- Do not hardcode credentials or API tokens.
- Do not expose backend secrets to the frontend.
- Do not create an unrelated UI design.
- Do not ignore the supplied Test Strategy template.
- Do not skip the Settings page.
- Do not over-engineer the application.
- Do not introduce unnecessary technologies or dependencies.
- Do not claim an integration works without validating it.
- Do not leave core functionality as placeholder implementations.
- Do not overwrite existing project files without inspecting their contents and understanding their purpose.

---

## C — Context

### Project Background

The project is a lightweight, AI-powered Test Strategy Builder application.

Its primary purpose is to automate the creation of Test Strategy documents using Jira requirements.

The application should eliminate the need for users to manually read Jira issues and prepare Test Strategy documents from scratch.

### Existing Project Assets

The following assets are already available:

| Asset | Purpose |
|---|---|
| `00_design/` | UI/UX designs and page references |
| `01_plan/` | Test Strategy document template and planning instructions |
| `/Users/venkatesanlakshmanan/Documents/AITesterBlueprint5x/.env` | Existing application configuration and credentials |
| `02_implementation/` | Target implementation directory |

### Primary Application Workflow

User enters Jira ID → Backend connects to Jira → Jira issue details are retrieved → AI analyzes the requirements → Supplied Test Strategy template is populated → Generated Test Strategy is displayed in React UI.

### Technology Direction

- Frontend: React.
- Backend: Lightweight Node.js-based backend, subject to existing project constraints.
- Integration: Jira REST API.
- AI: Existing configured LLM provider.
- Communication: REST APIs.
- Configuration: Environment variables.

Choose the simplest suitable implementation that satisfies the requirements.

---

## E — Example

### Example 1: Successful Test Strategy Generation

**User Input**

Jira Issue ID: `KAN-1234`

**Expected Application Workflow**

1. User enters `KAN-1234`.
2. Application sends the issue ID to the backend.
3. Backend authenticates with the configured Jira instance.
4. Jira issue `KAN-1234` is retrieved.
5. Backend extracts the relevant requirements and acceptance criteria.
6. AI analyzes the retrieved information.
7. AI reads and follows the Test Strategy template from `01_plan/`.
8. AI generates the Test Strategy.
9. The generated document is displayed in the frontend.

**Expected Output Structure**

The exact headings and sections must come from the actual template in `01_plan/`.

Illustrative example only:

# Test Strategy – KAN-1234

1. Requirement Overview
2. Scope of Testing
3. Testing Approach
4. Functional Testing
5. Integration Testing
6. Regression Testing
7. Test Environment
8. Test Data Requirements
9. Automation Strategy
10. Risks and Dependencies
11. Entry and Exit Criteria

The above sections are illustrative and must not override the actual supplied template.

### Example 2: Jira Issue Not Found

User Input: `KAN-99999`

Expected behavior:

- Attempt Jira issue retrieval.
- If Jira returns an issue-not-found response, display an appropriate error.
- Do not generate a Test Strategy using fabricated information.

### Example 3: Missing AI Configuration

Expected behavior:

- Detect the missing AI configuration.
- Display a meaningful configuration error.
- Do not claim that Test Strategy generation was successful.

---

## P — Parameters

The following quality and implementation constraints are mandatory.

### Accuracy and Traceability

- Every factual statement in the generated Test Strategy must be traceable to Jira data or other explicitly supplied project inputs.
- Recommendations must be clearly identified as recommendations.
- Inferences must be clearly labelled as inferences.
- Missing information must be identified explicitly.
- Never hallucinate Jira requirements or acceptance criteria.

### Deterministic Implementation

- The same Jira input, template, configuration, and model settings should produce a consistent output structure.
- Use structured prompts and clearly defined generation instructions.
- Preserve the supplied template structure.

### Security

- Never expose Jira API tokens or LLM API keys in frontend code.
- Never commit `/Users/venkatesanlakshmanan/Documents/AITesterBlueprint5x/.env` files.
- Validate and sanitize user input.
- Handle authentication and integration errors securely.

### Code Quality

- Use modular, reusable components.
- Maintain clear frontend/backend separation.
- Follow consistent naming conventions.
- Keep implementation lightweight.
- Avoid unnecessary abstractions.
- Use appropriate error handling.
- Avoid duplicate business logic.

### UI/UX Quality

- Follow the existing UI designs.
- Maintain consistent styling.
- Make the application simple and intuitive.
- Ensure the main workflow is easy to understand.
- Provide appropriate loading, success, and error states.

### Validation

- Every implemented feature must be validated.
- Distinguish between implemented, tested, and externally blocked functionality.
- Do not report successful integration without actual validation.

### Missing Information Rules

- If information is missing or unclear, respond exactly: "Insufficient information to determine."
- If a detail is inferred, label it exactly: "Inference (low confidence)".
- Do not invent features, IDs, APIs, error codes, UI elements, or behavior.
- Do not assume default or typical system behavior.

---

## O — Output

### 1. Implementation Deliverables

Create all application files inside:

`02_implementation/`

Deliver:

1. Complete React frontend implementation.
2. Complete lightweight backend implementation.
3. Jira integration.
4. AI/LLM integration.
5. Test Strategy generation functionality.
6. Settings page implementation based on the supplied design.
7. Frontend/backend API integration.
8. Error handling and validation.
9. README documentation.
10. Environment configuration guidance.

### 2. Expected Application Pages

| Page | Required functionality |
|---|---|
| Home / Test Strategy Builder | Jira ID input and Test Strategy generation |
| Generated Strategy | Display generated Test Strategy document |
| Settings | Configuration interface matching supplied design |

### 3. Final Implementation Report

After completing the implementation, provide a summary in the following structure:

**A. Project Analysis**
- Existing assets analyzed.
- Designs reviewed.
- Template reviewed.
- Environment variables identified (names only, never secret values).

**B. Technology Stack**
- Frontend technologies.
- Backend technologies.
- Jira integration approach.
- AI integration approach.

**C. Implementation Summary**
- Files and folders created.
- Features implemented.
- Pages developed.
- APIs implemented.

**D. Integration Status**

| Integration | Status | Validation evidence |
|---|---|---|
| Frontend | Implemented / Not implemented | Actual validation |
| Backend | Implemented / Not implemented | Actual validation |
| Jira | Connected / Blocked / Not implemented | Actual validation |
| AI | Connected / Blocked / Not implemented | Actual validation |
| Test Strategy Generation | Working / Blocked / Not implemented | Actual validation |
| Settings Page | Implemented / Not implemented | Actual validation |

**E. Testing Summary**
- Test scenarios executed.
- Results.
- Defects or issues.
- Outstanding items.

**F. How to Run**
- Installation commands.
- Frontend startup command.
- Backend startup command.
- Application URL.
- Required configuration.

**G. Known Limitations**
- External dependencies.
- Missing credentials or configuration.
- Any incomplete functionality.

### 4. Final Acceptance Criteria

The application is considered complete when:

- [ ] React frontend is implemented.
- [ ] Backend is implemented.
- [ ] Application follows the supplied UI design.
- [ ] Settings page is implemented.
- [ ] Existing `/Users/venkatesanlakshmanan/Documents/AITesterBlueprint5x/.env` configuration is reused securely.
- [ ] User can enter a Jira Issue ID.
- [ ] Application can retrieve Jira issue information.
- [ ] Retrieved Jira information is processed by the AI service.
- [ ] The supplied Test Strategy template is followed.
- [ ] Generated Test Strategy is displayed in the UI.
- [ ] Error handling is implemented.
- [ ] End-to-end workflow is validated.
- [ ] README documentation is available.
- [ ] No credentials or secrets are exposed.

---

## T — Tone

- Professional and technically precise.
- Implementation-focused.
- Clear and straightforward.
- Avoid unnecessary theoretical explanations.
- Follow a step-by-step execution approach.
- Explain technical decisions briefly when necessary.
- Be transparent about assumptions, limitations, and blockers.

**FINAL EXECUTION INSTRUCTION**

Start by analyzing the existing project assets, particularly `00_design/`, `01_plan/`, and `/Users/venkatesanlakshmanan/Documents/AITesterBlueprint5x/.env`.

Then implement the complete lightweight React-based AI Test Strategy Builder application inside `02_implementation/src/`.

Prioritize functional correctness, design consistency, secure Jira integration, accurate AI-generated Test Strategies, and maintainable code.

Do not stop at planning. Build, integrate, validate, and document the actual application.