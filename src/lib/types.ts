export interface Doctor {
  id: number;
  first_name: string;
  last_name: string;
  npi: string;
  dea: string;
  state_license: string | null;
}

export interface DispensedItem {
  id: number;
  name: string;
  stock_size: number;
  dosage: string;
  dea_schedule: string | null;
  item_type: number;
  compound_formula_id: number | null;
  ndc: string;
}

export interface Fill {
  id: number;
  refill: number;
  tracking_number: string | null;
  delivery_method_override: string | null;
  dispensed_quantity: number;
  cash_claim: boolean;
  partial_fill: number | null;
  completion_fill: number | null;
  primary_third_party_id: number | null;
  secondary_third_party_id: number | null;
  tertiary_third_party_id: number | null;
  status: string;
  store_id: number;
  store_slug: string;
  status_message: string;
  fill_date: string;
  created_at: string;
  updated_at: string;
  pharmacist: string;
  patient_pay_amount: number;
  fill_cost: number;
  tax_amount: number;
  retail_amount: number;
  cost_amount: number;
  discount_amount: number;
  id_requirement: boolean;
  days_supply: number;
  signature_requirement: boolean;
  safety_cap_requirement: boolean;
  counseling_requirement: boolean;
  claim_status: string;
  primary_received_copay: number;
  secondary_received_copay: number;
  tertiary_received_copay: number;
  primary_submitted_amount: number;
  secondary_submitted_amount: number;
  tertiary_submitted_amount: number;
  gross_profit: number;
}

export interface Prescription {
  id: number;
  created_at: string;
  updated_at: string;
  expiration_date: string;
  inactivated: boolean;
  sig: string;
  sig_code: string;
  daw: string;
  auto_refill: boolean;
  refills: number;
  origin_code: string;
  total_qty_remaining: number;
}

export interface PrescriptionFill {
  patient: {
    id: number;
    first_name: string;
    last_name: string;
  };
  dispensed_item: DispensedItem;
  doctor: Doctor;
  prescription: Prescription;
  fill: Fill;
}

export interface PrescriptionFillsResponse {
  success: boolean;
  message: string;
  total: number;
  fills: PrescriptionFill[];
}

// Dashboard aggregated data
export interface ProviderFillCount {
  doctorId: number;
  doctorName: string;
  npi: string;
  fillCount: number;
}

export interface ProviderGrossProfit {
  doctorId: number;
  doctorName: string;
  npi: string;
  grossProfit: number;
  revenue: number;
  cost: number;
}
