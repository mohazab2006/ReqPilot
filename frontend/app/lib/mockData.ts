export type Artifact = {
  id: string;
  key: string;
  title: string;
  type: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  status: "Draft" | "In Review" | "Approved" | "Suspect";
  owner: string;
  changed: string;
  description: string;
};

export type ArtifactType = {
  id?: string;
  name: string;
  prefix: string;
  systemType: boolean;
  createdAt: string;
};

export type Relationship = {
  id: string;
  sourceArtifactId?: string;
  targetArtifactId?: string;
  sourceKey: string;
  type: string;
  targetKey: string;
  sourceTitle: string;
  targetTitle: string;
  createdBy: string;
};

export const mockArtifacts: Artifact[] = [];

export const mockArtifactTypes: ArtifactType[] = [];

export const mockRelationships: Relationship[] = [];

export const demoArtifacts: Artifact[] = [
  {
    id: "demo-req-1",
    key: "REQ-1",
    title: "Users are logged out after 15 minutes of inactivity",
    type: "Requirement",
    priority: "High",
    status: "In Review",
    owner: "demo.pm",
    changed: "Today",
    description:
      "Inactive authenticated users must be automatically logged out after 15 minutes.",
  },
  {
    id: "demo-req-2",
    key: "REQ-2",
    title: "Authentication must support password reset by email",
    type: "Requirement",
    priority: "Medium",
    status: "Draft",
    owner: "demo.pm",
    changed: "Today",
    description:
      "Users must be able to request a password reset email from the login screen.",
  },
  {
    id: "demo-req-3",
    key: "REQ-3",
    title: "System must prevent duplicate login timeout requirements",
    type: "Requirement",
    priority: "Low",
    status: "Suspect",
    owner: "demo.pm",
    changed: "Today",
    description:
      "This may duplicate the login timeout requirement and should be reviewed.",
  },
  {
    id: "demo-issue-1",
    key: "ISSUE-1",
    title: "Login session timeout is not consistently enforced",
    type: "Issue",
    priority: "High",
    status: "Draft",
    owner: "demo.qa",
    changed: "Today",
    description:
      "QA observed that inactive login sessions sometimes remain active beyond the timeout window.",
  },
  {
    id: "demo-test-1",
    key: "TEST-1",
    title: "Verify inactive users are logged out after timeout",
    type: "Test Case",
    priority: "Medium",
    status: "Approved",
    owner: "demo.qa",
    changed: "Today",
    description:
      "Verifies that inactive users are logged out after the configured timeout.",
  },
  {
    id: "demo-test-2",
    key: "TEST-2",
    title: "Verify password reset email flow",
    type: "Test Case",
    priority: "Medium",
    status: "Draft",
    owner: "demo.qa",
    changed: "Today",
    description:
      "Verifies that a password reset email is sent and can be used by the user.",
  },
];

export const demoArtifactTypes: ArtifactType[] = [
  {
    id: "demo-type-requirement",
    name: "Requirement",
    prefix: "REQ",
    systemType: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-type-issue",
    name: "Issue",
    prefix: "ISSUE",
    systemType: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-type-test",
    name: "Test Case",
    prefix: "TEST",
    systemType: true,
    createdAt: new Date().toISOString(),
  },
];

export const demoRelationships: Relationship[] = [
  {
    id: "demo-rel-1",
    sourceArtifactId: "demo-req-1",
    targetArtifactId: "demo-test-1",
    sourceKey: "REQ-1",
    type: "verifies",
    targetKey: "TEST-1",
    sourceTitle: "Users are logged out after 15 minutes of inactivity",
    targetTitle: "Verify inactive users are logged out after timeout",
    createdBy: "demo.pm",
  },
  {
    id: "demo-rel-2",
    sourceArtifactId: "demo-issue-1",
    targetArtifactId: "demo-req-1",
    sourceKey: "ISSUE-1",
    type: "blocks",
    targetKey: "REQ-1",
    sourceTitle: "Login session timeout is not consistently enforced",
    targetTitle: "Users are logged out after 15 minutes of inactivity",
    createdBy: "demo.qa",
  },
  {
    id: "demo-rel-3",
    sourceArtifactId: "demo-req-1",
    targetArtifactId: "demo-req-3",
    sourceKey: "REQ-1",
    type: "relates_to",
    targetKey: "REQ-3",
    sourceTitle: "Users are logged out after 15 minutes of inactivity",
    targetTitle: "System must prevent duplicate login timeout requirements",
    createdBy: "demo.pm",
  },
];

export const relationshipTypes = [
  "verifies",
  "depends_on",
  "duplicates",
  "blocks",
  "relates_to",
];
