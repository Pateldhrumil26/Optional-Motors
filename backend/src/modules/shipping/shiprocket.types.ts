export interface ShiprocketCourierOption {
  courierCompanyId: number;
  courierName: string;
  rate: number;
  estimatedDeliveryDays: string;
  etd: string;
  codAvailable: boolean;
  isRecommended: boolean;
  isSurface: boolean;
  rating: number;
}

export interface ServiceabilityResult {
  pickupPincode: string;
  deliveryPincode: string;
  weightKg: number;
  recommendedCourier: ShiprocketCourierOption | null;
  couriers: ShiprocketCourierOption[];
}

export interface ShiprocketAdhocOrderResponse {
  order_id?: number;
  shipment_id?: number;
  status?: string;
  status_code?: number;
  onboarding_completed_now?: number;
  awb_code?: string;
  courier_company_id?: number;
  courier_name?: string;
  message?: string;
}

export interface ShiprocketAwbResponse {
  awb_assign_status?: number;
  message?: string;
  response?: {
    data?: {
      awb_code?: string;
      awb_assign_error?: string;
      courier_company_id?: number;
      courier_name?: string;
    };
  };
}

export interface ShiprocketConnectionStatus {
  mode: 'test' | 'live' | 'unconfigured';
  testMode: boolean;
  hasCredentials: boolean;
  maskedEmail: string | null;
  pickupLocation: string;
  pickupPincode: string;
  pickupPincodeValid: boolean;
  webhookConfigured: boolean;
  baseUrl: string;
  statusLabel: string;
  summaryMessage: string;
  issues: string[];
}

export interface ShiprocketConnectionTestResult extends ShiprocketConnectionStatus {
  liveAuthOk: boolean;
  testedAt: string;
  testResultTitle: string;
  testResultMessage: string;
  availablePickupLocations?: string[];
}

export interface ShiprocketWebhookPayload {
  awb?: string;
  courier_name?: string;
  current_status?: string;
  current_timestamp?: string;
  order_id?: string | number;
  shipment_id?: number;
  sr_order_id?: number;
  etd?: string;
  scans?: Array<{
    date?: string;
    status?: string;
    activity?: string;
    location?: string;
  }>;
}
