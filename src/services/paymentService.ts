import { apiService } from './api';

export interface PaymentPlan {
  name: string;
  price: number;
  period: string;
  features: string[];
  monthlyDesigns: number;
  highResolution: boolean;
  prioritySupport: boolean;
}

export interface PaymentResponse {
  success: boolean;
  authorization_url?: string;
  reference?: string;
  message?: string;
  plan?: any;
}

export interface SubscriptionStatus {
  plan: string;
  status: string;
  monthlyDesignsLimit: number;
  expiresAt: string;
  highResolutionExports: boolean;
  prioritySupport: boolean;
}

class PaymentService {
  private plans: PaymentPlan[] = [
    {
      name: "Basic",
      price: 999, // $9.99 in cents
      period: "/month",
      features: [
        "20 redesigns per month",
        "Standard resolution downloads",
        "All style options",
        "Email support",
        "Basic color palettes"
      ],
      monthlyDesigns: 20,
      highResolution: false,
      prioritySupport: false
    },
    {
      name: "Pro",
      price: 1999, // $19.99 in cents
      period: "/month",
      features: [
        "40 redesigns per month",
        "High-resolution downloads",
        "All style options",
        "Priority support",
        "Custom color palettes",
        "Room layout suggestions"
      ],
      monthlyDesigns: 40,
      highResolution: true,
      prioritySupport: true
    },
    {
      name: "Business",
      price: 4999, // $49.99 in cents
      period: "/month",
      features: [
        "100 redesigns per month",
        "Everything in Pro",
        "Commercial usage rights",
        "Team collaboration",
        "White-label options",
        "Dedicated account manager"
      ],
      monthlyDesigns: 100,
      highResolution: true,
      prioritySupport: true
    }
  ];

  /**
   * Get all available plans
   */
  getPlans(): PaymentPlan[] {
    return this.plans;
  }

  /**
   * Get plan by name
   */
  getPlanByName(name: string): PaymentPlan | undefined {
    return this.plans.find(plan => plan.name.toLowerCase() === name.toLowerCase());
  }

  /**
   * Initialize payment for a plan
   */
  async initializePayment(planName: string, email: string): Promise<PaymentResponse> {
    try {
      const plan = this.getPlanByName(planName);
      if (!plan) {
        throw new Error('Invalid plan selected');
      }

      // Price is already in cents, no need to multiply
      const response = await (apiService as any).request('/payment/initialize', {
        method: 'POST',
        body: JSON.stringify({
          plan: planName.toLowerCase(),
          email,
          amount: plan.price,
          currency: 'USD'
        })
      });

      return response;
    } catch (error: any) {
      console.error('Payment initialization failed:', error);
      throw error;
    }
  }

  /**
   * Initialize Stripe payment for a plan
   */
  async initializeStripePayment(planName: string, email: string): Promise<any> {
    try {
      const plan = this.getPlanByName(planName);
      if (!plan) {
        throw new Error('Invalid plan selected');
      }

      const response = await (apiService as any).request('/stripe/initialize', {
        method: 'POST',
        body: JSON.stringify({
          plan: planName.toLowerCase(),
          email,
          amount: plan.price,
          currency: 'USD'
        })
      });

      return response;
    } catch (error: any) {
      console.error('Stripe payment initialization failed:', error);
      throw error;
    }
  }

  /**
   * Get user's current subscription
   */
  async getSubscription(): Promise<SubscriptionStatus> {
    try {
      const response = await (apiService as any).request('/payment/subscription', {
        method: 'GET'
      });
      return response.data.subscription;
    } catch (error: any) {
      console.error('Failed to get subscription:', error);
      throw error;
    }
  }

  /**
   * Cancel user's subscription
   */
  async cancelSubscription(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await (apiService as any).request('/payment/cancel', {
        method: 'POST'
      });
      return response;
    } catch (error: any) {
      console.error('Failed to cancel subscription:', error);
      throw error;
    }
  }

  /**
   * Format price for display
   */
  formatPrice(price: number): string {
    return `$${(price / 100).toFixed(2)}`;
  }

  /**
   * Get plan benefits summary
   */
  getPlanBenefits(planName: string): string[] {
    const plan = this.getPlanByName(planName);
    return plan ? plan.features : [];
  }
}

export const paymentService = new PaymentService();
