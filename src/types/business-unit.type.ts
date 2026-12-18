export type BusinessUnit = {
  uuid: string;
  code: string;
  labels: { [localeCode: string]: string | null };
  groups: string[];
  /** Names of the user groups the members can see and assign. Empty when they can see and assign the `groups`. */
  accessible_groups: string[];
  /** Codes of the roles the members can see and assign. Empty when the business unit does not restrict the roles. */
  accessible_roles: string[];
  created_at: string;
  updated_at: string | null;
};
