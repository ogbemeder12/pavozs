import { apiService } from './api';
import { PortfolioDesign } from '@/lib/portfolioStorage';

export interface CreateDesignRequest {
  title: string;
  style: string;
  description?: string;
  originalImage: string;
  generatedImage: string;
  lifestyleAnswers?: any;
}

export interface UpdateDesignRequest {
  title?: string;
  description?: string;
  isFavorite?: boolean;
}

export interface DesignStats {
  total_designs: number;
  favorite_designs: number;
  recent_designs: number;
  unique_styles: number;
  portfolio_views: number;
  style_stats: Array<{
    style: string;
    count: number;
    percentage: number;
  }>;
}

export interface Achievement {
  id: number;
  user_id: number;
  type: string;
  title: string;
  description: string;
  icon: string;
  unlocked_at: string | null;
  progress: number;
  target: number;
  is_unlocked: boolean;
  created_at: string;
  updated_at: string;
}

export const designApi = {
  // Get all designs for the authenticated user
  getAllDesigns: async (): Promise<PortfolioDesign[]> => {
    try {
      const response = await apiService.getDesigns();
      if (response.success && response.data) {
        return response.data.map((design: any) => ({
          id: design.id.toString(),
          title: design.title,
          style: design.style,
          date: design.created_at,
          originalImage: design.original_image,
          generatedImage: design.generated_image,
          description: design.description || '',
          lifestyleAnswers: design.lifestyle_answers || {},
          likes: design.likes || 0,
          isFavorite: design.is_favorite || false,
        }));
      }
      throw new Error(response.message || 'Failed to fetch designs');
    } catch (error) {
      console.error('Error fetching designs:', error);
      throw error;
    }
  },

  // Save a new design
  saveDesign: async (designData: CreateDesignRequest): Promise<PortfolioDesign> => {
    try {
      console.log('🔄 DESIGN API - Attempting to save design:', designData);
      
      const response = await apiService.saveDesign({
        title: designData.title,
        style: designData.style,
        description: designData.description,
        original_image: designData.originalImage,
        generated_image: designData.generatedImage,
        lifestyle_answers: designData.lifestyleAnswers,
      });

      console.log('✅ DESIGN API - Save response received:', response);

      if (response.success && response.data) {
        const design = response.data;
        return {
          id: design.id.toString(),
          title: design.title,
          style: design.style,
          date: design.created_at,
          originalImage: design.original_image,
          generatedImage: design.generated_image,
          description: design.description || '',
          lifestyleAnswers: design.lifestyle_answers || {},
          likes: design.likes || 0,
          isFavorite: design.is_favorite || false,
        };
      }
      throw new Error(response.message || 'Failed to save design');
    } catch (error: any) {
      console.error('❌ DESIGN API - Error saving design:', error);
      
      // Enhanced error logging with all available details
      if (error.response) {
        console.error('📊 DESIGN API - Response details:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          validationErrors: error.validationErrors,
          originalMessage: error.originalMessage
        });
      }
      
      // Log the full error object for debugging
      console.error('🔍 DESIGN API - Full error object:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
        response: error.response,
        status: error.status
      });
      
      throw error;
    }
  },

  // Update a design
  updateDesign: async (id: string, updates: UpdateDesignRequest): Promise<PortfolioDesign> => {
    try {
      const response = await apiService.updateDesign(id, updates);
      if (response.success && response.data) {
        const design = response.data;
        return {
          id: design.id.toString(),
          title: design.title,
          style: design.style,
          date: design.created_at,
          originalImage: design.original_image,
          generatedImage: design.generated_image,
          description: design.description || '',
          lifestyleAnswers: design.lifestyle_answers || {},
          likes: design.likes || 0,
          isFavorite: design.is_favorite || false,
        };
      }
      throw new Error(response.message || 'Failed to update design');
    } catch (error) {
      console.error('Error updating design:', error);
      throw error;
    }
  },

  // Delete a design
  deleteDesign: async (id: string): Promise<boolean> => {
    try {
      const response = await apiService.deleteDesign(id);
      return response.success;
    } catch (error) {
      console.error('Error deleting design:', error);
      throw error;
    }
  },

  // Toggle favorite status
  toggleFavorite: async (id: string): Promise<PortfolioDesign> => {
    try {
      const response = await apiService.toggleFavorite(id);
      if (response.success && response.data) {
        const design = response.data;
        return {
          id: design.id.toString(),
          title: design.title,
          style: design.style,
          date: design.created_at,
          originalImage: design.original_image,
          generatedImage: design.generated_image,
          description: design.description || '',
          lifestyleAnswers: design.lifestyle_answers || {},
          likes: design.likes || 0,
          isFavorite: design.is_favorite || false,
        };
      }
      throw new Error(response.message || 'Failed to toggle favorite');
    } catch (error) {
      console.error('Error toggling favorite:', error);
      throw error;
    }
  },

  // Get design statistics
  getStats: async (): Promise<DesignStats> => {
    try {
      const response = await apiService.getDesignStats();
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch stats');
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  },

  // Get designs by style
  getDesignsByStyle: async (style: string): Promise<PortfolioDesign[]> => {
    try {
      const response = await apiService.getDesignsByStyle(style);
      if (response.success && response.data) {
        return response.data.map((design: any) => ({
          id: design.id.toString(),
          title: design.title,
          style: design.style,
          date: design.created_at,
          originalImage: design.original_image,
          generatedImage: design.generated_image,
          description: design.description || '',
          lifestyleAnswers: design.lifestyle_answers || {},
          likes: design.likes || 0,
          isFavorite: design.is_favorite || false,
        }));
      }
      throw new Error(response.message || 'Failed to fetch designs by style');
    } catch (error) {
      console.error('Error fetching designs by style:', error);
      throw error;
    }
  },

  // Increment view count for a design
  incrementViews: async (designId: string): Promise<{ views: number }> => {
    try {
      const response = await apiService.incrementDesignViews(designId);
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to increment view count');
    } catch (error) {
      console.error('Error incrementing design views:', error);
      throw error;
    }
  },

  // Get all achievements for the authenticated user
  getAchievements: async (): Promise<Achievement[]> => {
    try {
      const response = await apiService.getAchievements();
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch achievements');
    } catch (error) {
      console.error('Error fetching achievements:', error);
      throw error;
    }
  },

  // Check and update achievements for the authenticated user
  checkAchievements: async (): Promise<{ newly_unlocked: Achievement[], total_unlocked: number, total_achievements: number }> => {
    try {
      const response = await apiService.checkAchievements();
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to check achievements');
    } catch (error) {
      console.error('Error checking achievements:', error);
      throw error;
    }
  },

  // Initialize achievements for the authenticated user
  initializeAchievements: async (): Promise<void> => {
    try {
      const response = await apiService.initializeAchievements();
      if (!response.success) {
        throw new Error(response.message || 'Failed to initialize achievements');
      }
    } catch (error) {
      console.error('Error initializing achievements:', error);
      throw error;
    }
  },
};
