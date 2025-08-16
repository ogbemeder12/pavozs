import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onSwitchToLogin }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!firstName || !lastName || !email || !password) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      await register(firstName, lastName, email, password);
      toast({
        title: "Registration Successful!",
        description: "Welcome to Space Craft Ideas!",
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      console.error('Error response:', error.response);
      console.error('Error data:', error.response?.data);
      
      let errorMessage = "Registration failed. Please try again.";
      
      // Extract the actual error message from Laravel backend
      if (error.response?.data) {
        const responseData = error.response.data;
        console.log('Response data:', responseData);
        
        // Handle Laravel validation errors
        if (responseData.errors && typeof responseData.errors === 'object') {
          const validationErrors = Object.values(responseData.errors).flat();
          errorMessage = validationErrors.join(', ');
          console.log('Validation errors:', validationErrors);
        }
        // Handle Laravel error messages
        else if (responseData.message) {
          errorMessage = responseData.message;
          console.log('Error message:', responseData.message);
        }
        // Handle HTTP error messages
        else if (responseData.error) {
          errorMessage = responseData.error;
          console.log('HTTP error:', responseData.error);
        }
        // Handle other error formats
        else if (typeof responseData === 'string') {
          errorMessage = responseData;
        }
      }
      // Fallback to error.message if no response data
      else if (error.message) {
        errorMessage = error.message;
        console.log('Fallback error message:', error.message);
      }
      
      console.log('Final error message:', errorMessage);
      
      toast({
        title: "Registration Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold text-design-navy">Create Account</CardTitle>
        <CardDescription>Join us and start designing your perfect space</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="firstName" className="text-sm font-medium text-design-navy">
                First Name
              </label>
              <Input
                id="firstName"
                type="text"
                placeholder="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="border-design-purple/20 focus:border-design-purple"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="lastName" className="text-sm font-medium text-design-navy">
                Last Name
              </label>
              <Input
                id="lastName"
                type="text"
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="border-design-purple/20 focus:border-design-purple"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-design-navy">
              Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-design-purple/20 focus:border-design-purple"
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-design-navy">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border-design-purple/20 focus:border-design-purple"
            />
          </div>
          
          <Button
            type="submit"
            className="w-full bg-design-purple text-white hover:bg-design-purple/90"
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </Button>
        </form>
        
        <div className="mt-4 text-center">
          <p className="text-sm text-design-navy/70">
            Already have an account?{' '}
            <button
              onClick={onSwitchToLogin}
              className="text-design-purple hover:underline font-medium"
            >
              Sign in here
            </button>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default RegisterForm;
