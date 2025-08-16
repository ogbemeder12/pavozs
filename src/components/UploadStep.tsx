
import { useState, useCallback } from 'react';
import { ArrowLeft, Upload, Camera, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import StyleSelector from './StyleSelector';

interface UploadStepProps {
  onBack: () => void;
}

const UploadStep = ({ onBack }: UploadStepProps) => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [showStyleSelector, setShowStyleSelector] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContinue = () => {
    setShowStyleSelector(true);
  };

  if (showStyleSelector) {
    return <StyleSelector uploadedImage={uploadedImage} onBack={() => setShowStyleSelector(false)} />;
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
            Back to Home
          </Button>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-design-navy mb-4">
              Upload Your Room Photo
            </h1>
            <p className="text-lg text-design-navy/70">
              Upload a clear photo of the room you'd like to redesign. The better the photo, the better your AI results!
            </p>
          </div>

          {/* Upload Area */}
          <Card className="p-8 border-2 border-dashed border-design-navy/20 hover:border-design-purple/50 transition-colors">
            {!uploadedImage ? (
              <div
                className={`relative ${dragActive ? 'bg-design-purple/5' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center">
                    <Upload className="w-10 h-10 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-semibold text-design-navy mb-2">
                    Drag & drop your photo here
                  </h3>
                  <p className="text-design-navy/60 mb-4">
                    or click to browse your files
                  </p>
                  
                  <Button variant="outline" className="border-design-purple text-design-purple hover:bg-design-purple hover:text-white">
                    <Camera className="w-4 h-4 mr-2" />
                    Choose Photo
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="relative inline-block mb-6">
                  <img
                    src={uploadedImage}
                    alt="Uploaded room"
                    className="max-w-full max-h-64 rounded-lg shadow-lg mx-auto"
                  />
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                </div>
                
                <h3 className="text-xl font-semibold text-design-navy mb-2">
                  Perfect! Your photo looks great
                </h3>
                <p className="text-design-navy/60 mb-6">
                  Ready to choose your design style?
                </p>
                
                <div className="flex gap-4 justify-center">
                  <Button
                    variant="outline"
                    onClick={() => setUploadedImage(null)}
                    className="border-design-navy/30"
                  >
                    Choose Different Photo
                  </Button>
                  <Button
                    onClick={handleContinue}
                    className="bg-gradient-to-r from-design-purple to-design-gold text-white px-8"
                  >
                    Continue to Style Selection
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Tips */}
          <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-blue-900 mb-2">📸 Photo Tips for Best Results:</h4>
                <ul className="text-blue-800 text-sm space-y-1">
                  <li>• Use good lighting - natural light works best</li>
                  <li>• Capture the entire room if possible</li>
                  <li>• Avoid blurry or dark photos</li>
                  <li>• Show the current furniture and layout clearly</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadStep;
