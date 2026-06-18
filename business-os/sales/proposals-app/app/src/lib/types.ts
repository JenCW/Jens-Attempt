export type DocType = "proposal" | "contract";
export type DocStatus = "draft" | "sent" | "viewed" | "signed" | "paid" | "archived";

export interface Section {
  id: string;
  type: "text" | "list" | "callout" | "divider";
  title?: string;
  body?: string;
  items?: string[];
  order: number;
}

export interface Phase {
  id: string;
  name: string;
  subtitle?: string;
  description?: string;
  deliverables: string[];
  setup_fee: number;   // cents
  monthly_fee: number; // cents, 0 = one-time
  order: number;
}

export interface Document {
  id: string;
  slug: string;
  type: DocType;
  status: DocStatus;
  client_name: string;
  client_email: string;
  client_company?: string;
  client_phone?: string;
  airtable_record_id?: string;
  title: string;
  intro?: string;
  sections: Section[];
  phases: Phase[];
  terms?: string;
  total_amount: number;   // cents
  deposit_amount: number; // cents
  converted_from_id?: string;
  created_at: string;
  updated_at: string;
  sent_at?: string;
  viewed_at?: string;
  view_count: number;
  signed_at?: string;
  paid_at?: string;
  signature_type?: string;
  stripe_payment_status?: string;
  internal_notes?: string;
}

export type DocumentListItem = Pick<
  Document,
  | "id" | "slug" | "type" | "status" | "client_name" | "client_email"
  | "client_company" | "title" | "total_amount" | "deposit_amount"
  | "created_at" | "sent_at" | "viewed_at" | "view_count" | "signed_at" | "paid_at"
>;

export interface SignResponse {
  ok: boolean;
  clientSecret: string | null;
  depositAmount: number;
}
