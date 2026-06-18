export type Project = {
  id: string;
  slug: string;
  name: string;
  address: string | null;
  homeowner_email: string;
  homeowner_name: string | null;
  current_status_text: string;
  updated_at: string;
};

export type Trade = {
  id: string;
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  trade_category: string | null;
};

export type Photo = {
  id: string;
  project_id?: string;
  url: string;
  thumbnail_url: string;
  width: number | null;
  height: number | null;
  taken_at: string;
};

export type Recipient = {
  id: string;
  trade_name: string;
  phone?: string | null;
  email?: string | null;
  delivery_status: "queued" | "sent" | "delivered" | "failed";
  response: "got_it" | "cant_do_it" | null;
  responded_at: string | null;
};

export type Dispatch = {
  id: string;
  status: "draft" | "sent" | "partially_confirmed" | "all_confirmed" | "cancelled";
  urgency: "today" | "this_week" | "fyi" | null;
  sent_at: string | null;
  created_at: string;
  cleaned_text: string | null;
  raw_text: string;
  homeowner_visible: boolean;
  recipients: Recipient[];
};

export type Urgency = "today" | "this_week" | "fyi";

export type DraftResponse = {
  ok: boolean;
  note: { id: string; raw_text: string; cleaned_text: string | null; homeowner_visible: boolean };
  routing: {
    suggested_trade_ids: string[];
    urgency: Urgency;
    fallback_used: boolean;
    reason?: string;
  };
  trades: Trade[];
};

export type HomeownerView = {
  ok: boolean;
  project: {
    id: string;
    name: string;
    address: string | null;
    current_status_text: string;
    updated_at: string;
    builder_name: string;
    brand_color: string;
    logo_url: string | null;
  };
  photos: Photo[];
  updates: { id: string; text: string; created_at: string }[];
};
