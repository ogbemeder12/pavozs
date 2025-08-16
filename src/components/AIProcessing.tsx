
import { useState, useEffect } from 'react';
import { Sparkles, Wand2, Palette, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import DesignResults from './DesignResults';
import { processRoomDesign } from '@/services/aiApi';
import { useToast } from '@/hooks/use-toast';

interface AIProcessingProps {
  uploadedImage: string | null;
  selectedStyle: string | null;
  lifestyleAnswers: any;
  onComplete?: (result: { generatedImage: string; aiDescription: string }) => void; // Optional prop for guest design flow
}

const AIProcessing = ({ uploadedImage, selectedStyle, lifestyleAnswers, onComplete }: AIProcessingProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [aiDescription, setAiDescription] = useState<string | null>(null);
  const { toast } = useToast();

  const steps = [
    {
      icon: Sparkles,
      title: 'Analyzing your room',
      description: 'Our AI is studying your space layout and current design...',
      duration: 3000
    },
    {
      icon: Palette,
      title: 'Applying your style preferences',
      description: `Creating a ${selectedStyle} design that matches your taste...`,
      duration: 4000
    },
    {
      icon: Wand2,
      title: 'Personalizing for your lifestyle',
      description: 'Adding elements perfect for your daily life and needs...',
      duration: 3000
    },
    {
      icon: CheckCircle,
      title: 'Finishing touches',
      description: 'Adding the final details and generating your description...',
      duration: 2000
    }
  ];

  useEffect(() => {
    const processDesign = async () => {
      try {
        // Convert uploadedImage (base64) to File object
        if (!uploadedImage) {
          throw new Error('No image uploaded');
        }

        const imageFile = await base64ToFile(uploadedImage, 'room.jpg');

        // Process the design using AI APIs
        const result = await processRoomDesign(imageFile, selectedStyle || 'modern', lifestyleAnswers);

        setGeneratedImage(result.generatedImage);
        setAiDescription(result.aiDescription);

        // If onComplete is provided (guest design flow), call it
        if (onComplete) {
          onComplete(result);
        } else {
          // Regular flow - show results after processing
          setTimeout(() => setShowResults(true), 1000);
        }
      } catch (error) {
        console.error('AI processing error:', error);
        setProcessingError(error instanceof Error ? error.message : 'Processing failed');
        toast({
          title: "Processing Failed",
          description: "There was an error processing your design. Please try again.",
          variant: "destructive",
        });
      }
    };

    // Start processing when component mounts
    processDesign();
  }, [uploadedImage, selectedStyle, lifestyleAnswers, toast, onComplete]);

  // Helper function to convert base64 to File
  const base64ToFile = async (base64String: string, filename: string): Promise<File> => {
    try {
      const response = await fetch(base64String);
      if (!response.ok) {
        throw new Error(`Failed to fetch base64 image: ${response.status}`);
      }
      const blob = await response.blob();
      return new File([blob], filename, { type: 'image/jpeg' });
    } catch (error) {
      console.error('Error converting base64 to file:', error);
      throw new Error('Failed to process uploaded image');
    }
  };

  if (showResults && generatedImage && aiDescription && !onComplete) {
    return (
      <DesignResults
        originalImage={uploadedImage}
        selectedStyle={selectedStyle}
        lifestyleAnswers={lifestyleAnswers}
        generatedImage={generatedImage}
        aiDescription={aiDescription}
      />
    );
  }

  if (processingError) {
    return (
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-2xl">⚠️</span>
            </div>
            <h1 className="text-4xl font-bold text-white mb-4">
              Processing Failed
            </h1>
            <p className="text-xl text-white/80 mb-6">
              {processingError}
            </p>
            <Button
              onClick={() => window.location.reload()}
              className="bg-white text-design-navy hover:bg-gray-100"
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-4">
      <div className="max-w-2xl mx-auto text-center">
        {/* Header */}
        <div className="mb-12">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center animate-glow">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">
            Creating Your Perfect Design
          </h1>
          <p className="text-xl text-white/80">
            Our AI is working its magic on your space...
          </p>
        </div>

        {/* Progress Steps */}
        <div className="space-y-6">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;
            
            return (
              <Card
                key={index}
                className={`p-6 transition-all duration-500 ${
                  isActive
                    ? 'glass-effect border-design-purple/50 glow-box transform scale-105'
                    : isCompleted
                    ? 'bg-design-purple/10 border-design-purple/30'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                      isActive
                        ? 'bg-gradient-to-r from-design-purple to-design-gold animate-glow'
                        : isCompleted
                        ? 'bg-design-purple'
                        : 'bg-white/20'
                    }`}
                  >
                    <StepIcon className="w-6 h-6 text-white" />
                  </div>
                  
                  <div className="text-left flex-1">
                    <h3
                      className={`text-lg font-semibold transition-colors duration-500 ${
                        isActive || isCompleted ? 'text-white' : 'text-white/60'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p
                      className={`text-sm transition-colors duration-500 ${
                        isActive ? 'text-white/90' : 'text-white/50'
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                  
                  {isCompleted && (
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  )}
                </div>
                
                {isActive && (
                  <div className="mt-4">
                    <div className="w-full bg-white/20 rounded-full h-2">
                      <div className="bg-gradient-to-r from-design-purple to-design-gold h-2 rounded-full animate-pulse w-full" />
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Bottom text */}
        <div className="mt-12 glass-effect rounded-lg p-4">
          <p className="text-white/80 text-sm">
            ⏱️ This usually takes 10-20 seconds • 🎨 Creating something amazing just for you
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIProcessing;
