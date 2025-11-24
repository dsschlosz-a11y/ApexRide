/**
 * Peach Payments Integration Service
 * 
 * This module handles secure communication with Peach Payments API.
 * Uses COPYandPAY integration for PCI compliance.
 * 
 * Documentation: https://developer.peachpayments.com/
 */

interface PeachPaymentResponse {
  result: {
    code: string;
    description: string;
  };
  id: string;
  amount: string;
  currency: string;
  registrationId?: string;
  card?: {
    bin: string;
    last4Digits: string;
    holder: string;
    expiryMonth: string;
    expiryYear: string;
    brand: string;
  };
  timestamp: string;
}

interface PeachCheckoutResponse {
  id: string;
  checkoutId: string;
}

export class PeachPaymentsService {
  private baseUrl: string;
  private entityId: string;
  private accessToken: string;

  constructor() {
    const isTestMode = process.env.PEACH_TEST_MODE !== "false";
    
    this.baseUrl = isTestMode 
      ? "https://eft.ppay.io/api/v1" 
      : "https://eft.ppay.io/api/v1";
    
    this.entityId = process.env.PEACH_ENTITY_ID || "";
    this.accessToken = process.env.PEACH_ACCESS_TOKEN || "";
    
    if (!this.entityId || !this.accessToken) {
      console.warn("Peach Payments credentials not configured. Set PEACH_ENTITY_ID and PEACH_ACCESS_TOKEN environment variables.");
    }
  }

  /**
   * Prepare a checkout session for COPYandPAY widget
   * Returns a checkout ID that the frontend widget will use
   */
  async prepareCheckout(amount: string, merchantReference: string): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/checkouts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Authorization": `Bearer ${this.accessToken}`,
        },
        body: new URLSearchParams({
          entityId: this.entityId,
          amount,
          currency: "ZAR",
          paymentType: "DB",
          merchantTransactionId: merchantReference,
          "customer.givenName": "Rider",
          "customer.surname": "ApexRide",
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Peach Payments checkout failed: ${response.status} - ${errorText}`);
      }

      const data: PeachCheckoutResponse = await response.json();
      return data.id;
    } catch (error) {
      console.error("Error preparing Peach Payments checkout:", error);
      throw new Error("Failed to prepare payment");
    }
  }

  /**
   * Get payment status after widget completes
   * Verifies the payment was successful
   */
  async getPaymentStatus(checkoutId: string): Promise<PeachPaymentResponse> {
    try {
      const response = await fetch(
        `${this.baseUrl}/checkouts/${checkoutId}/payment?entityId=${this.entityId}`,
        {
          headers: {
            "Authorization": `Bearer ${this.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Peach Payments status check failed: ${response.status} - ${errorText}`);
      }

      const data: PeachPaymentResponse = await response.json();
      return data;
    } catch (error) {
      console.error("Error checking Peach Payments status:", error);
      throw new Error("Failed to check payment status");
    }
  }

  /**
   * Charge a registered card (tokenized payment)
   * Used for riders who have saved cards
   */
  async chargeRegisteredCard(
    registrationId: string,
    amount: string,
    merchantReference: string
  ): Promise<PeachPaymentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/registrations/${registrationId}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Authorization": `Bearer ${this.accessToken}`,
        },
        body: new URLSearchParams({
          entityId: this.entityId,
          amount,
          currency: "ZAR",
          paymentType: "DB",
          merchantTransactionId: merchantReference,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Peach Payments charge failed: ${response.status} - ${errorText}`);
      }

      const data: PeachPaymentResponse = await response.json();
      return data;
    } catch (error) {
      console.error("Error charging registered card:", error);
      throw new Error("Failed to process payment");
    }
  }

  /**
   * Check if a payment result code indicates success
   * Peach uses regex patterns for success codes
   */
  isPaymentSuccessful(resultCode: string): boolean {
    // Success codes: ^(000\.000\.|000\.100\.1|000\.[36])
    // Pending codes: ^(000\.200)
    const successPattern = /^(000\.000\.|000\.100\.1|000\.[36])/;
    const pendingPattern = /^(000\.200)/;
    
    return successPattern.test(resultCode) || pendingPattern.test(resultCode);
  }

  /**
   * Generate checkout script URL for COPYandPAY widget
   * Used in frontend to load the payment widget
   */
  getCheckoutScriptUrl(): string {
    const isTestMode = process.env.PEACH_TEST_MODE !== "false";
    return isTestMode
      ? "https://eu-test.oppwa.com/v1/paymentWidgets.js?checkoutId="
      : "https://oppwa.com/v1/paymentWidgets.js?checkoutId=";
  }
}

export const peachPayments = new PeachPaymentsService();
