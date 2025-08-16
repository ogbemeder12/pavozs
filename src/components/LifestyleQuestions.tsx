
import { useState } from 'react';
import { ArrowLeft, Users, Heart, DollarSign, Home, Palette, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import AIProcessing from './AIProcessing';

interface LifestyleQuestionsProps {
  uploadedImage: string | null;
  selectedStyle: string | null;
  onBack: () => void;
  onGenerate?: (answers: any) => void; // Optional prop for guest design flow
}

const LifestyleQuestions = ({ uploadedImage, selectedStyle, onBack, onGenerate }: LifestyleQuestionsProps) => {
  const [answers, setAnswers] = useState({
    roomType: '',
    hasKids: '',
    hasPets: '',
    budget: '',
    roomUsage: '',
    redesignMode: ''
  });
  const [customBudget, setCustomBudget] = useState('');
  const [showProcessing, setShowProcessing] = useState(false);
  const [keepStrength, setKeepStrength] = useState(50);
  const [showAdvancedMode, setShowAdvancedMode] = useState(false);

  const handleAnswerChange = (question: string, value: string) => {
    setAnswers(prev => ({ ...prev, [question]: value }));
    // Clear custom budget if a predefined option is selected
    if (question === 'budget' && value !== 'custom') {
      setCustomBudget('');
    }

    // Log redesign mode changes for debugging
    if (question === 'redesignMode') {
      console.log('Redesign mode selected:', value);
      if (value === 'keep-some') {
        console.log('Keep strength:', keepStrength);
      }
    }
  };

  const handleCustomBudgetChange = (value: string) => {
    setCustomBudget(value);
    // Set budget to custom when user types
    if (value.trim()) {
      setAnswers(prev => ({ ...prev, budget: 'custom' }));
    }
  };

  const isComplete = Object.values(answers).every(answer => answer !== '') && 
    (answers.budget !== 'custom' || customBudget.trim() !== '');

  const handleGenerate = () => {
    if (isComplete) {
      if (onGenerate) {
        // Guest design flow - call the provided callback
        const finalAnswers = getFinalAnswers();
        onGenerate(finalAnswers);
      } else {
      // Regular flow - show AI processing
        setShowProcessing(true);
      }
    }
  };

  const getFinalAnswers = () => {
    const finalAnswers = {
      ...answers,
      budget: answers.budget === 'custom' ? customBudget : answers.budget,
      keepStrength: answers.redesignMode === 'keep-some' ? keepStrength : undefined
    };

    // Log the final answers being sent to AI
    console.log('Final answers being sent to AI:', finalAnswers);
    if (finalAnswers.redesignMode === 'keep-some') {
      console.log('Keep strength for AI:', keepStrength);
    }

    return finalAnswers;
  };

  if (showProcessing && !onGenerate) {
    return (
      <AIProcessing 
        uploadedImage={uploadedImage}
        selectedStyle={selectedStyle}
        lifestyleAnswers={getFinalAnswers()}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-design-cream via-white to-design-purple/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            onClick={onBack}
            className="flex items-center gap-2 text-design-navy hover:bg-design-navy/10"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Styles
          </Button>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-design-navy mb-4">
              Tell Us About Your Lifestyle
            </h1>
            <p className="text-lg text-design-navy/70">
              Help us create a design that truly fits your life and needs.
            </p>
          </div>

          <div className="space-y-8">
            {/* Redesign Mode Selection */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                  <Palette className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-design-navy">Choose Redesign Mode</h3>
              </div>

              <RadioGroup
                value={answers.redesignMode}
                onValueChange={(value) => handleAnswerChange('redesignMode', value)}
                className="space-y-4"
              >
                <div className="flex items-start space-x-3 p-4 border-2 border-transparent rounded-lg hover:border-design-purple/20 transition-colors">
                  <RadioGroupItem value="replace-all" id="redesign-replace" className="mt-1" />
                  <div className="flex-1">
                    <Label htmlFor="redesign-replace" className="text-design-navy cursor-pointer font-medium">
                      Replace All
                    </Label>
                    <p className="text-sm text-design-navy/70 mt-1">
                      Give my room a completely new look
                    </p>
                    <p className="text-xs text-design-navy/50 mt-1">
                      AI changes everything while keeping only the basic layout
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 border-2 border-transparent rounded-lg hover:border-design-purple/20 transition-colors">
                  <RadioGroupItem value="keep-some" id="redesign-keep" className="mt-1" />
                  <div className="flex-1">
                    <Label htmlFor="redesign-keep" className="text-design-navy cursor-pointer font-medium">
                      Keep Some Original Parts
                    </Label>
                    <p className="text-sm text-design-navy/70 mt-1">
                      Keep my favorite parts and redesign the rest
                    </p>
                    <p className="text-xs text-design-navy/50 mt-1">
                      AI keeps furniture, décor, or layout where possible
                    </p>
                  </div>
                </div>
              </RadioGroup>

              {/* Keep Some Options - Simple Mode */}
              {answers.redesignMode === 'keep-some' && (
                <div className="mt-6 p-4 bg-design-cream/50 rounded-lg border border-design-purple/20">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield className="w-4 h-4 text-design-purple" />
                    <span className="text-sm font-medium text-design-navy">Simple Mode</span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm text-design-navy">How much should we keep?</Label>
                      <span className="text-sm font-medium text-design-purple">{keepStrength}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={keepStrength}
                      onChange={(e) => setKeepStrength(Number(e.target.value))}
                      className="w-full h-2 bg-design-purple/20 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="flex justify-between text-xs text-design-navy/50">
                      <span>Replace everything</span>
                      <span>Keep everything</span>
                    </div>
                  </div>

                  {/* Advanced Mode Toggle */}
                  <div className="mt-4 pt-3 border-t border-design-purple/20">
                    <button
                      type="button"
                      onClick={() => setShowAdvancedMode(!showAdvancedMode)}
                      className="text-sm text-design-purple hover:text-design-purple/80 underline"
                    >
                      {showAdvancedMode ? 'Hide' : 'Show'} Advanced Mode
                    </button>

                    {showAdvancedMode && (
                      <div className="mt-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="text-design-purple border-design-purple/30 hover:bg-design-purple/10"
                        >
                          Select Parts to Keep
                        </Button>
                        <p className="text-xs text-design-navy/50 mt-2">
                          Opens masking tool to mark specific areas you want to preserve
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>

            {/* Room Type Question */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                  <Home className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-design-navy">What type of room is this?</h3>
              </div>

              <RadioGroup
                value={answers.roomType}
                onValueChange={(value) => handleAnswerChange('roomType', value)}
                className="space-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="bedroom" id="room-bedroom" />
                  <Label htmlFor="room-bedroom" className="text-design-navy cursor-pointer">
                    Bedroom (sleeping, relaxation, personal space)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="living-room" id="room-living" />
                  <Label htmlFor="room-living" className="text-design-navy cursor-pointer">
                    Living Room (entertaining, family time, relaxation)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="kitchen" id="room-kitchen" />
                  <Label htmlFor="room-kitchen" className="text-design-navy cursor-pointer">
                    Kitchen (cooking, dining, social hub)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="dining-room" id="room-dining" />
                  <Label htmlFor="room-dining" className="text-design-navy cursor-pointer">
                    Dining Room (formal meals, gatherings)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="bathroom" id="room-bathroom" />
                  <Label htmlFor="room-bathroom" className="text-design-navy cursor-pointer">
                    Bathroom (hygiene, relaxation, storage)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="home-office" id="room-office" />
                  <Label htmlFor="room-office" className="text-design-navy cursor-pointer">
                    Home Office (work, productivity, focus)
                  </Label>
                </div>
              </RadioGroup>
            </Card>

            {/* Kids Question */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-design-navy">Do you have children?</h3>
              </div>
              
              <RadioGroup
                value={answers.hasKids}
                onValueChange={(value) => handleAnswerChange('hasKids', value)}
                className="space-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="kids-yes" />
                  <Label htmlFor="kids-yes" className="text-design-navy cursor-pointer">
                    Yes, I need child-friendly designs (safe materials, easy to clean)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="kids-no" />
                  <Label htmlFor="kids-no" className="text-design-navy cursor-pointer">
                    No children in the home
                  </Label>
                </div>
              </RadioGroup>
            </Card>

            {/* Pets Question */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-design-navy">Do you have pets?</h3>
              </div>
              
              <RadioGroup
                value={answers.hasPets}
                onValueChange={(value) => handleAnswerChange('hasPets', value)}
                className="space-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="pets-yes" />
                  <Label htmlFor="pets-yes" className="text-design-navy cursor-pointer">
                    Yes, I need pet-friendly furniture (durable, easy to clean)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="pets-no" />
                  <Label htmlFor="pets-no" className="text-design-navy cursor-pointer">
                    No pets in the home
                  </Label>
                </div>
              </RadioGroup>
            </Card>

            {/* Budget Question */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-design-navy">What's your budget range?</h3>
              </div>
              
              <RadioGroup
                value={answers.budget}
                onValueChange={(value) => handleAnswerChange('budget', value)}
                className="space-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="budget" id="budget-low" />
                  <Label htmlFor="budget-low" className="text-design-navy cursor-pointer">
                    Budget-friendly ($500 - $2,000)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="moderate" id="budget-mid" />
                  <Label htmlFor="budget-mid" className="text-design-navy cursor-pointer">
                    Moderate ($2,000 - $5,000)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="luxury" id="budget-high" />
                  <Label htmlFor="budget-high" className="text-design-navy cursor-pointer">
                    Luxury ($5,000+)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom" id="budget-custom" />
                  <Label htmlFor="budget-custom" className="text-design-navy cursor-pointer">
                    Custom range
                  </Label>
                </div>
              </RadioGroup>

              {/* Custom Budget Input */}
              {answers.budget === 'custom' && (
                <div className="mt-4 ml-6">
                  <Label htmlFor="custom-budget-input" className="text-sm text-design-navy/70 mb-2 block">
                    Enter your budget range
                  </Label>
                  <Input
                    id="custom-budget-input"
                    type="text"
                    placeholder="e.g., $3,000 - $8,000"
                    value={customBudget}
                    onChange={(e) => handleCustomBudgetChange(e.target.value)}
                    className="max-w-xs"
                  />
                </div>
              )}
            </Card>

            {/* Room Usage Question */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                  <Home className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-design-navy">How do you use this room?</h3>
              </div>
              
              <RadioGroup
                value={answers.roomUsage}
                onValueChange={(value) => handleAnswerChange('roomUsage', value)}
                className="space-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="relaxation" id="usage-relax" />
                  <Label htmlFor="usage-relax" className="text-design-navy cursor-pointer">
                    Relaxation & rest (quiet, cozy vibes)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="entertaining" id="usage-entertain" />
                  <Label htmlFor="usage-entertain" className="text-design-navy cursor-pointer">
                    Entertaining guests (social, impressive)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="work" id="usage-work" />
                  <Label htmlFor="usage-work" className="text-design-navy cursor-pointer">
                    Work & productivity (functional, organized)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="family" id="usage-family" />
                  <Label htmlFor="usage-family" className="text-design-navy cursor-pointer">
                    Family time (comfortable, durable)
                  </Label>
                </div>
              </RadioGroup>
            </Card>
          </div>

          {/* Generate Button */}
          <div className="text-center mt-8">
            <Button
              onClick={handleGenerate}
              disabled={!isComplete}
              size="lg"
              className={`px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 ${
                isComplete
                  ? 'bg-gradient-to-r from-design-purple to-design-gold text-white glow-box hover:scale-105'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              ✨ Generate My AI Design
            </Button>
            
            {!isComplete && (
              <p className="text-sm text-design-navy/60 mt-2">
                Please answer all questions to continue
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LifestyleQuestions;
