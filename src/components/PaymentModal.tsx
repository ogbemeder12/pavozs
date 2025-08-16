import React, { useState } from 'react';
import { X, CreditCard, Shield, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { paymentService, PaymentPlan, PaymentResponse } from '@/services/paymentService';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlan: PaymentPlan | null;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, selectedPlan }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [paymentStep, setPaymentStep] = useState<'form' | 'processing' | 'success' | 'error'>('form');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'paystack' | 'stripe'>('paystack');
  
  const { user } = useAuth();
  const { toast } = useToast();

  // Set user's email if available
  React.useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  if (!isOpen || !selectedPlan) return null;

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setErrorMessage('Please enter your email address');
      return;
    }

    setIsLoading(true);
    setPaymentStep('processing');
    setErrorMessage('');

    try {
      console.log('Initializing payment for plan:', selectedPlan.name, 'with email:', email, 'using:', selectedPaymentMethod);
      
             // Only Paystack is available for now
       const response: PaymentResponse = await paymentService.initializePayment(
         selectedPlan.name,
         email
       );

       if (response.success && response.authorization_url) {
         console.log('Redirecting to Paystack:', response.authorization_url);
         window.location.href = response.authorization_url;
       } else {
         throw new Error(response.message || 'Paystack payment initialization failed');
       }
    } catch (error: any) {
      console.error('Payment error:', error);
      setErrorMessage(error.message || 'Payment initialization failed');
      setPaymentStep('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (paymentStep === 'processing') return; // Prevent closing during payment
    setPaymentStep('form');
    setErrorMessage('');
    onClose();
  };

  const formatPrice = (price: number) => {
    return `$${(price / 100).toFixed(2)}`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Complete Payment</h2>
            <p className="text-sm text-gray-600">Secure payment powered by Paystack & Stripe</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            disabled={paymentStep === 'processing'}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6">
                     {paymentStep === 'form' && (
             <>
               {/* Plan Summary */}
               <Card className="mb-6 border-2 border-design-purple/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg text-design-purple">
                      {selectedPlan.name} Plan
                    </CardTitle>
                    <Badge variant="secondary" className="bg-design-purple/10 text-design-purple">
                      {selectedPlan.period}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm text-gray-600">
                    {selectedPlan.monthlyDesigns} redesigns per month
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900 mb-2">
                    {formatPrice(selectedPlan.price)}
                  </div>
                  <div className="space-y-2">
                    {selectedPlan.features.slice(0, 3).map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        {feature}
                      </div>
                    ))}
                    {selectedPlan.features.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{selectedPlan.features.length - 3} more features
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

                             {/* Payment Method Selection */}
               <div className="space-y-3">
                 <Label className="text-sm font-medium text-gray-700">
                   Payment Method
                 </Label>
                 <div className="grid grid-cols-2 gap-3">
                   <button
                     type="button"
                     onClick={() => setSelectedPaymentMethod('paystack')}
                     className={`p-3 border-2 rounded-lg text-sm font-medium transition-all ${
                       selectedPaymentMethod === 'paystack'
                         ? 'border-design-purple bg-design-purple/10 text-design-purple'
                         : 'border-gray-200 hover:border-gray-300 text-gray-600'
                     }`}
                   >
                     <div className="flex items-center gap-2">
                       <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                         <span className="text-white text-xs font-bold">₦</span>
                       </div>
                       <div>
                         <div className="font-semibold">Paystack</div>
                         <div className="text-xs opacity-75">Nigeria & Africa</div>
                       </div>
                     </div>
                   </button>
                   
                                       <button
                      type="button"
                      onClick={() => {
                        setSelectedPaymentMethod('stripe');
                        setErrorMessage('Stripe payments coming soon! Please use Paystack for now.');
                        setPaymentStep('error');
                      }}
                      className="p-3 border-2 rounded-lg text-sm font-medium transition-all border-gray-200 hover:border-gray-300 text-gray-600 opacity-60 cursor-not-allowed"
                      disabled
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">💳</span>
                        </div>
                        <div>
                          <div className="font-semibold">Stripe</div>
                          <div className="text-xs opacity-75">Coming Soon</div>
                        </div>
                      </div>
                    </button>
                 </div>
               </div>

               {/* Payment Form */}
               <form onSubmit={handlePayment} className="space-y-4">
                 <div>
                   <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                     Email Address
                   </Label>
                   <Input
                     id="email"
                     type="email"
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     placeholder="your@email.com"
                     required
                     className="mt-1"
                   />
                   <p className="text-xs text-gray-500 mt-1">
                     Payment confirmation will be sent to this email
                   </p>
                 </div>

                {/* Security Notice */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-medium text-blue-900">Secure Payment</h4>
                      <p className="text-xs text-blue-700 mt-1">
                        Your payment is secured by Paystack with bank-level encryption. 
                        We never store your card details.
                      </p>
                    </div>
                  </div>
                </div>

                                 {/* Payment Button */}
                 <Button
                   type="submit"
                   disabled={isLoading || !email || selectedPaymentMethod === 'stripe'}
                   className="w-full bg-gradient-to-r from-design-purple to-design-gold text-white font-semibold py-3 rounded-xl hover:from-design-purple/90 hover:to-design-gold/90 disabled:opacity-50"
                 >
                   {isLoading ? (
                     <div className="flex items-center gap-2">
                       <Loader2 className="w-4 h-4 animate-spin" />
                       Processing...
                     </div>
                   ) : selectedPaymentMethod === 'stripe' ? (
                     <div className="flex items-center gap-2">
                       <CreditCard className="w-4 h-4" />
                       Coming Soon
                     </div>
                   ) : (
                     <div className="flex items-center gap-2">
                       <CreditCard className="w-4 h-4" />
                       Pay {formatPrice(selectedPlan.price)} with Paystack
                     </div>
                   )}
                 </Button>
              </form>
            </>
          )}

          

           {paymentStep === 'processing' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Initializing Payment
              </h3>
              <p className="text-gray-600">
                Please wait while we redirect you to the secure payment page...
              </p>
            </div>
          )}

                     {paymentStep === 'success' && (
             <div className="text-center py-8">
               <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                 <CheckCircle className="w-8 h-8 text-green-600" />
               </div>
               <h3 className="text-lg font-semibold text-gray-900 mb-2">
                 Payment Successful!
               </h3>
               <p className="text-gray-600 mb-4">
                 Your subscription has been activated. You can now access all features.
               </p>
               <Button
                 onClick={handleClose}
                 className="bg-design-purple text-white hover:bg-design-purple/90"
               >
                 Continue to Dashboard
               </Button>
             </div>
           )}

           {paymentStep === 'error' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Payment Failed
              </h3>
              <p className="text-red-600 mb-4">
                {errorMessage}
              </p>
              <Button
                onClick={() => setPaymentStep('form')}
                className="bg-design-purple text-white hover:bg-design-purple/90"
              >
                Try Again
              </Button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <Shield className="w-3 h-3" />
            Powered by Paystack • Bank-level security
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
