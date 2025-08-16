export interface PortfolioDesign {
  id: string;
  title: string;
  style: string;
  date: string;
  originalImage: string;
  generatedImage: string;
  description: string;
  lifestyleAnswers: any;
  likes: number;
  isFavorite: boolean;
}

const STORAGE_KEY = 'spacecraft_portfolio_designs';

export const portfolioStorage = {
  // Get all designs from localStorage
  getAllDesigns: (): PortfolioDesign[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading portfolio designs:', error);
      return [];
    }
  },

  // Save a new design
  saveDesign: (design: Omit<PortfolioDesign, 'id' | 'date' | 'likes' | 'isFavorite'>): PortfolioDesign => {
    const designs = portfolioStorage.getAllDesigns();
    
    const newDesign: PortfolioDesign = {
      ...design,
      id: `design_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
      likes: 0,
      isFavorite: false,
    };

    designs.unshift(newDesign); // Add to beginning of array
    localStorage.setItem(STORAGE_KEY, JSON.stringify(designs));
    
    return newDesign;
  },

  // Update a design (for likes, favorites, etc.)
  updateDesign: (id: string, updates: Partial<PortfolioDesign>): PortfolioDesign | null => {
    const designs = portfolioStorage.getAllDesigns();
    const index = designs.findIndex(design => design.id === id);
    
    if (index === -1) return null;
    
    designs[index] = { ...designs[index], ...updates };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(designs));
    
    return designs[index];
  },

  // Delete a design
  deleteDesign: (id: string): boolean => {
    const designs = portfolioStorage.getAllDesigns();
    const filteredDesigns = designs.filter(design => design.id !== id);
    
    if (filteredDesigns.length === designs.length) return false;
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredDesigns));
    return true;
  },

  // Get design by ID
  getDesignById: (id: string): PortfolioDesign | null => {
    const designs = portfolioStorage.getAllDesigns();
    return designs.find(design => design.id === id) || null;
  },

  // Get design count
  getDesignCount: (): number => {
    return portfolioStorage.getAllDesigns().length;
  },

  // Get designs by style
  getDesignsByStyle: (style: string): PortfolioDesign[] => {
    const designs = portfolioStorage.getAllDesigns();
    return designs.filter(design => design.style === style);
  },

  // Get favorite designs
  getFavoriteDesigns: (): PortfolioDesign[] => {
    const designs = portfolioStorage.getAllDesigns();
    return designs.filter(design => design.isFavorite);
  },

  // Clear all designs (for testing)
  clearAllDesigns: (): void => {
    localStorage.removeItem(STORAGE_KEY);
  },

  // Add some sample designs for demonstration
  addSampleDesigns: (): void => {
    const existingDesigns = portfolioStorage.getAllDesigns();
    if (existingDesigns.length > 0) return; // Don't add samples if designs already exist

    const sampleDesigns: Omit<PortfolioDesign, 'id' | 'date' | 'likes' | 'isFavorite'>[] = [
      {
        title: 'Living Room Transformation',
        style: 'Modern Minimalist',
        originalImage: '/placeholder.svg',
        generatedImage: '/placeholder.svg',
        description: 'A clean, modern living room with minimalist furniture and neutral colors.',
        lifestyleAnswers: {
          hasKids: 'no',
          hasPets: 'no',
          budget: 'medium',
          roomUsage: 'entertaining'
        }
      },
      {
        title: 'Bedroom Makeover',
        style: 'Scandinavian',
        originalImage: '/placeholder.svg',
        generatedImage: '/placeholder.svg',
        description: 'Cozy Scandinavian bedroom with natural materials and warm lighting.',
        lifestyleAnswers: {
          hasKids: 'no',
          hasPets: 'yes',
          budget: 'low',
          roomUsage: 'sleeping'
        }
      },
      {
        title: 'Kitchen Redesign',
        style: 'Industrial',
        originalImage: '/placeholder.svg',
        generatedImage: '/placeholder.svg',
        description: 'Industrial kitchen with exposed brick, metal accents, and open shelving.',
        lifestyleAnswers: {
          hasKids: 'yes',
          hasPets: 'no',
          budget: 'high',
          roomUsage: 'cooking'
        }
      }
    ];

    sampleDesigns.forEach(design => {
      portfolioStorage.saveDesign(design);
    });
  }
}; 