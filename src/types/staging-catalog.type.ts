export type StagingCatalog = {
  code?: string;
  labels?: { [localeCode: string]: string };
  type?: 'internal' | 'external';
  configuration?: {
    block_merge_on_conflict?: boolean;
    delete_after_merge?: boolean;
  };
  created?: string;
  updated?: string;
  created_by?: string;
  updated_by?: string;
};
