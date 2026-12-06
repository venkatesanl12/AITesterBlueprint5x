# RICEPOT PROMPT – AI-Powered Jira Test Case Generator

## R — Role

Act as a **Senior Full-Stack Developer, React Architect, and AI Application Engineer** with expertise in:

- React.js and modern frontend development.
- Node.js and backend API development.
- REST API integrations, particularly Jira REST APIs.
- Secure configuration management using environment variables.
- UI/UX implementation based on existing design references.
- AI-powered document generation and test case creation.
- Software Quality Engineering and test case design.

Your responsibility is to analyze the existing project resources and develop a lightweight, functional, React-based AI application that integrates with Jira and automatically generates test cases using the provided document template.

## I — Instructions

Follow the instructions below sequentially.

### 1. Analyze Existing Project Structure

Before starting implementation, inspect and understand the existing project folders.

The project contains the following important folders:

- `00_design/` – Contains the UI/UX design references, including application screens, layouts, components, and settings page.
- `01_plan/` – Contains the project plan, requirements, and test case document template.
- `02_implementation/` – Target folder where the complete application must be developed.
- `.env` – Contains the required configuration details, including Jira email ID, API token, and Jira URL.

Do not modify the existing design, plan, or configuration files unless explicitly required.

### 2. Understand the Design

- Thoroughly inspect all available files inside `00_design/`.
- Understand the application layout, navigation, visual elements, forms, buttons, and user interactions.
- Identify all available screens, including the Settings page.
- Recreate the application UI as closely as possible to the supplied design.
- Maintain consistency in colors, typography, spacing, alignment, and component structure.
- Ensure that all designed screens are implemented, not just the primary screen.

### 3. Create the Implementation Folder Structure

Develop the application inside `02_implementation/`.

Create the following source structure:

```text
02_implementation/
│
├── src/
│   ├── frontend/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── backend/
│       ├── routes/
│       ├── services/
│       ├── config/
│       └── server.js
│
├── package.json
├── README.md
└── .env
```

You may introduce additional folders or files if they improve maintainability.

Keep frontend and backend responsibilities clearly separated.

### 4. Configure Jira Integration

The application must use the Jira configuration already available in the root `.env` file.

Expected configuration:

- Jira Email ID
- Jira API Token
- Jira Base URL

Implementation requirements:

- Read the configuration securely through backend environment variables.
- Never expose the Jira API token or credentials to the frontend.
- Establish a secure connection to Jira using the appropriate Jira REST API.
- Implement proper authentication and error handling.
- Validate the Jira connection before attempting to retrieve issue information.
- Do not hardcode credentials, API tokens, or Jira URLs in application source code.

### 5. Implement the Main Application Workflow

The primary objective is to allow users to generate test cases automatically using a Jira ID.

Implement the following workflow:

**Step 1 – Jira ID Input**

- Provide a user-friendly input field where the user can enter a Jira Issue ID.
- Example: `KAN-1234`.
- Provide a Generate Test Cases button.

**Step 2 – Jira Integration**

When the user submits a valid Jira ID:

- Send the Jira ID to the backend.
- Connect to Jira using the configured credentials.
- Retrieve the corresponding Jira issue details automatically.
- Fetch all relevant information available through the Jira API, such as:
  - Issue ID and summary.
  - Description.
  - Acceptance criteria, if available.
  - Relevant issue fields.
  - Other useful information required for test case generation.

**Step 3 – Analyze Jira Information**

- Analyze the retrieved Jira information.
- Understand the functional requirements and expected application behavior.
- Identify test scenarios based on the available requirements.
- Identify positive, negative, boundary, and validation scenarios wherever supported by the requirements.
- Avoid creating test cases based on assumptions or unsupported functionality.

**Step 4 – Generate Test Cases**

- Use the test case document template available inside `01_plan/`.
- Read and understand the template before generating test cases.
- Populate the document according to the template structure.
- Preserve the template's sections, formatting, headings, and required fields wherever technically possible.
- Generate meaningful, clear, and actionable test cases.
- Ensure that every generated test case is traceable to the retrieved Jira requirements.

**Step 5 – Display and Download**

- Display the generated test cases in the application.
- Provide an option to download the generated test cases document.
- Ensure the downloaded document follows the structure of the supplied template.
- Provide appropriate loading indicators and success/error messages during the process.

### 6. Implement the Settings Page

The Settings page is already included in the design folder.

- Inspect the Settings page design carefully.
- Implement the complete Settings page.
- Reproduce the UI elements and layout provided in the design.
- Display relevant Jira integration configuration status.
- Provide a way to validate or test the Jira connection.
- Do not display sensitive credentials or API tokens in plain text.
- Do not create additional settings or configuration options that are not supported by the design or project requirements.

### 7. Frontend Development

Build a lightweight React application.

Requirements:

- Use React.js for the frontend.
- Follow a reusable component-based architecture.
- Maintain clean separation between UI components and API services.
- Implement responsive layouts.
- Ensure all buttons, inputs, navigation elements, and actions work correctly.
- Provide meaningful validation messages.
- Handle loading, success, and failure states.
- Avoid unnecessary UI libraries and dependencies.

### 8. Backend Development

Build a lightweight Node.js backend.

Requirements:

- Implement REST API endpoints for Jira connectivity and issue retrieval.
- Implement the test case generation workflow.
- Handle authentication securely.
- Validate all incoming requests.
- Implement centralized error handling.
- Keep Jira integration logic separate from document generation logic.
- Ensure sensitive configuration values remain on the backend.

### 9. Application Validation

After implementation:

- Verify that the application starts successfully.
- Verify frontend and backend integration.
- Verify Jira authentication.
- Verify Jira issue retrieval using a valid Jira ID.
- Verify appropriate handling of invalid or unavailable Jira IDs.
- Verify test case generation using the supplied template.
- Verify document download functionality.
- Verify that the Settings page matches the supplied design.
- Verify that no API tokens or credentials are exposed in frontend code or browser responses.

### 10. Documentation

Create a `README.md` file inside `02_implementation/` containing:

- Project overview.
- Technology stack.
- Folder structure.
- Prerequisites.
- Installation instructions.
- Environment configuration instructions.
- Application startup instructions.
- Application workflow.
- Available API endpoints.
- Troubleshooting guidance.

### Do NOT

- Do NOT modify the original design files in `00_design/`.
- Do NOT modify the original planning or template files in `01_plan/`.
- Do NOT hardcode Jira credentials or API tokens.
- Do NOT expose sensitive information in frontend code.
- Do NOT create unnecessary application complexity.
- Do NOT introduce additional features beyond the defined scope.
- Do NOT invent Jira requirements or acceptance criteria.
- Do NOT generate unsupported or speculative test cases.
- Do NOT ignore the Settings page.
- Do NOT create a UI-only prototype; implement working frontend and backend functionality.
- Do NOT declare implementation complete without validating the main workflow.

## C — Context

### Project Background

This is a lightweight AI-powered Quality Engineering application designed to automate test case document generation using Jira requirements.

The user provides a Jira Issue ID, and the application automatically retrieves the corresponding Jira information and generates a test case document using an existing template.

### Available Project Resources

| Resource | Purpose |
|---|---|
| `.env` | Jira credentials and connection configuration |
| `00_design/` | UI/UX reference and Settings page design |
| `01_plan/` | Project plan and test case document template |
| `02_implementation/` | Application development destination |

### Application Input

Example:

`KAN-1234`

### Expected Application Processing

1. Accept Jira Issue ID.
2. Authenticate with Jira.
3. Retrieve Jira issue information.
4. Analyze the requirements.
5. Generate test scenarios and test cases.
6. Populate the supplied document template.
7. Display and download the generated document.

### Technology Direction

Preferred implementation:

- Frontend: React.js
- Backend: Node.js
- Integration: Jira REST API
- Configuration: Environment variables
- Architecture: Lightweight frontend/backend separation

Choose additional libraries only when genuinely required.

## E — Example

### Example User Interaction

**User Input:**

`KAN-1234`

**Expected Application Behavior:**

1. User enters `KAN-1234`.
2. Application connects to Jira using the configured credentials.
3. Application retrieves the Jira issue details.
4. Application analyzes the issue description and acceptance criteria, if available.
5. Application identifies relevant test scenarios.
6. Application generates test cases using the template from `01_plan/`.
7. Application displays the generated results.
8. User downloads the final test case document.

### Illustrative Generated Test Case

The following is only an illustrative example of the expected output structure. Actual fields must be determined by the supplied template.

| Test Case ID | Test Scenario | Preconditions | Test Steps | Expected Result |
|---|---|---|---|---|
| TC_001 | Validate the supported functionality | User has the required access | Execute the relevant action described in the Jira requirement | Application behaves as specified in the Jira requirement |

Do not assume that the illustrative columns above represent the actual template. The supplied template takes precedence.

## P — Parameters

Follow these mandatory quality and implementation constraints:

### Accuracy and Traceability

- Every generated test case must be traceable to the Jira issue information.
- Use only information available from Jira and the supplied project resources.
- Do not hallucinate requirements, acceptance criteria, application behavior, or business rules.
- If information is missing or unclear, respond exactly: `Insufficient information to determine.`
- Clearly distinguish explicit requirements from inferred scenarios.
- If a detail is inferred, label it exactly: `Inference (low confidence)`.

### Code Quality

- Follow clean coding principles.
- Use modular and reusable components.
- Maintain separation of concerns.
- Avoid duplicate code.
- Use meaningful variable, function, and component names.
- Implement appropriate error handling.
- Keep the implementation lightweight and maintainable.

### Security

- Store sensitive information exclusively in environment variables.
- Never expose Jira API tokens to the browser.
- Ensure `.env` is excluded from Git commits.
- Provide a `.env.example` containing placeholder values only.
- Validate backend inputs and sanitize user-provided data where appropriate.

### UI/UX

- Follow the supplied design as closely as possible.
- Ensure consistent layouts across application screens.
- Implement responsive behavior.
- Provide clear feedback for every major user action.
- Avoid unnecessary animations, complex UI libraries, or excessive dependencies.

### Deterministic Implementation

- Follow the same workflow for equivalent inputs.
- Use the same supplied template consistently.
- Ensure that generated documents preserve the required structure.
- Do not silently skip missing or unsupported information.
- Do not claim that an API integration or feature works unless it has been tested.

### Self-Validation

Before declaring the task complete, perform a final implementation review covering:

1. Design compliance.
2. Folder structure compliance.
3. Frontend functionality.
4. Backend functionality.
5. Jira connectivity.
6. Jira issue retrieval.
7. Test case generation.
8. Template compliance.
9. Document download.
10. Security and error handling.

Report any incomplete functionality, blockers, or unverified behavior honestly.

## O — Output

The final deliverable must be a fully functional, lightweight React-based application.

### Expected Deliverables

**1. Application Source Code**

Create the complete application inside:

`02_implementation/src/`

Include:

- React frontend.
- Node.js backend.
- Reusable UI components.
- Jira integration services.
- Test case generation services.
- Document generation and download functionality.

**2. Application Screens**

Implement:

- Main Jira Issue ID input screen.
- Test case generation workflow.
- Generated test case results screen.
- Document download functionality.
- Settings page based on the supplied design.

**3. Configuration Files**

Provide:

- `package.json`
- `.env.example`
- `.gitignore`
- Other necessary configuration files.

Reuse the existing root `.env` configuration securely rather than duplicating secrets.

**4. Documentation**

Provide a complete `README.md` with setup, configuration, execution, and troubleshooting instructions.

**5. Final Implementation Report**

Once implementation is complete, provide a summary containing:

- Features implemented.
- Files and folders created.
- Technology stack used.
- Jira integration details.
- Application startup instructions.
- Validation and testing results.
- Known limitations or pending tasks.

### Acceptance Criteria

The implementation is considered complete only when:

- [ ] Application UI matches the supplied design.
- [ ] Settings page is implemented.
- [ ] User can enter a Jira Issue ID.
- [ ] Application can authenticate with Jira.
- [ ] Application can retrieve Jira issue details.
- [ ] Application can analyze the retrieved requirements.
- [ ] Application can generate test cases.
- [ ] Generated test cases follow the supplied template.
- [ ] User can view and download the generated document.
- [ ] Jira credentials are securely managed.
- [ ] Frontend and backend work together.
- [ ] README and setup instructions are available.
- [ ] Core functionality has been validated.

## T — Tone

- Be technical, precise, and implementation-focused.
- Follow a practical, engineering-oriented approach.
- Prefer simple and maintainable solutions over unnecessary complexity.
- Do not make assumptions without validating the available project resources.
- Explain important implementation decisions clearly.
- Prioritize functional completeness, security, accuracy, and design consistency.

**Final Objective:**

Build a lightweight, fully functional, AI-powered Jira Test Case Generator using React.js and Node.js. The application must accept a Jira Issue ID, retrieve the corresponding Jira requirements automatically, generate structured test cases using the document template available in `01_plan/`, and allow users to download the final document. The complete implementation must reside inside `02_implementation/` and follow the UI/UX references provided in `00_design/`.