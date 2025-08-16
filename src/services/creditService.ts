import { apiService } from './api';

export interface CreditStatus {
  credits_remaining: number;
  designs_used_this_month: number;
  designs_used_total: number;
  monthly_limit: number;
  can_create_designs: boolean;
  subscription_plan: string;
  next_reset: string | null;
}

export interface CanCreateDesignResponse {
  can_create_design: boolean;
  credit_status: CreditStatus;
}

class CreditService {
  /**
   * Get user's current credit status
   */
  async getCreditStatus(): Promise<CreditStatus> {
    try {
      console.log('Fetching credit status from API...');
      const response = await apiService.getCreditStatus();

      console.log('Credit status response:', response);
      if (response.success && response.credit_status) {
        return response.credit_status;
      }
      throw new Error(response.message || 'Failed to get credit status');
    } catch (error: any) {
      console.error('Failed to get credit status:', error);
      throw error;
    }
  }

  /**
   * Check if user can create a design
   */
  async canCreateDesign(): Promise<CanCreateDesignResponse> {
    try {
      const response = await apiService.canCreateDesign();

      if (response.success && response.can_create_design !== undefined && response.credit_status) {
        return {
          can_create_design: response.can_create_design,
          credit_status: response.credit_status
        };
      }
      throw new Error(response.message || 'Failed to check design creation ability');
    } catch (error: any) {
      console.error('Failed to check design creation ability:', error);
      throw error;
    }
  }

  /**
   * Reset monthly credits (admin only)
   */
  async resetMonthlyCredits(): Promise<{ success: boolean; message: string; credit_status: CreditStatus }> {
    try {
      const response = await apiService.resetMonthlyCredits();

      if (response.success && response.credit_status) {
        return {
          success: response.success,
          message: response.message,
          credit_status: response.credit_status
        };
      }
      throw new Error(response.message || 'Failed to reset monthly credits');
    } catch (error: any) {
      console.error('Failed to reset monthly credits:', error);
      throw error;
    }
  }

  /**
   * Format credit display
   */
  formatCredits(credits: number): string {
    if (credits === 999999) {
      return '∞ Unlimited';
    }
    if (credits === 0) {
      return '0 credits';
    }
    return `${credits} credits`;
  }

  /**
   * Get credit status message
   */
  getCreditMessage(creditStatus: CreditStatus): string {
    if (creditStatus.subscription_plan === 'admin') {
      return 'You have unlimited access to all features!';
    }

    if (creditStatus.credits_remaining === 0) {
      return 'You have no design credits. Please purchase a subscription plan to create designs.';
    }

    if (creditStatus.credits_remaining < 6) {
      return 'Insufficient design credits. Minimum 6 credits required to create designs. Please purchase more design credits.';
    }

    if (creditStatus.can_create_designs) {
      const designsPossible = Math.floor(creditStatus.credits_remaining / 12);
      return `You have ${creditStatus.credits_remaining} design credits remaining (${designsPossible} designs possible).`;
    } else {
      return 'You have insufficient design credits. Each design costs 12 credits. Please purchase more design credits to continue.';
    }
  }

  /**
   * Get progress percentage for monthly usage
   */
  getMonthlyProgress(creditStatus: CreditStatus): number {
    if (creditStatus.subscription_plan === 'admin') {
      return 0; // Admin has unlimited access
    }

    const used = creditStatus.designs_used_this_month;
    const limit = creditStatus.monthly_limit;
    
    if (limit === 0) return 0;
    
    return Math.min((used / limit) * 100, 100);
  }

  /**
   * Get subscription plan details
   */
  getSubscriptionPlans() {
    return {
      basic: {
        name: 'Basic Plan',
        designs: 30,
        credits: 360,
        price: '$9.99/month'
      },
      pro: {
        name: 'Pro Plan',
        designs: 60,
        credits: 720,
        price: '$19.99/month'
      },
      business: {
        name: 'Business Plan',
        designs: 200,
        credits: 2400,
        price: '$49.99/month'
      }
    };
  }

  /**
   * Check if user can create a design with current credits
   */
  canCreateDesignWithCredits(credits: number): boolean {
    return credits >= 6; // Minimum 6 credits required to start design creation
  }

  /**
   * Get message for insufficient credits
   */
  getInsufficientCreditsMessage(credits: number): string {
    if (credits === 0) {
      return 'Please purchase design credits to create designs.';
    }
    return 'Insufficient design credits. Please purchase more design credits to continue.';
  }
}

export const creditService = new CreditService();
