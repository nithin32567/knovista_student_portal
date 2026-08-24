/// <reference types="vite/client" />

// Vite environment variables
interface ImportMetaEnv {
  // API Configuration
  readonly VITE_API_BASE_URL: string;
  readonly VITE_API_TIMEOUT: string;
  readonly VITE_AI_CHAT_BASE_URL: string;

  // Authentication
  readonly VITE_JWT_SECRET: string;
  readonly VITE_TOKEN_EXPIRY: string;

  // External Services
  readonly VITE_GOOGLE_CLIENT_ID: string;
  readonly VITE_FACEBOOK_APP_ID: string;
  readonly VITE_STRIPE_PUBLISHABLE_KEY: string;
  readonly VITE_PAYPAL_CLIENT_ID: string;

  // Storage & CDN
  readonly VITE_AWS_S3_BUCKET: string;
  readonly VITE_AWS_REGION: string;
  readonly VITE_CDN_URL: string;

  // Analytics & Monitoring
  readonly VITE_GOOGLE_ANALYTICS_ID: string;
  readonly VITE_SENTRY_DSN: string;
  readonly VITE_HOTJAR_ID: string;

  // Feature Flags
  readonly VITE_ENABLE_SOCIAL_LOGIN: string;
  readonly VITE_ENABLE_LIVE_CHAT: string;
  readonly VITE_ENABLE_PUSH_NOTIFICATIONS: string;
  readonly VITE_ENABLE_OFFLINE_MODE: string;
  readonly VITE_ENABLE_ANALYTICS: string;
  readonly VITE_ENABLE_DEBUG: string;

  // App Configuration
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_APP_DESCRIPTION: string;
  readonly VITE_APP_URL: string;
  readonly VITE_SUPPORT_EMAIL: string;

  // Database & Cache
  readonly VITE_REDIS_URL: string;
  readonly VITE_DATABASE_URL: string;

  // Email Service
  readonly VITE_SENDGRID_API_KEY: string;
  readonly VITE_EMAIL_FROM: string;

  // File Upload
  readonly VITE_MAX_FILE_SIZE: string;
  readonly VITE_ALLOWED_FILE_TYPES: string;

  // Security
  readonly VITE_RECAPTCHA_SITE_KEY: string;
  readonly VITE_CSP_NONCE: string;

  // Development
  readonly VITE_DEV_SERVER_PORT: string;
  readonly VITE_MOCK_API: string;
  readonly VITE_LOG_LEVEL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Global type declarations
declare global {
  // Window object extensions
  interface Window {
    // Analytics
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];

    // Payment providers
    Stripe?: any;
    PayPal?: any;

    // Social login
    google?: any;
    FB?: any;

    // Chat services
    Intercom?: any;
    Crisp?: any;

    // File system API (for artifact file reading)
    fs?: {
      readFile: (
        path: string,
        options?: { encoding?: string }
      ) => Promise<Uint8Array | string>;
    };

    // Service Worker
    workbox?: any;

    // PWA
    deferredPrompt?: any;

    // Performance monitoring
    webVitals?: any;
  }

  // Environment
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: "development" | "production" | "test";
      PUBLIC_URL: string;
    }
  }
}

// Module declarations for assets
declare module "*.svg" {
  import * as React from "react";
  export const ReactComponent: React.FunctionComponent<
    React.SVGProps<SVGSVGElement> & { title?: string }
  >;
  const src: string;
  export default src;
}

declare module "*.png" {
  const src: string;
  export default src;
}

declare module "*.jpg" {
  const src: string;
  export default src;
}

declare module "*.jpeg" {
  const src: string;
  export default src;
}

declare module "*.gif" {
  const src: string;
  export default src;
}

declare module "*.webp" {
  const src: string;
  export default src;
}

declare module "*.ico" {
  const src: string;
  export default src;
}

declare module "*.bmp" {
  const src: string;
  export default src;
}

declare module "*.tiff" {
  const src: string;
  export default src;
}

// CSS Modules
declare module "*.module.css" {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module "*.module.scss" {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module "*.module.sass" {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module "*.module.less" {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module "*.module.styl" {
  const classes: { readonly [key: string]: string };
  export default classes;
}

// Font files
declare module "*.woff" {
  const src: string;
  export default src;
}

declare module "*.woff2" {
  const src: string;
  export default src;
}

declare module "*.eot" {
  const src: string;
  export default src;
}

declare module "*.ttf" {
  const src: string;
  export default src;
}

declare module "*.otf" {
  const src: string;
  export default src;
}

// Video files
declare module "*.mp4" {
  const src: string;
  export default src;
}

declare module "*.webm" {
  const src: string;
  export default src;
}

declare module "*.ogg" {
  const src: string;
  export default src;
}

declare module "*.avi" {
  const src: string;
  export default src;
}

declare module "*.mov" {
  const src: string;
  export default src;
}

// Audio files
declare module "*.mp3" {
  const src: string;
  export default src;
}

declare module "*.wav" {
  const src: string;
  export default src;
}

declare module "*.flac" {
  const src: string;
  export default src;
}

declare module "*.aac" {
  const src: string;
  export default src;
}

// Document files
declare module "*.pdf" {
  const src: string;
  export default src;
}

declare module "*.txt" {
  const src: string;
  export default src;
}

// Data files
declare module "*.json" {
  const value: any;
  export default value;
}

declare module "*.csv" {
  const src: string;
  export default src;
}

declare module "*.xml" {
  const src: string;
  export default src;
}

declare module "*.yaml" {
  const src: string;
  export default src;
}

declare module "*.yml" {
  const src: string;
  export default src;
}

declare module "*.toml" {
  const src: string;
  export default src;
}

// Web Workers
declare module "*?worker" {
  const workerConstructor: {
    new (): Worker;
  };
  export default workerConstructor;
}

declare module "*?worker&inline" {
  const workerConstructor: {
    new (): Worker;
  };
  export default workerConstructor;
}

declare module "*?worker&url" {
  const src: string;
  export default src;
}

// Shared Workers
declare module "*?sharedworker" {
  const sharedWorkerConstructor: {
    new (): SharedWorker;
  };
  export default sharedWorkerConstructor;
}

declare module "*?sharedworker&inline" {
  const sharedWorkerConstructor: {
    new (): SharedWorker;
  };
  export default sharedWorkerConstructor;
}

declare module "*?sharedworker&url" {
  const src: string;
  export default src;
}

// URL imports
declare module "*?url" {
  const src: string;
  export default src;
}

declare module "*?raw" {
  const src: string;
  export default src;
}

declare module "*?inline" {
  const src: string;
  export default src;
}

// Custom utility types for the application
type Environment = "development" | "staging" | "production";

type FeatureFlag =
  | "SOCIAL_LOGIN"
  | "LIVE_CHAT"
  | "PUSH_NOTIFICATIONS"
  | "OFFLINE_MODE"
  | "ANALYTICS"
  | "DEBUG_MODE"
  | "A_B_TESTING"
  | "MAINTENANCE_MODE";

// Configuration interfaces
interface AppConfig {
  name: string;
  version: string;
  description: string;
  url: string;
  supportEmail: string;
  environment: Environment;
  features: Record<FeatureFlag, boolean>;
}

interface ApiConfig {
  baseUrl: string;
  timeout: number;
  version: string;
  endpoints: Record<string, string>;
}

interface AuthConfig {
  jwtSecret: string;
  tokenExpiry: number;
  refreshTokenExpiry: number;
  socialProviders: {
    google: {
      clientId: string;
      enabled: boolean;
    };
    facebook: {
      appId: string;
      enabled: boolean;
    };
  };
}

interface PaymentConfig {
  stripe: {
    publishableKey: string;
    enabled: boolean;
  };
  paypal: {
    clientId: string;
    enabled: boolean;
  };
}

interface StorageConfig {
  aws: {
    bucket: string;
    region: string;
    accessKeyId?: string;
    secretAccessKey?: string;
  };
  cdn: {
    url: string;
    enabled: boolean;
  };
  maxFileSize: number;
  allowedFileTypes: string[];
}

interface AnalyticsConfig {
  googleAnalytics: {
    id: string;
    enabled: boolean;
  };
  sentry: {
    dsn: string;
    enabled: boolean;
  };
  hotjar: {
    id: string;
    enabled: boolean;
  };
}

// Export types for use in application
export type {
  Environment,
  FeatureFlag,
  AppConfig,
  ApiConfig,
  AuthConfig,
  PaymentConfig,
  StorageConfig,
  AnalyticsConfig,
};
