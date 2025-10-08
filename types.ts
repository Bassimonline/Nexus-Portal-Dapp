
export type ReadingUnit = "gal" | "m3" | "L";

export type Reading = {
  date: Date;
  volume: number;
  unit: ReadingUnit;
};

export type BaselineMonth = {
  month: number;
  label: string;
  avg: number;
};

export type BaselineResult = {
  byMonth: BaselineMonth[];
  overallAvgMonthly: number;
  coverageMonths: number;
  unit: ReadingUnit;
  readings: Reading[];
};

export type SubmissionStatus = 'Processing' | 'Pending' | 'Approved' | 'Rejected' | 'Failed';

export type Submission = {
  id: string;
  walletAddress: string;
  fileName: string;
  fileHash: string;
  fileType: string;
  fileContent?: string; // For CSV content
  previewUrl?: string; // For image/pdf previews
  status: SubmissionStatus;
  ocrResult: { [key: string]: string };
  fraudScore: number;
  timestamp: Date;
};

export type MintingPolicy = {
  type: 'fixed' | 'vested';
  fixedAmount: number;
  vestedAmount: number;
  vestingPeriodDays: number;
  releaseFrequency: 'hourly' | 'daily' | 'weekly' | 'monthly';
};

export type WTRToken = {
  id: string;
  ownerAddress: string;
  submissionId: string;
  mintDate: Date;
  policy: MintingPolicy;
};

export type UserStatus = 'Active' | 'Suspended';

export type User = {
  id: string;
  walletAddress: string;
  joinDate: Date;
  status: UserStatus;
  submissionCount: number;
};

export type SystemSettings = {
  maintenanceMode: boolean;
  mintingPolicy: MintingPolicy;
  fraudScoreThreshold: number;
  allowedFileTypes: string[];
};