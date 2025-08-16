import React, { useRef, useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useRoomValidation } from '@/hooks/useRoomValidation';

interface RoomCheckerProps {
  onRoomValidated: (isValid: boolean, roomType?: string, confidence?: number) => void;
  onBack: () => void;
}

export default function RoomChecker({ onRoomValidated, onBack }: RoomCheckerProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const { validateRoom, getRoomSuggestions, loading, result, isInitialized } = useRoomValidation();
  const [imageURL, setImageURL] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [validationAttempted, setValidationAttempted] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImageURL(URL.createObjectURL(file));
      setValidationAttempted(false);
    }
  };

  const handleCheck = async () => {
    if (imgRef.current && imageFile) {
      try {
        setValidationAttempted(true);
        const isValidRoom = await validateRoom(imgRef.current);
        
        if (isValidRoom && result) {
          onRoomValidated(true, result.roomType, result.roomTypeScore);
        } else {
          onRoomValidated(false);
        }
      } catch (error) {
        console.error('Room validation failed:', error);
        onRoomValidated(false);
      }
    }
  };

  const handleSkip = () => {
    onRoomValidated(true, 'unknown', 0);
  };

  const getValidationStatus = () => {
    if (!validationAttempted) return 'pending';
    if (result?.error) return 'error';
    if (result?.isValidRoom) return 'valid';
    return 'invalid';
  };

  const getStatusIcon = () => {
    const status = getValidationStatus();
    switch (status) {
      case 'valid':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'invalid':
        return <XCircle className="w-6 h-6 text-red-500" />;
      case 'error':
        return <AlertTriangle className="w-6 h-6 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusMessage = () => {
    const status = getValidationStatus();
    switch (status) {
      case 'valid':
        return `✅ Valid ${result?.roomType || 'room'} detected (${result?.roomTypeScore}% confidence)`;
      case 'invalid':
        return '❌ This image doesn\'t appear to contain a valid room';
      case 'error':
        return '⚠️ Error during validation';
      default:
        return '📸 Please upload an image to validate';
    }
  };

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
            ← Back
          </Button>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-design-navy mb-4">
              Room Validation
            </h1>
            <p className="text-lg text-design-navy/70">
              Let's make sure your image contains a valid room before we redesign it
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Image Upload and Preview */}
            <Card className="p-6">
              <h3 className="text-xl font-semibold text-design-navy mb-4">
                Upload Room Image
              </h3>
              
              <div className="space-y-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full p-2 border border-design-purple/30 rounded-lg"
                />
                
                {imageURL && (
                  <div className="relative">
                    <img
                      ref={imgRef}
                      src={imageURL}
                      alt="Uploaded room"
                      className="w-full h-64 object-cover rounded-lg border border-design-purple/20"
                    />
                    {getStatusIcon() && (
                      <div className="absolute top-2 right-2">
                        {getStatusIcon()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Card>

            {/* Validation Results */}
            <Card className="p-6">
              <h3 className="text-xl font-semibold text-design-navy mb-4">
                Validation Results
              </h3>
              
              <div className="space-y-4">
                {/* Status Message */}
                <div className="p-4 bg-design-cream/50 rounded-lg">
                  <p className="text-design-navy font-medium">
                    {getStatusMessage()}
                  </p>
                </div>

                {/* Validation Details */}
                {result && !result.error && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-design-navy/70">Room Type:</span>
                        <p className="font-medium text-design-navy capitalize">
                          {result.roomType}
                        </p>
                      </div>
                      <div>
                        <span className="text-design-navy/70">Confidence:</span>
                        <p className="font-medium text-design-navy">
                          {result.roomTypeScore}%
                        </p>
                      </div>
                      <div>
                        <span className="text-design-navy/70">Room Objects:</span>
                        <p className="font-medium text-design-navy">
                          {result.roomObjectCount}/{result.totalObjects}
                        </p>
                      </div>
                      <div>
                        <span className="text-design-navy/70">Avg Confidence:</span>
                        <p className="font-medium text-design-navy">
                          {result.avgConfidence}%
                        </p>
                      </div>
                    </div>

                    {/* Detected Objects */}
                    <div>
                      <span className="text-design-navy/70 text-sm">Detected Objects:</span>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {result.detectedObjects.map((obj, index) => (
                          <span
                            key={index}
                            className={`px-2 py-1 rounded-full text-xs ${
                              ROOM_OBJECTS.includes(obj)
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {obj}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Room Suggestions */}
                    {result.roomType === 'unknown' && (
                      <div>
                        <span className="text-design-navy/70 text-sm">Room Suggestions:</span>
                        <div className="mt-2 space-y-1">
                          {getRoomSuggestions(result.detectedObjects).map((suggestion, index) => (
                            <p key={index} className="text-sm text-design-navy/60">
                              • {suggestion}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Error Message */}
                {result?.error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-700 text-sm">
                      <strong>Error:</strong> {result.error}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3 pt-4">
                  {imageURL && !validationAttempted && (
                    <Button
                      onClick={handleCheck}
                      disabled={loading || !isInitialized}
                      className="w-full bg-gradient-to-r from-design-purple to-design-gold text-white hover:scale-105 transition-transform"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Validating...
                        </>
                      ) : (
                        '🔍 Validate Room'
                      )}
                    </Button>
                  )}
                  
                  {validationAttempted && (
                    <Button
                      onClick={handleSkip}
                      variant="outline"
                      className="w-full border-design-purple/30 text-design-purple hover:bg-design-purple/10"
                    >
                      ⏭️ Skip Validation & Continue
                    </Button>
                  )}
                </div>

                {/* Model Status */}
                <div className="pt-4 border-t border-design-purple/20">
                  <p className="text-xs text-design-navy/50">
                    {isInitialized ? '✅ AI Model Ready' : '⏳ Loading AI Model...'}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// Room objects constant (duplicated from hook for component use)
const ROOM_OBJECTS = [
  'bed', 'couch', 'chair', 'dining table', 'tv', 'laptop', 'refrigerator',
  'oven', 'microwave', 'sink', 'toilet', 'bathtub', 'shower', 'mirror',
  'clock', 'vase', 'book', 'cup', 'bowl', 'fork', 'knife', 'spoon'
];
