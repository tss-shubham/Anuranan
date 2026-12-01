/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Test-only overrides for the publisher's outside services. Leave unset. */
  readonly VITE_TEST_S3_HOST?: string;
  readonly VITE_TEST_ARCHIVE_HOST?: string;
  readonly VITE_TEST_GITHUB_API?: string;
}
