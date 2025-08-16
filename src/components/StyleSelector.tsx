
import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import LifestyleQuestions from './LifestyleQuestions';

interface StyleSelectorProps {
  uploadedImage: string | null;
  onBack: () => void;
  onStyleSelect?: (style: string) => void; // For guest design flow
}

const styles = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean lines, minimal clutter, neutral colors',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
    color: 'from-slate-600 to-slate-800'
  },
  {
    id: 'scandinavian',
    name: 'Scandinavian',
    description: 'Light woods, whites, cozy textures',
    image: 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400&h=300&fit=crop',
    color: 'from-blue-400 to-blue-600'
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Less is more, functional beauty',
    image: 'https://images.unsplash.com/photo-1560185127-6ed1b6af2568?w=400&h=300&fit=crop',
    color: 'from-gray-300 to-gray-500'
  },
  {
    id: 'luxury',
    name: 'Luxury',
    description: 'Rich materials, elegant details, sophistication',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=400&h=300&fit=crop',
    color: 'from-amber-600 to-amber-800'
  },
  {
    id: 'boho',
    name: 'Bohemian',
    description: 'Eclectic patterns, warm colors, artistic flair',
    image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=400&h=300&fit=crop',
    color: 'from-orange-500 to-red-500'
  },
  {
    id: 'industrial',
    name: 'Industrial',
    description: 'Raw materials, exposed elements, urban edge',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
    color: 'from-stone-600 to-stone-800'
  }
];

const StyleSelector = ({ uploadedImage, onBack, onStyleSelect }: StyleSelectorProps) => {
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [showQuestions, setShowQuestions] = useState(false);

  const handleContinue = () => {
    if (selectedStyle) {
      if (onStyleSelect) {
        // Guest design flow
        onStyleSelect(selectedStyle);
      } else {
      // Regular flow
        setShowQuestions(true);
      }
    }
  };

  if (showQuestions && !onStyleSelect) {
    return (
      <LifestyleQuestions 
        uploadedImage={uploadedImage}
        selectedStyle={selectedStyle}
        onBack={() => setShowQuestions(false)}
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
            {onStyleSelect ? 'Back to Upload' : 'Back to Upload'}
          </Button>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-design-navy mb-4">
              Choose Your Design Style
            </h1>
            <p className="text-lg text-design-navy/70">
              Select the aesthetic that speaks to you. Our AI will use this to create your perfect space.
            </p>
          </div>

          {/* Style Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {styles.map((style) => (
              <Card
                key={style.id}
                className={`cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                  selectedStyle === style.id
                  ? 'ring-2 ring-design-purple shadow-lg scale-105'
                  : 'hover:shadow-md'
                }`}
                onClick={() => setSelectedStyle(style.id)}
              >
                <div className="relative">
                  <img
                    src={style.image}
                    alt={style.name}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                  {selectedStyle === style.id && (
                    <div className="absolute top-4 right-4 w-8 h-8 bg-design-purple rounded-full flex items-center justify-center">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  )}
                  <div className={`absolute inset-0 bg-gradient-to-t ${style.color} opacity-20 rounded-t-lg`} />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg text-design-navy mb-2">{style.name}</h3>
                  <p className="text-design-navy/70 text-sm">{style.description}</p>
                </div>
              </Card>
            ))}
          </div>

          {/* Continue Button */}
          <div className="text-center mt-8">
            <Button
              onClick={handleContinue}
              disabled={!selectedStyle}
              size="lg"
              className="bg-design-purple text-white hover:bg-design-purple/90 disabled:opacity-50 disabled:cursor-not-allowed px-8 py-3 text-lg font-semibold"
            >
              Continue with {selectedStyle ? selectedStyle.charAt(0).toUpperCase() + selectedStyle.slice(1) : 'Style'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StyleSelector;
