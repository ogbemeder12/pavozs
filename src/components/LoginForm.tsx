import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      await login(email, password);
      toast({
        title: "Login Successful!",
        description: "Welcome back!",
      });
    } catch (error: any) {
      console.error('Login error:', error);
      console.error('Error response:', error.response);
      console.error('Error data:', error.response?.data);
      
      let errorMessage = "Login failed. Please try again.";
      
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
        title: "Login Failed",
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
        <CardTitle className="text-2xl font-bold text-design-navy">Welcome Back</CardTitle>
        <CardDescription>Sign in to your account to continue</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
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
              placeholder="Enter your password"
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
            {isLoading ? "Signing In..." : "Sign In"}
          </Button>
        </form>
        
        <div className="mt-4 text-center">
          <p className="text-sm text-design-navy/70">
            Don't have an account?{' '}
            <button
              onClick={onSwitchToRegister}
              className="text-design-purple hover:underline font-medium"
            >
              Sign up here
            </button>
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LoginForm;
