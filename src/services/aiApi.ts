// AI Processing API Service
// This file handles all AI-related API calls for the room design application

// API Keys - Store these in environment variables in production
const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;
const STABILITY_API_KEY = import.meta.env.VITE_STABILITY_API_KEY;
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

// Debug logging for API keys
console.log('AI API Configuration:');
console.log('- IMGBB_API_KEY available:', !!IMGBB_API_KEY);
console.log('- STABILITY_API_KEY available:', !!STABILITY_API_KEY);
console.log('- STABILITY_API_KEY value:', STABILITY_API_KEY.substring(0, 10) + '...');
console.log('- OPENAI_API_KEY available:', !!OPENAI_API_KEY);



// ImgBB API for image upload
export const uploadToImgBB = async (imageFile: File): Promise<string> => {
  try {
    console.log('ImgBB API Key being used:', IMGBB_API_KEY);
    console.log('Environment variable value:', import.meta.env.VITE_IMGBB_API_KEY);
    console.log('API Key length:', IMGBB_API_KEY.length);
    
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('key', IMGBB_API_KEY);

    const response = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    console.log('ImgBB response:', data);

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to upload image');
    }

    return data.data.url;
  } catch (error) {
    console.error('ImgBB upload error:', error);
    throw new Error('Failed to upload image to ImgBB');
  }
};


// Stability AI API for styled image generation
export const generateStyledImageStability = async (
  prompt: string,
  imageFile: File,
  lifestyleAnswers?: any
): Promise<string> => {
  const STABILITY_API_KEY = import.meta.env.VITE_STABILITY_API_KEY;

  if (!STABILITY_API_KEY) {
    throw new Error('Stability API key not configured');
  }

  try {
    // Create FormData for multipart/form-data request
    const formData = new FormData();
    formData.append('image', imageFile); // 🧠 This is crucial for image-to-image
    formData.append('prompt', prompt);
    formData.append('mode', 'image-to-image'); // 🧠 Important: Tells API to do img2img
    formData.append('output_format', 'png');

    // Adjust strength based on redesign mode
    let strength = '0.6'; // Default strength
    if (lifestyleAnswers?.redesignMode === 'replace-all') {
      strength = '0.8'; // Higher strength for complete transformation
    } else if (lifestyleAnswers?.redesignMode === 'keep-some') {
      const keepPercent = lifestyleAnswers.keepStrength || 50;
      strength = (1 - keepPercent / 100).toFixed(1); // Inverse relationship
    }
    formData.append('strength', strength);

    // Add budget-specific quality and detail parameters
    if (lifestyleAnswers?.budget) {
      if (lifestyleAnswers.budget === 'luxury') {
        formData.append('cfg_scale', '8'); // Higher quality for luxury
        formData.append('steps', '50'); // More refinement steps
      } else if (lifestyleAnswers.budget === 'budget') {
        formData.append('cfg_scale', '6'); // Standard quality for budget
        formData.append('steps', '30'); // Fewer steps for budget
      } else {
        formData.append('cfg_scale', '7'); // Balanced quality for moderate
        formData.append('steps', '40'); // Balanced steps
      }
    }

    const response = await fetch('/api/stability/v2beta/stable-image/generate/core', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STABILITY_API_KEY}`,
        'Accept': 'application/json',
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Stability AI generation failed:', errorText);
      throw new Error(`Stability AI error: ${response.status}`);
    }

    const result = await response.json();

    // Result will include a base64 string you need to convert to image
    return `data:image/png;base64,${result.image}`; // You may want to upload this to ImgBB
  } catch (error) {
    console.error('generateStyledImageStability error:', error);
    throw error;
  }
};

// AI Description Generation (OpenAI or Mock)
export const getAIDescription = async (
  style: string,
  lifestyleAnswers: any
): Promise<string> => {
  try {
    console.log('Generating AI description for style:', style);
    console.log('Lifestyle answers:', lifestyleAnswers);
    
    // Try OpenAI first if API key is available
    if (OPENAI_API_KEY) {
      try {
        console.log('Attempting to use OpenAI API...');
        
    const prompt = `Create a detailed, engaging description of a ${style} interior design transformation. 

Context:
- Style: ${style}
- Room Type: ${lifestyleAnswers.roomType || 'room'}
- Redesign Mode: ${lifestyleAnswers.redesignMode === 'replace-all' ? 'Complete redesign - AI changes everything while keeping only the basic layout' : `Partial redesign - AI keeps ${lifestyleAnswers.keepStrength || 50}% of original elements and redesigns the rest`}
- Has children: ${lifestyleAnswers.hasKids}
- Has pets: ${lifestyleAnswers.hasPets}
- Budget: ${lifestyleAnswers.budget}
- Room usage: ${lifestyleAnswers.roomUsage}

Please write a 2-3 paragraph description that:
1. Describes the visual transformation and key design elements specific to this ${lifestyleAnswers.roomType || 'room'} type
2. ${lifestyleAnswers.redesignMode === 'replace-all' ? 'Emphasizes the complete transformation and new look' : 'Explains what elements were preserved and what was redesigned'}
3. Explains how the design accommodates the user's lifestyle needs and the specific function of this ${lifestyleAnswers.roomType || 'room'}
4. Mentions the budget considerations
5. Uses engaging, descriptive language that makes the reader excited about the design

Keep it professional but warm, and focus on the benefits and beauty of the transformation.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert interior designer and copywriter who creates compelling descriptions of room transformations.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 300,
        temperature: 0.7,
      }),
    });

    const data = await response.json();

        if (response.ok) {
          console.log('Successfully generated description using OpenAI');
          return data.choices[0].message.content;
        } else {
          console.log('OpenAI API failed');
          console.log('OpenAI error:', data.error?.message);
          throw new Error('OpenAI API failed');
        }
      } catch (openaiError) {
        console.log('OpenAI API error:', openaiError);
        console.log('Falling back to mock description...');
        return generateMockDescription(style, lifestyleAnswers);
      }
    } else {
      console.log('OpenAI API key not configured, using mock description');
      return generateMockDescription(style, lifestyleAnswers);
    }
    
  } catch (error) {
    console.error('Description generation error:', error);
    console.log('Falling back to mock description...');
    return generateMockDescription(style, lifestyleAnswers);
  }
};

// Mock description generator as fallback
const generateMockDescription = (style: string, lifestyleAnswers: any): string => {
  const redesignModeText = lifestyleAnswers.redesignMode === 'replace-all'
    ? 'This complete transformation gives your room a completely new look while maintaining the basic layout structure.'
    : `This partial redesign preserves ${lifestyleAnswers.keepStrength || 50}% of your favorite elements while giving the rest a fresh, updated appearance.`;

  const styleDescriptions: Record<string, string> = {
    modern: `This stunning ${style} transformation creates a sophisticated and clean ${lifestyleAnswers.roomType || 'living space'} that perfectly balances form and function. ${redesignModeText} The design features sleek lines, minimalist furniture, and a neutral color palette that creates a timeless and elegant atmosphere. 

The space has been thoughtfully designed to accommodate your lifestyle needs, with durable materials that can withstand the playful energy of children and pets. The ${lifestyleAnswers.budget}-friendly approach ensures that every element serves both aesthetic and practical purposes, creating a beautiful yet functional environment.

Perfect for ${lifestyleAnswers.roomUsage}, this modern design emphasizes open spaces and natural light, making the ${lifestyleAnswers.roomType || 'room'} feel larger and more inviting. The carefully selected furniture pieces provide comfort while maintaining the clean, uncluttered aesthetic that defines modern interior design.`,
    
    scandinavian: `This cozy ${style} transformation brings the warmth and simplicity of Nordic design into your home. ${redesignModeText} The design features light wood elements, soft textiles, and a palette of whites and natural tones that create a serene and welcoming atmosphere.

The space has been designed with your family in mind, incorporating child and pet-friendly materials that don't compromise on style. The ${lifestyleAnswers.budget}-conscious approach focuses on quality over quantity, with each piece carefully chosen for both beauty and durability.

Ideal for ${lifestyleAnswers.roomUsage}, this Scandinavian-inspired space emphasizes comfort and connection, with plenty of seating areas and natural materials that create a sense of calm and well-being. The design philosophy of "hygge" is evident throughout, making this room a perfect sanctuary for relaxation and family time.`,
    
    minimalist: `This elegant ${style} transformation embraces the philosophy of "less is more" to create a peaceful and uncluttered living environment. ${redesignModeText} The design features essential furniture pieces, clean lines, and a carefully curated selection of items that serve both form and function.

The space has been thoughtfully designed to accommodate your lifestyle, with durable materials that can handle the daily activities of children and pets while maintaining the clean aesthetic. The ${lifestyleAnswers.budget}-friendly approach focuses on investing in quality pieces that will stand the test of time.

Perfect for ${lifestyleAnswers.roomUsage}, this minimalist design creates a sense of calm and order, with plenty of open space that allows for easy movement and flexibility. The neutral color palette and simple forms create a timeless look that will remain beautiful and relevant for years to come.`,
    
    luxury: `This sophisticated ${style} transformation creates an opulent and refined living space that exudes elegance and comfort. ${redesignModeText} The design features premium materials, carefully selected furniture pieces, and a sophisticated color scheme that creates a truly luxurious atmosphere.

The space has been designed to accommodate your lifestyle needs while maintaining the highest standards of quality and style. The ${lifestyleAnswers.budget}-appropriate approach ensures that every element contributes to the overall luxury aesthetic, with attention to detail evident in every corner.

Ideal for ${lifestyleAnswers.roomUsage}, this luxury design creates an environment that feels both grand and intimate, with comfortable seating areas and beautiful finishes that invite relaxation and enjoyment. The design balances opulence with practicality, creating a space that is both beautiful and functional.`,
    
    boho: `This vibrant ${style} transformation brings warmth, personality, and artistic flair to your living space. ${redesignModeText} The design features an eclectic mix of patterns, textures, and colors that create a unique and inviting atmosphere full of character and charm.

The space has been thoughtfully designed to accommodate your family's lifestyle, with durable and comfortable materials that can handle the energy of children and pets. The ${lifestyleAnswers.budget}-conscious approach focuses on creating a layered, collected look that feels personal and lived-in.

Perfect for ${lifestyleAnswers.roomUsage}, this bohemian design creates a space that feels warm and welcoming, with plenty of comfortable seating areas and artistic elements that spark conversation and creativity. The design embraces imperfection and celebrates individuality, creating a room that feels truly personal and inviting.`,
    
    industrial: `This striking ${style} transformation brings urban sophistication and raw beauty to your living space. The design features exposed materials, metal accents, and a mix of vintage and modern elements that create a unique and edgy atmosphere.

The space has been designed to accommodate your lifestyle needs, with durable materials that can withstand the wear and tear of daily family life. The ${lifestyleAnswers.budget}-friendly approach focuses on repurposing and upcycling elements, creating a design that is both stylish and sustainable.

Ideal for ${lifestyleAnswers.roomUsage}, this industrial design creates a space that feels both modern and timeless, with comfortable seating areas and interesting architectural details that add character and depth. The design celebrates the beauty of raw materials and honest construction, creating a room that feels authentic and lived-in.`
  };

  return styleDescriptions[style] || `This beautiful ${style} transformation creates a stunning and functional ${lifestyleAnswers.roomType || 'living space'} that perfectly suits your lifestyle. The design has been carefully planned to accommodate your needs while creating a beautiful and comfortable environment for ${lifestyleAnswers.roomUsage}.`;
};

// Helper function to convert blob to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data:image/...;base64, prefix
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data:image/...;base64, prefix
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Helper function to poll Replicate predictions
const pollStabilityPrediction = async (predictionId: string): Promise<any> => {
  const maxAttempts = 60; // 5 minutes with 5-second intervals
  let attempts = 0;

  console.log(`Starting to poll Stability prediction: ${predictionId}`);

  while (attempts < maxAttempts) {
    const response = await fetch(`/api/replicate/v1/predictions/${predictionId}`, {
      headers: {
        'Authorization': `Token ${STABILITY_API_KEY}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Stability poll error: ${response.status}`, errorText);
      throw new Error(`Stability poll error: ${response.status}`);
    }

    const result = await response.json();
    console.log(`Poll attempt ${attempts + 1}: Status = ${result.status}`);

    if (result.status === 'succeeded') {
      console.log('Stability prediction succeeded');
      return result;
    } else if (result.status === 'failed') {
      console.error('Stability prediction failed:', result.error);
      throw new Error(`Stability prediction failed: ${result.error}`);
    } else if (result.status === 'processing') {
      console.log('Stability prediction still processing...');
    } else if (result.status === 'starting') {
      console.log('Stability prediction starting...');
    }

    // Wait 5 seconds before next poll
    await new Promise(resolve => setTimeout(resolve, 5000));
    attempts++;
  }

  throw new Error('Stability prediction timed out');
};

// Helper function to get style-specific prompts with budget considerations
const getStylePrompt = (style: string, lifestyleAnswers?: any): string => {
  const baseStylePrompts: Record<string, string> = {
    modern: 'modern interior design, clean lines, minimalist furniture, neutral colors, contemporary style, sophisticated',
    scandinavian: 'scandinavian interior design, light wood, white walls, cozy textiles, natural materials, hygge style',
    minimalist: 'minimalist interior design, clean space, essential furniture only, neutral palette, zen atmosphere',
    luxury: 'luxury interior design, premium materials, elegant furniture, sophisticated color scheme, high-end finishes',
    boho: 'bohemian interior design, eclectic mix, warm colors, layered textures, artistic elements, free-spirited',
    industrial: 'industrial interior design, exposed brick, metal accents, raw materials, urban loft style, vintage elements'
  };

  let prompt = baseStylePrompts[style] || 'beautiful interior design, well-lit space, comfortable furniture';

  // Add budget-specific furniture and material details
  if (lifestyleAnswers?.budget) {
    const budgetDetails = getBudgetSpecificDetails(lifestyleAnswers.budget);
    prompt += `, ${budgetDetails}`;

    // Add style-specific budget considerations
    if (style === 'luxury' && lifestyleAnswers.budget === 'budget') {
      prompt += ', luxury-inspired design on a budget, affordable luxury alternatives, budget-conscious luxury aesthetic';
    } else if (style === 'minimalist' && lifestyleAnswers.budget === 'luxury') {
      prompt += ', premium minimalist pieces, luxury minimalism, high-end simplicity';
    } else if (style === 'industrial' && lifestyleAnswers.budget === 'budget') {
      prompt += ', affordable industrial look, budget industrial aesthetic, cost-effective industrial elements';
    }
  }

  // Add redesign mode context if available
  if (lifestyleAnswers?.redesignMode) {
    if (lifestyleAnswers.redesignMode === 'replace-all') {
      prompt += ', complete transformation, new furniture and decor, maintain room layout only';
    } else if (lifestyleAnswers.redesignMode === 'keep-some') {
      const keepPercent = lifestyleAnswers.keepStrength || 50;
      prompt += `, partial redesign, preserve ${keepPercent}% of original elements, update remaining elements`;
    }
  }

  // Add room type-specific details
  if (lifestyleAnswers?.roomType) {
    const roomTypeDetails = getRoomTypeSpecificDetails(lifestyleAnswers.roomType);
    prompt += `, ${roomTypeDetails}`;

    // Add style-specific room type considerations
    if (style === 'modern' && lifestyleAnswers.roomType === 'kitchen') {
      prompt += ', modern kitchen efficiency, smart storage solutions, contemporary appliances';
    } else if (style === 'scandinavian' && lifestyleAnswers.roomType === 'bedroom') {
      prompt += ', cozy scandinavian bedroom, warm minimalism, hygge atmosphere';
    } else if (style === 'luxury' && lifestyleAnswers.roomType === 'bathroom') {
      prompt += ', luxury bathroom design, spa-like atmosphere, premium fixtures';
    } else if (style === 'industrial' && lifestyleAnswers.roomType === 'home-office') {
      prompt += ', industrial home office, creative workspace, urban professional';
    }
  }

  // Add room usage context
  if (lifestyleAnswers?.roomUsage) {
    const roomUsageDetails = getRoomUsageDetails(lifestyleAnswers.roomUsage);
    prompt += `, ${roomUsageDetails}`;
  }

  // Add lifestyle-specific details
  if (lifestyleAnswers?.hasKids === 'yes') {
    prompt += ', child-safe furniture, rounded edges, durable materials, easy-to-clean surfaces, safety-conscious design, non-toxic materials';
  }

  if (lifestyleAnswers?.hasPets === 'yes') {
    prompt += ', pet-friendly materials, scratch-resistant fabrics, washable upholstery, durable flooring, pet-accessible design';
  }

  // Add combined lifestyle considerations
  if (lifestyleAnswers?.hasKids === 'yes' && lifestyleAnswers?.hasPets === 'yes') {
    prompt += ', family-friendly design, multi-species household, practical and durable, easy maintenance';
  }

  return prompt;
};

// Helper function to get budget-specific furniture and material details
const getBudgetSpecificDetails = (budget: string): string => {
  const budgetDetails: Record<string, string> = {
    'budget': 'affordable furniture, budget-friendly materials, simple designs, cost-effective solutions, basic finishes, economical choices, mass-produced pieces, standard fabrics, basic hardware, simple patterns, minimal decorative elements',
    'moderate': 'mid-range furniture, quality materials, balanced design, good craftsmanship, refined finishes, thoughtful selections, well-made pieces, quality fabrics, nice hardware, subtle patterns, tasteful decorative elements',
    'luxury': 'high-end furniture, premium materials, designer pieces, luxury finishes, sophisticated details, exclusive elements, custom pieces, premium fabrics, designer hardware, intricate patterns, luxury decorative elements, artisanal touches',
    'custom': 'carefully selected furniture, quality materials, personalized design, balanced investment, thoughtful curation, selected pieces, quality fabrics, nice hardware, personalized patterns, curated decorative elements'
  };

  return budgetDetails[budget] || budgetDetails['moderate'];
};

// Helper function to get room type-specific details
const getRoomTypeSpecificDetails = (roomType: string): string => {
  const roomTypeDetails: Record<string, string> = {
    'bedroom': 'bedroom design, sleeping area, personal space, relaxation zone, bedroom furniture, bedside tables, wardrobe, comfortable bedding, soft lighting, privacy considerations',
    'living-room': 'living room design, seating area, entertainment space, family gathering area, comfortable sofas, coffee tables, entertainment center, social space, relaxation area',
    'kitchen': 'kitchen design, cooking space, food preparation area, dining nook, kitchen cabinets, countertops, appliances, functional layout, cooking efficiency, social cooking space',
    'dining-room': 'dining room design, formal dining area, meal space, gathering place, dining table, chairs, lighting, formal atmosphere, entertaining space',
    'bathroom': 'bathroom design, hygiene space, relaxation area, storage solutions, bathroom fixtures, vanity, shower, bathtub, storage cabinets, spa-like atmosphere',
    'home-office': 'home office design, workspace, productivity area, focus zone, desk, office chair, storage solutions, good lighting, professional atmosphere, work efficiency'
  };

  return roomTypeDetails[roomType] || roomTypeDetails['living-room'];
};

// Helper function to get room usage-specific details
const getRoomUsageDetails = (roomUsage: string): string => {
  const roomUsageDetails: Record<string, string> = {
    'relaxation': 'relaxation-focused design, calming atmosphere, cozy elements, peaceful environment, restful space, quiet vibes, comfortable seating, soft lighting',
    'entertaining': 'entertainment-focused design, social space, impressive atmosphere, guest-friendly layout, conversation areas, welcoming environment, stylish presentation',
    'work': 'work-focused design, productivity environment, organized space, functional layout, efficient workspace, professional atmosphere, focus-oriented design',
    'family': 'family-focused design, durable materials, comfortable environment, multi-functional space, child-friendly layout, practical design, family gathering areas'
  };

  return roomUsageDetails[roomUsage] || roomUsageDetails['relaxation'];
};

// Main function to orchestrate the entire AI processing pipeline
export const processRoomDesign = async (
  imageFile: File,
  style: string,
  lifestyleAnswers: any
): Promise<{
  generatedImage: string;
  aiDescription: string;
}> => {
  try {
    console.log('Starting AI processing pipeline...');

    // Step 1: Upload image to ImgBB
    console.log('Step 1: Uploading image...');
    const imageUrl = await uploadToImgBB(imageFile);
    console.log('Image uploaded:', imageUrl);

    // Step 2: Generate depth map with Stability AI
    console.log('Step 2: Generating depth map...');
    const depthMapUrl = await generateStyledImageStability(imageUrl, imageFile, lifestyleAnswers);
    console.log('Depth map generated');

    // Step 3: Generate styled image with Stability AI
    console.log('Step 3: Generating styled image...');
    console.log('STABILITY_API_KEY available:', !!STABILITY_API_KEY);

    // Get enhanced style prompt with redesign mode context
    const enhancedPrompt = getStylePrompt(style, lifestyleAnswers);
    console.log('Enhanced prompt with redesign mode:', enhancedPrompt);

    const generatedImageUrl = await generateStyledImageStability(enhancedPrompt, imageFile, lifestyleAnswers);
    console.log('Styled image generated');

    // Step 4: Generate AI description with OpenAI
    console.log('Step 4: Generating AI description...');
    const aiDescription = await getAIDescription(style, lifestyleAnswers);
    console.log('AI description generated');

    return {
      generatedImage: generatedImageUrl,
      aiDescription: aiDescription,
    };
  } catch (error) {
    console.error('AI processing pipeline error:', error);
    throw error;
  }
}; 