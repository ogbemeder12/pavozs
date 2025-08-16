import { useState, useEffect } from 'react';
import { ArrowLeft, Upload, Camera, Wand2, Sparkles, AlertTriangle, Lock, CheckCircle, Zap, Download, Share2, Heart, Save, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import StyleSelector from '@/components/StyleSelector';
import LifestyleQuestions from '@/components/LifestyleQuestions';
import AIProcessing from '@/components/AIProcessing';
import { processRoomDesign } from '@/services/aiApi';

const GuestDesign = () => {
  const [step, setStep] = useState<'upload' | 'style' | 'lifestyle' | 'processing' | 'results' | 'limit-reached'>('upload');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [lifestyleAnswers, setLifestyleAnswers] = useState<any>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [aiDescription, setAiDescription] = useState<string | null>(null);
  const [hasUsedGuestDesign, setHasUsedGuestDesign] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Check if user has already used their guest design
  useEffect(() => {
    const guestDesignUsed = localStorage.getItem('guestDesignUsed');
    if (guestDesignUsed === 'true') {
      setHasUsedGuestDesign(true);
      setStep('limit-reached');
    }
  }, []);

  const handleImageUpload = (image: string) => {
    setUploadedImage(image);
    setStep('style');
  };

  const handleStyleSelection = (style: string) => {
    setSelectedStyle(style);
    setStep('lifestyle');
  };

  const handleLifestyleSubmit = async (answers: any) => {
    setLifestyleAnswers(answers);
    setStep('processing');
    
    try {
      // Convert base64 to File object
      const response = await fetch(uploadedImage!);
      const blob = await response.blob();
      const imageFile = new File([blob], 'room.jpg', { type: 'image/jpeg' });

      // Use the same AI processing as the dashboard
      const result = await processRoomDesign(imageFile, selectedStyle!, answers);
      
      setGeneratedImage(result.generatedImage);
      setAiDescription(result.aiDescription);
      setStep('results');
      
      // Mark guest design as used
      localStorage.setItem('guestDesignUsed', 'true');
      setHasUsedGuestDesign(true);
      
      toast({
        title: "Design Complete!",
        description: "Your guest design has been generated successfully.",
      });
    } catch (error) {
      console.error('Guest design generation error:', error);
      toast({
        title: "Generation Failed",
        description: "There was an error generating your design. Please try again.",
        variant: "destructive",
      });
      setStep('lifestyle');
    }
  };

  const handleCreateAccount = () => {
    navigate('/signup');
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  // Guest design button handlers
  const handleSave = () => {
    // Redirect to signup for guest users
    navigate('/signup');
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `My ${selectedStyle} Room Design`,
          text: `Check out this amazing AI-generated ${selectedStyle} design for my room!`,
          url: window.location.href,
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(window.location.href);
        toast({
          title: "Link Copied!",
          description: "Design link has been copied to your clipboard.",
        });
      }
    } catch (error) {
      console.error('Share error:', error);
      toast({
        title: "Share Failed",
        description: "There was an error sharing your design. Please try again.",
        variant: "destructive",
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
        beforeImg.src = uploadedImage || '';
      });

      await new Promise((resolve, reject) => {
        afterImg.onload = () => resolve(true);
        afterImg.onerror = reject;
        afterImg.src = generatedImage || '';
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
    // For guest users, redirect to signup to create more designs
    navigate('/signup');
  };

  const handleViewPortfolio = () => {
    // For guest users, redirect to signup to view portfolio
    navigate('/signup');
  };

  if (step === 'limit-reached') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-design-cream via-white to-design-purple/10">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8">
              <Button
                variant="ghost"
                onClick={handleBackToHome}
                className="flex items-center gap-2 text-design-navy hover:bg-design-navy/10 mb-8"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Home
              </Button>
            </div>

            <Card className="p-8 border-2 border-orange-200 bg-orange-50">
              <CardContent className="text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-8 h-8 text-orange-600" />
                </div>
                
                <h1 className="text-3xl font-bold text-orange-800 mb-4">
                  Guest Design Limit Reached
                </h1>
                
                <p className="text-orange-700 mb-6 text-lg">
                  You've already used your one free guest design. To create more amazing designs, you'll need to create an account.
                </p>
                
                <div className="bg-white rounded-lg p-4 mb-6 border border-orange-200">
                  <h3 className="font-semibold text-orange-800 mb-2">What you get with an account:</h3>
                  <ul className="text-orange-700 text-left space-y-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      Unlimited designs
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      Save designs to portfolio
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      Download high-quality images
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      Share designs with others
                    </li>
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <div className="flex gap-4 w-full max-w-md mx-auto">
                    <Button
                      onClick={handleCreateAccount}
                      size="lg"
                      className="bg-gradient-to-r from-design-purple to-design-gold text-white hover:from-design-purple/90 hover:to-design-gold/90 px-8 py-3 text-lg font-semibold flex-1 min-w-0"
                    >
                      <Sparkles className="w-5 h-5 mr-2" />
                      Create Free Account
                    </Button>
                    
                    <Button
                      onClick={handleBackToHome}
                      variant="outline"
                      className="border-design-navy text-design-navy hover:bg-design-navy hover:text-white px-8 py-3 flex-1 min-w-0"
                    >
                      Back to Home
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'upload') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-design-cream via-white to-design-purple/10">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <Button
                variant="ghost"
                onClick={handleBackToHome}
                className="flex items-center gap-2 text-design-navy hover:bg-design-navy/10"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Home
              </Button>
            </div>

            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Zap className="w-12 h-12 text-design-gold" />
                <h1 className="text-4xl font-bold text-design-navy">Create Your Guest Design</h1>
              </div>
              <p className="text-lg text-design-navy/70 max-w-2xl mx-auto">
                Experience the magic of AI interior design! Upload a photo of any room and watch it transform before your eyes.
              </p>
            </div>

            {/* Guest Design Warning */}
            <Card className="max-w-2xl mx-auto mb-8 border-orange-200 bg-orange-50">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                  <h3 className="font-semibold text-orange-800">Guest Design Limit</h3>
                </div>
                <p className="text-orange-700 text-sm">
                  This is your <span className="font-bold">one and only</span> free guest design. 
                  After creating this design, you'll need to create an account for unlimited access.
                </p>
              </CardContent>
            </Card>

            {/* Upload Section */}
            <Card className="max-w-2xl mx-auto p-8">
              <div className="text-center">
                <div className="w-20 h-20 bg-design-purple/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Camera className="w-10 h-10 text-design-purple" />
                </div>
                
                <h2 className="text-2xl font-bold text-design-navy mb-4">Upload Your Room Photo</h2>
                <p className="text-design-navy/70 mb-6">
                  Take a photo of any room in your home - bedroom, living room, kitchen, or any space you'd like to redesign.
                </p>
                
                <div className="border-2 border-dashed border-design-purple/30 rounded-lg p-8 mb-6 hover:border-design-purple/50 transition-colors">
                  <Upload className="w-12 h-12 text-design-purple/50 mx-auto mb-4" />
                  <p className="text-design-navy/60 mb-4">
                    Drag and drop your image here, or click to browse
                  </p>
                  <Button
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            const result = e.target?.result as string;
                            handleImageUpload(result);
                          };
                          reader.readAsDataURL(file);
                        }
                      };
                      input.click();
                    }}
                    className="bg-design-purple text-white hover:bg-design-purple/90"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Choose Image
                  </Button>
                </div>
                
                <p className="text-xs text-design-navy/50">
                  Supported formats: JPG, PNG, GIF • Max size: 10MB
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'style') {
    return (
      <StyleSelector 
        uploadedImage={uploadedImage}
        onBack={() => setStep('upload')}
        onStyleSelect={handleStyleSelection}
      />
    );
  }

  if (step === 'lifestyle') {
    return (
      <LifestyleQuestions 
        uploadedImage={uploadedImage}
        selectedStyle={selectedStyle}
        onBack={() => setStep('style')}
        onGenerate={handleLifestyleSubmit}
      />
    );
  }

  if (step === 'processing') {
    return (
      <AIProcessing 
        uploadedImage={uploadedImage}
        selectedStyle={selectedStyle}
        lifestyleAnswers={lifestyleAnswers}
        onComplete={(result) => {
          setGeneratedImage(result.generatedImage);
          setAiDescription(result.aiDescription);
          setStep('results');
          
          // Mark guest design as used
          localStorage.setItem('guestDesignUsed', 'true');
          setHasUsedGuestDesign(true);
          
          toast({
            title: "Design Complete!",
            description: "Your guest design has been generated successfully.",
          });
        }}
      />
    );
  }

  if (step === 'results') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-design-cream via-white to-design-purple/10">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-4">
                <CheckCircle className="w-12 h-12 text-green-600" />
                <h1 className="text-4xl font-bold text-design-navy">Your Guest Design is Ready!</h1>
              </div>
              <p className="text-lg text-design-navy/70">
                Here's your personalized room transformation
              </p>
            </div>

            {/* Guest Design Limit Notice */}
            <Card className="max-w-4xl mx-auto mb-8 border-orange-200 bg-orange-50">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                  <h3 className="font-semibold text-orange-800">Guest Design Complete</h3>
                </div>
                <p className="text-orange-700">
                  You've used your one free guest design. To create more designs, save this one to your portfolio, 
                  and access unlimited designs, you'll need to create a free account.
                </p>
              </CardContent>
            </Card>

            {/* Before/After Comparison */}
            <div className="max-w-6xl mx-auto mb-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Before */}
                <Card className="overflow-hidden">
                  <div className="relative">
                    <img
                      src={uploadedImage || ''}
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
                      src={generatedImage || ''}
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
                  {aiDescription?.split('\n\n').map((paragraph, index) => (
                    <p key={index} className="mb-4">{paragraph}</p>
                  ))}
                </div>

                {/* Style Tags */}
                <div className="flex flex-wrap gap-2 mt-6">
                  <Badge variant="secondary" className="bg-design-purple/10 text-design-purple">
                    {selectedStyle} Style
                  </Badge>
                  <Badge variant="secondary" className="bg-design-gold/10 text-design-navy">
                    {lifestyleAnswers?.budget} Budget
                  </Badge>
                  {lifestyleAnswers?.hasKids === 'yes' && (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      Child-Friendly
                    </Badge>
                  )}
                  {lifestyleAnswers?.hasPets === 'yes' && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Pet-Friendly
                    </Badge>
                  )}
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                    {lifestyleAnswers?.roomUsage}
                  </Badge>
                </div>
              </Card>
            </div>

            {/* Action Buttons */}
            <div className="text-center space-y-4 mb-8">
              <div className="flex flex-wrap justify-center gap-4">
                <Button
                  onClick={handleSave}
                  className="bg-design-purple text-white hover:bg-design-purple/90"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Save to Portfolio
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
              </div>
            </div>

            {/* CTA for more features */}
            <Card className="max-w-2xl mx-auto p-8 text-center bg-gradient-to-r from-design-purple/5 to-design-gold/5 border-design-purple/20">
              <h3 className="text-xl font-bold text-design-navy mb-2">Love your design?</h3>
              <p className="text-design-navy/70 mb-4">
                Create unlimited designs and build your personal portfolio to showcase your style evolution.
              </p>
              <Button 
                onClick={handleCreateAccount}
                className="bg-design-navy text-white hover:bg-design-navy/90"
              >
                Create Free Account
              </Button>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default GuestDesign;
