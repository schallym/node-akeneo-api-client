export type Supplier = {
  code: string;
  name: string;
  portal_uuid: string | null;
  default_channel_code: string | null;
  default_locale_code: string | null;
  avatar_file_key: string | null;
};

export type SupplierUser = {
  uuid: string;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string | null;
  last_logged_in: string | null;
};

export type SdmJobStep = {
  name: string;
  type: string;
  number: number;
};

export type SdmJob = {
  id: string;
  supplier: string;
  workflow: number;
  status: string;
  step: SdmJobStep | null;
};

/**
 * One product to assign to a Supplier Organization (`POST /api/rest/v1/products-uuid/assign-to-suppliers`).
 */
export type SupplierAssignmentRequestItem = {
  product_uuid: string;
  supplier_organization: string;
};

export type SupplierAssignmentResponseItem = {
  line: number;
  product_uuid?: string;
  supplier_organization?: string;
  status_code: 200 | 201 | 400 | 404 | 422;
  staged_product_uuid?: string;
  message?: string;
};
