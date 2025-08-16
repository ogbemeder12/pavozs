
import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Download, Share2, Heart, Save, Sparkles, Home, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import Portfolio from './Portfolio';
import SavePromptDialog from './SavePromptDialog';
import { designApi } from '@/services/designApi';

interface DesignResultsProps {
  originalImage: string | null;
  selectedStyle: string | null;
  lifestyleAnswers: any;
  generatedImage?: string | null;
  aiDescription?: string | null;
}

const DesignResults = ({ originalImage, selectedStyle, lifestyleAnswers, generatedImage: propGeneratedImage, aiDescription: propAiDescription }: DesignResultsProps) => {
  const [showPortfolio, setShowPortfolio] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);
  const [showDebugPanel, setShowDebugPanel] = useState(false);
  const [lastError, setLastError] = useState<any>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Use provided AI-generated data or fall back to mock data
  const generatedImage = propGeneratedImage || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop";
  
  const aiDescription = propAiDescription || `This stunning ${selectedStyle} design transforms your space into a perfect blend of style and functionality. 
  
  The redesign features clean lines and a sophisticated color palette that creates an atmosphere of modern elegance. Key elements include comfortable seating arrangements perfect for ${lifestyleAnswers.roomUsage}, premium materials that are ${lifestyleAnswers.hasPets === 'yes' ? 'pet-friendly and durable' : 'luxurious and refined'}, and a layout optimized for ${lifestyleAnswers.hasKids === 'yes' ? 'family life with child-safe elements' : 'adult living with sophisticated touches'}.
  
  The design stays within your ${lifestyleAnswers.budget} budget range while maximizing impact through strategic furniture placement and carefully curated accessories that reflect the ${selectedStyle} aesthetic.`;

  // Function to upload image and get URL
  const uploadImageToServer = async (imageData: string, filename: string): Promise<string> => {
    try {
      // Convert base64 to blob
      const response = await fetch(imageData);
      const blob = await response.blob();

      // Create file
      const file = new File([blob], filename, { type: 'image/jpeg' });

      // Upload to server
      const formData = new FormData();
      formData.append('image', file);

      const uploadResponse = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload image');
      }

      const result = await uploadResponse.json();
      return result.imageUrl;
    } catch (error) {
      console.error('Image upload error:', error);
      // Fallback to storing a placeholder URL if upload fails
      return `https://via.placeholder.com/800x600/cccccc/666666?text=${encodeURIComponent(filename)}`;
    }
  };

  const handleSave = async () => {
    try {
      console.log('🔄 DESIGN RESULTS - Starting save process...');
      console.log('🔄 DESIGN RESULTS - Original image type:', typeof originalImage);
      console.log('🔄 DESIGN RESULTS - Generated image type:', typeof generatedImage);

      // Upload images and get URLs instead of storing base64
      console.log('🔄 DESIGN RESULTS - Uploading original image...');
      const originalImageUrl = await uploadImageToServer(
        originalImage || '',
        `original-${selectedStyle}-${Date.now()}.jpg`
      );
      console.log('✅ DESIGN RESULTS - Original image uploaded:', originalImageUrl);

      console.log('🔄 DESIGN RESULTS - Uploading generated image...');
      const generatedImageUrl = await uploadImageToServer(
        generatedImage,
        `generated-${selectedStyle}-${Date.now()}.jpg`
      );
      console.log('✅ DESIGN RESULTS - Generated image uploaded:', generatedImageUrl);

      // Generate a title based on the style and room usage
      const roomType = lifestyleAnswers.roomType || lifestyleAnswers.roomUsage || 'room';
      const title = `${selectedStyle} ${roomType.charAt(0).toUpperCase() + roomType.slice(1)} Design`;

      console.log('🔄 DESIGN RESULTS - Saving design with URLs:', {
        title,
        style: selectedStyle,
        originalImage: originalImageUrl,
        generatedImage: generatedImageUrl,
        description: aiDescription?.substring(0, 100) + '...'
      });

      // Save the design with image URLs instead of base64 data
      const savedDesign = await designApi.saveDesign({
        title,
        style: selectedStyle || 'Unknown Style',
        originalImage: originalImageUrl, // Now storing URL instead of base64
        generatedImage: generatedImageUrl, // Now storing URL instead of base64
        description: aiDescription,
        lifestyleAnswers
      });

      console.log('✅ DESIGN RESULTS - Design saved successfully:', savedDesign);

      setIsSaved(true);
      setShowSavePrompt(false);

      toast({
        title: "Design Saved!",
        description: `"${savedDesign.title}" has been added to your portfolio.`,
      });
    } catch (error: any) {
      console.error('❌ DESIGN RESULTS - Error saving design:', error);

      // Store error details for debug panel
      setLastError(error);
      setShowDebugPanel(true);

      // Enhanced error logging with all available details
      if (error.response) {
        console.error('📊 DESIGN RESULTS - Backend response details:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          validationErrors: error.validationErrors,
          originalMessage: error.originalMessage
        });
      }

      // Log the full error object for debugging
      console.error('🔍 DESIGN RESULTS - Full error object:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
        response: error.response,
        status: error.status
      });

      // Show the actual backend error message
      let errorMessage = "There was an error saving your design. Please try again.";

      if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.validationErrors) {
        // Handle validation errors from Laravel
        const validationErrors = Object.values(error.validationErrors).flat();
        errorMessage = `Validation errors: ${validationErrors.join(', ')}`;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.status === 500) {
        errorMessage = `Server error (${error.response.status}): ${error.response.statusText}. Check backend logs for details.`;
      } else if (error.response?.status === 422) {
        errorMessage = `Validation error (${error.response.status}): Please check your input data.`;
      }

      toast({
        title: "Save Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleSaveFromPrompt = async () => {
    await handleSave();
    // If there was a pending navigation, execute it after saving
    if (pendingNavigation) {
      navigate(pendingNavigation);
      setPendingNavigation(null);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Check out my AI room design!',
        text: 'I just created this amazing room design with AI',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link Copied!",
        description: "Share this link to show off your design.",
      });
    }
  };

  const handleDownload = async () => {
    try {
      // Create a canvas to combine before/after images
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Canvas context not available');
      }

      // Load both images
      const beforeImg = new Image();
      const afterImg = new Image();

      beforeImg.crossOrigin = 'anonymous';
      afterImg.crossOrigin = 'anonymous';

      await new Promise((resolve, reject) => {
        beforeImg.onload = () => resolve(true);
        beforeImg.onerror = reject;
        beforeImg.src = originalImage || '';
      });

      await new Promise((resolve, reject) => {
        afterImg.onload = () => resolve(true);
        afterImg.onerror = reject;
        afterImg.src = generatedImage;
      });

      // Set canvas dimensions (side by side)
      const imgWidth = Math.max(beforeImg.width, afterImg.width);
      const imgHeight = Math.max(beforeImg.height, afterImg.height);
      canvas.width = imgWidth * 2;
      canvas.height = imgHeight;

      // Draw images side by side
      ctx.drawImage(beforeImg, 0, 0, imgWidth, imgHeight);
      ctx.drawImage(afterImg, imgWidth, 0, imgWidth, imgHeight);

      // Add labels
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('BEFORE', imgWidth / 2, 40);
      ctx.fillText('AFTER', imgWidth + imgWidth / 2, 40);

      // Convert to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${selectedStyle}-room-design-before-after.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);

          toast({
            title: "Download Complete!",
            description: "Your before/after design has been downloaded.",
          });
        }
      }, 'image/png');
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: "Download Failed",
        description: "There was an error downloading your design. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleStartNew = () => {
    if (!isSaved) {
      setPendingNavigation('/upload');
      setShowSavePrompt(true);
    } else {
      navigate('/upload');
    }
  };

  const handleViewPortfolio = () => {
    if (!isSaved) {
      setPendingNavigation('/portfolio');
      setShowSavePrompt(true);
    } else {
      setShowPortfolio(true);
    }
  };

  const handleConfirmExit = () => {
    setShowSavePrompt(false);
    setPendingNavigation(null);
    if (pendingNavigation) {
      navigate(pendingNavigation);
    } else {
      navigate('/');
    }
  };

  const handleCancelPrompt = () => {
    setShowSavePrompt(false);
    setPendingNavigation(null);
  };

  // Prevent browser back/forward navigation without saving
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isSaved) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    const handlePopState = (e: PopStateEvent) => {
      if (!isSaved) {
        e.preventDefault();
        setShowSavePrompt(true);
        // Push the current state back to prevent navigation
        window.history.pushState(null, '', window.location.pathname);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Save with Ctrl+S (Windows) or Cmd+S (Mac)
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (!isSaved) {
          handleSave();
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);

    // Push current state to history
    window.history.pushState(null, '', window.location.pathname);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSaved]);

  if (showPortfolio) {
    return <Portfolio onBack={() => setShowPortfolio(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-design-cream via-white to-design-purple/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-8 h-8 text-design-gold animate-glow" />
            <h1 className="text-4xl font-bold text-design-navy">Your AI Design is Ready!</h1>
          </div>
          <p className="text-lg text-design-navy/70">
            Here's your personalized room transformation
          </p>
        </div>

        {/* Unsaved Warning Banner */}
        {!isSaved && (
          <div className="max-w-4xl mx-auto mb-8">
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-orange-800">Design Not Saved</h3>
                    <p className="text-sm text-orange-700">
                      Save your design to your portfolio to prevent losing your work.
                      <span className="font-medium"> Press Ctrl+S to save quickly.</span>
                    </p>
                  </div>
                  <Button
                    onClick={handleSave}
                    size="sm"
                    className="bg-orange-600 text-white hover:bg-orange-700"
                  >
                    <Save className="w-3 h-3 mr-1" />
                    Save Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Before/After Comparison */}
        <div className="max-w-6xl mx-auto mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Before */}
            <Card className="overflow-hidden">
              <div className="relative">
                <img
                  src={originalImage || ''}
                  alt="Original room"
                  className="w-full h-64 md:h-80 object-cover"
                />
                <Badge className="absolute top-4 left-4 bg-design-navy text-white">
                  BEFORE
                </Badge>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-design-navy mb-2">Your Original Room</h3>
                <p className="text-sm text-design-navy/60">The starting point for your transformation</p>
              </div>
            </Card>

            {/* After */}
            <Card className="overflow-hidden border-2 border-design-purple glow-box">
              <div className="relative">
                <img
                  src={generatedImage}
                  alt="AI redesigned room"
                  className="w-full h-64 md:h-80 object-cover"
                />
                <Badge className="absolute top-4 left-4 bg-gradient-to-r from-design-purple to-design-gold text-white">
                  AFTER ✨
                </Badge>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-design-navy mb-2">Your AI-Generated Design</h3>
                <p className="text-sm text-design-navy/60">Transformed with {selectedStyle} style</p>
              </div>
            </Card>
          </div>
        </div>

        {/* Design Description */}
        <div className="max-w-4xl mx-auto mb-12">
          <Card className="p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-design-navy">Design Story</h2>
            </div>
            
            <div className="prose prose-lg max-w-none text-design-navy/80">
              {aiDescription.split('\n\n').map((paragraph, index) => (
                <p key={index} className="mb-4">{paragraph}</p>
              ))}
            </div>

            {/* Style Tags */}
            <div className="flex flex-wrap gap-2 mt-6">
              <Badge variant="secondary" className="bg-design-purple/10 text-design-purple">
                {selectedStyle} Style
              </Badge>
              <Badge variant="secondary" className="bg-design-gold/10 text-design-navy">
                {lifestyleAnswers.budget} Budget
              </Badge>
              {lifestyleAnswers.hasKids === 'yes' && (
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  Child-Friendly
                </Badge>
              )}
              {lifestyleAnswers.hasPets === 'yes' && (
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Pet-Friendly
                </Badge>
              )}
              <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                {lifestyleAnswers.roomUsage}
              </Badge>
            </div>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-y-4 mb-8">
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              onClick={handleSave}
              variant={isSaved ? "secondary" : "default"}
              className={isSaved ? "bg-green-100 text-green-800" : "bg-design-purple text-white hover:bg-design-purple/90"}
            >
              {isSaved ? <><Save className="w-4 h-4 mr-2" />Saved!</> : <><Heart className="w-4 h-4 mr-2" />Save to Portfolio</>}
            </Button>
            
            <Button
              onClick={handleShare}
              variant="outline"
              className="border-design-navy text-design-navy hover:bg-design-navy hover:text-white"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Design
            </Button>
            
            <Button
              onClick={handleDownload}
              variant="outline"
              className="border-design-gold text-design-navy hover:bg-design-gold hover:text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Image
            </Button>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Button
              onClick={handleViewPortfolio}
              variant="ghost"
              className="text-design-navy hover:bg-design-navy/10"
            >
              <Home className="w-4 h-4 mr-2" />
              View My Portfolio
            </Button>
            
            <Button
              onClick={handleStartNew}
              size="lg"
              className="bg-gradient-to-r from-design-purple to-design-gold text-white px-8 hover:scale-105 transition-transform"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Create Another Design
            </Button>

            {/* Debug Button - Only show in development */}
            {process.env.NODE_ENV === 'development' && (
              <Button
                onClick={() => setShowDebugPanel(!showDebugPanel)}
                variant="outline"
                size="sm"
                className="border-gray-300 text-gray-600 hover:bg-gray-100"
              >
                {showDebugPanel ? 'Hide Debug' : 'Show Debug'}
              </Button>
            )}
          </div>
        </div>


        {/* CTA for more features */}
        <Card className="max-w-2xl mx-auto p-8 text-center bg-gradient-to-r from-design-purple/5 to-design-gold/5 border-design-purple/20">
          <h3 className="text-xl font-bold text-design-navy mb-2">Love your design?</h3>
          <p className="text-design-navy/70 mb-4">
            Create unlimited designs and build your personal portfolio to showcase your style evolution.
          </p>
          <Button className="bg-design-navy text-white hover:bg-design-navy/90">
            Explore More Features
          </Button>
        </Card>
      </div>

      {/* Save Prompt Dialog */}
      <SavePromptDialog
        isOpen={showSavePrompt}
        onSave={handleSaveFromPrompt}
        onCancel={handleCancelPrompt}
        onConfirmExit={handleConfirmExit}
      />
    </div>
  );
};

export default DesignResults;
