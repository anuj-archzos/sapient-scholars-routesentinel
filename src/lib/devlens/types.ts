export interface ApiEndpoint {
  method: string;
  path: string;
  purpose: string;
  auth: string;
  permission?: string;
}

export interface DevLensEntry {
  id: string;
  name: string;
  shortDesc: string;
  businessPurpose: string;
  howItWorks: string;
  componentFile: string;
  apiEndpoints?: ApiEndpoint[];
  dbTables?: string[];
  requiredPermission?: string;
  learningConcepts?: string[];
  dataFlow?: string;
  relatedPRs?: string[];
}
