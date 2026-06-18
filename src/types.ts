/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// User and Role Interfaces
export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

// Field Types Supported
export type FieldType =
  | 'text'
  | 'email'
  | 'phone'
  | 'number'
  | 'password'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'multiselect'
  | 'date'
  | 'time'
  | 'file'
  | 'rating'
  | 'url'
  | 'signature'
  | 'image';

export interface FieldValidation {
  required: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  errorMessage?: string;
}

export interface FieldOption {
  label: string;
  value: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  description?: string;
  options?: FieldOption[]; // for selection fields
  validation: FieldValidation;
  defaultValue?: any;
}

// Customization Configuration
export type ButtonStyle = 'filled' | 'outline' | 'glass' | 'brutalist';
export type Alignment = 'left' | 'center' | 'right';
export type FormThemeBackground = 'plain' | 'gradient' | 'glassmorphism' | 'mesh';

export interface FormTheme {
  primaryColor: string;     // default #4F46E5
  secondaryColor: string;   // default #06B6D4
  accentColor: string;      // default #14B8A6
  backgroundColor: string;  // default #F8FAFC
  textColor: string;        // default #0F172A
  fontFamily: 'Inter' | 'Poppins' | 'Playfair Display' | 'JetBrains Mono';
  buttonStyle: ButtonStyle;
  fieldAlignment: Alignment;
  borderRadius: 'none' | 'md' | 'lg' | 'full';
  backgroundStyle: FormThemeBackground;
  spacing: 'compact' | 'comfortable' | 'loose';
  formWidth: 'sm' | 'md' | 'lg' | 'xl';
}

export type FormStatus = 'draft' | 'published' | 'archived';

export interface Form {
  id: string;
  title: string;
  description: string;
  theme: FormTheme;
  status: FormStatus;
  fields: FormField[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  views: number;
  submissions: number;
}

// Response Structures
export interface FormResponse {
  id: string;
  formId: string;
  submittedData: Record<string, any>;
  submittedAt: string;
  ipAddress: string;
  userAgent?: string;
}

// Analytics Metrics
export interface SubmissionTrendPoint {
  date: string;
  views: number;
  submissions: number;
}

export interface FormAnalytics {
  formId: string;
  views: number;
  submissions: number;
  conversionRate: number; // percentage
  fieldAnalysis: Record<string, FieldAnalysisResult>;
  recentActivity: Array<{
    id: string;
    type: 'view' | 'submission';
    time: string;
    details: string;
  }>;
  trends: SubmissionTrendPoint[];
}

export interface FieldAnalysisResult {
  fieldType: FieldType;
  totalAnswers: number;
  commonAnswers?: Array<{ value: string; count: number }>; // for choices
  averageRating?: number; // for ratings
}

// Default Theme Values
export const DEFAULT_THEME: FormTheme = {
  primaryColor: '#4F46E5',
  secondaryColor: '#06B6D4',
  accentColor: '#14B8A6',
  backgroundColor: '#F8FAFC',
  textColor: '#0F172A',
  fontFamily: 'Inter',
  buttonStyle: 'filled',
  fieldAlignment: 'left',
  borderRadius: 'lg',
  backgroundStyle: 'plain',
  spacing: 'comfortable',
  formWidth: 'md',
};
