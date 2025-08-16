import { useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocossd from '@tensorflow-models/coco-ssd';

// Room-related object classes from COCO dataset
const ROOM_OBJECTS = [
  'bed', 'couch', 'chair', 'dining table', 'tv', 'laptop', 'refrigerator',
  'oven', 'microwave', 'sink', 'toilet', 'bathtub', 'shower', 'mirror',
  'clock', 'vase', 'book', 'cup', 'bowl', 'fork', 'knife', 'spoon'
];

// Room types and their associated objects
const ROOM_TYPES = {
  bedroom: ['bed', 'chair', 'clock', 'mirror', 'tv', 'laptop'],
  living_room: ['couch', 'chair', 'tv', 'laptop', 'clock', 'vase'],
  kitchen: ['refrigerator', 'oven', 'microwave', 'sink', 'dining table', 'chair', 'cup', 'bowl', 'fork', 'knife', 'spoon'],
  bathroom: ['toilet', 'bathtub', 'shower', 'mirror', 'sink'],
  dining_room: ['dining table', 'chair', 'cup', 'bowl', 'fork', 'knife', 'spoon'],
  office: ['chair', 'laptop', 'book', 'clock', 'tv']
};

export const useRoomValidation = () => {
  const [model, setModel] = useState<cocossd.ObjectDetection | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize TensorFlow.js and load COCO-SSD model
  useEffect(() => {
    const initializeModel = async () => {
      try {
        setLoading(true);
        
        // Wait for TensorFlow.js to be ready
        await tf.ready();
        console.log('TensorFlow.js initialized');
        
        // Load COCO-SSD model
        const loadedModel = await cocossd.load();
        console.log('COCO-SSD model loaded');
        
        setModel(loadedModel);
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize model:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeModel();
  }, []);

  // Validate if an image contains a valid room
  const validateRoom = async (imageElement: HTMLImageElement): Promise<boolean> => {
    if (!model || !isInitialized) {
      throw new Error('Model not initialized');
    }

    try {
      setLoading(true);
      setResult(null);

      // Detect objects in the image
      const predictions = await model.detect(imageElement);
      console.log('Object detection predictions:', predictions);

      // Count room-related objects
      const detectedObjects = predictions.map(pred => pred.class);
      const roomObjectCount = detectedObjects.filter(obj => 
        ROOM_OBJECTS.includes(obj)
      ).length;

      // Calculate confidence score
      const totalConfidence = predictions.reduce((sum, pred) => sum + pred.score, 0);
      const avgConfidence = totalConfidence / predictions.length;

      // Determine room type based on detected objects
      let roomType = 'unknown';
      let roomTypeScore = 0;

      for (const [type, objects] of Object.entries(ROOM_TYPES)) {
        const matchingObjects = detectedObjects.filter(obj => objects.includes(obj));
        const score = matchingObjects.length / objects.length;
        
        if (score > roomTypeScore) {
          roomTypeScore = score;
          roomType = type;
        }
      }

      // Validation criteria
      const isValidRoom = roomObjectCount >= 2 && avgConfidence > 0.3 && roomTypeScore > 0.2;

      const validationResult = {
        isValidRoom,
        roomType,
        roomTypeScore: Math.round(roomTypeScore * 100),
        detectedObjects,
        roomObjectCount,
        totalObjects: predictions.length,
        avgConfidence: Math.round(avgConfidence * 100),
        predictions
      };

      setResult(validationResult);
      console.log('Room validation result:', validationResult);

      return isValidRoom;
    } catch (error) {
      console.error('Room validation failed:', error);
      setResult({ error: error.message });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Get room type suggestions based on detected objects
  const getRoomSuggestions = (detectedObjects: string[]): string[] => {
    const suggestions: string[] = [];
    
    for (const [type, objects] of Object.entries(ROOM_TYPES)) {
      const matchingObjects = detectedObjects.filter(obj => objects.includes(obj));
      const score = matchingObjects.length / objects.length;
      
      if (score > 0.1) {
        suggestions.push(`${type} (${Math.round(score * 100)}% match)`);
      }
    }
    
    return suggestions.sort((a, b) => {
      const scoreA = parseFloat(a.match(/(\d+)%/)?.[1] || '0');
      const scoreB = parseFloat(b.match(/(\d+)%/)?.[1] || '0');
      return scoreB - scoreA;
    });
  };

  return {
    validateRoom,
    getRoomSuggestions,
    loading,
    result,
    isInitialized,
    model
  };
};
