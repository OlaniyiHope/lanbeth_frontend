// src/config/clientTabs.js

export const CATEGORY_CONFIG = {
  keywork: { label: "Keyword" /* plus whatever config you already have */ },
  bedroom: { label: "Bedroom Check" },
  finance: { label: "Finance" },
  feedback: { label: "Feedback" },
  education: { label: "Education" },
  ipa: { label: "IPA" },
};

export const CLIENT_TABS = [
  { key: "personal", label: "Personal Info" },
  { key: "medical", label: "Medical History" },
  { key: "foodIntake", label: "Food Intake" },
  { key: "medications", label: "Medications" },
  { key: "activities", label: "Favorite Activities" },
  { key: "daily", label: "Daily Care" },
  { key: "allergies", label: "Allergies" },
  ...Object.keys(CATEGORY_CONFIG).map((key) => ({
    key,
    label: CATEGORY_CONFIG[key].label,
  })),
  { key: "documents", label: "Documents" },
  { key: "family", label: "Family & Emergency" },
  { key: "professionals", label: "Professionals" },
  { key: "reports", label: "View Reports" },
];