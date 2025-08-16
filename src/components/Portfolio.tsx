
import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Heart, Share2, Calendar, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PortfolioDesign } from '@/lib/portfolioStorage';
import { designApi } from '@/services/designApi';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface PortfolioProps {
  onBack: () => void;
}

const Portfolio = ({ onBack }: PortfolioProps) => {
  const [designs, setDesigns] = useState<PortfolioDesign[]>([]);
  const [loading, setLoading] = useState(true);
  const { errorToast, successToast } = useToast();
  const { user: authUser } = useAuth();

  // Load designs from API
  useEffect(() => {
    const loadDesigns = async () => {
      try {
        setLoading(true);
        const designsData = await designApi.getAllDesigns();
        setDesigns(designsData);
      } catch (error) {
        console.error('Error loading designs:', error);
        errorToast({
          title: "Loading Failed",
          description: "Failed to load your designs. Please try again."
        });
      } finally {
        setLoading(false);
      }
    };

    if (authUser) {
      loadDesigns();
    }
  }, [authUser, errorToast]);

  const handleCreateNew = () => {
    window.location.reload();
  };

  const handleToggleFavorite = async (design: PortfolioDesign) => {
    try {
      const updatedDesign = await designApi.toggleFavorite(design.id);
      setDesigns(prev => prev.map(d => d.id === design.id ? updatedDesign : d));

      successToast({
        title: "Favorite Updated",
        description: `Design ${updatedDesign.isFavorite ? 'added to' : 'removed from'} favorites.`
      });
    } catch (error) {
      errorToast({
        title: "Update Failed",
        description: "Failed to update favorite status. Please try again."
      });
    }
  };

  const handleDeleteDesign = async (design: PortfolioDesign) => {
    try {
      await designApi.deleteDesign(design.id);
      setDesigns(prev => prev.filter(d => d.id !== design.id));

      successToast({
        title: "Design Deleted",
        description: "Design has been successfully deleted."
      });
    } catch (error) {
      errorToast({
        title: "Delete Failed",
        description: "Failed to delete design. Please try again."
      });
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
            <ArrowLeft className="w-5 h-5" />
            Back to Design
          </Button>
        </div>

        <div className="max-w-6xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-design-navy mb-4">
              Your Design Portfolio
            </h1>
            <p className="text-lg text-design-navy/70 mb-6">
              Your collection of AI-generated room transformations
            </p>
            
            <Button
              onClick={handleCreateNew}
              size="lg"
              className="bg-gradient-to-r from-design-purple to-design-gold text-white px-8 hover:scale-105 transition-transform"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create New Design
            </Button>
          </div>

          {/* Portfolio Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-design-navy mb-2">
                {loading ? '...' : designs.length}
              </div>
              <div className="text-design-navy/60">Designs Created</div>
            </Card>
            
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-design-purple mb-2">
                {loading ? '...' : designs.reduce((sum, design) => sum + design.likes, 0)}
              </div>
              <div className="text-design-navy/60">Total Likes</div>
            </Card>
            
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-design-gold mb-2">
                {loading ? '...' : new Set(designs.map(d => d.style)).size}
              </div>
              <div className="text-design-navy/60">Styles Explored</div>
            </Card>
          </div>

          {/* Portfolio Grid */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-design-purple mx-auto mb-4"></div>
              <p className="text-design-navy/70">Loading your designs...</p>
            </div>
          ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                {designs.map((design) => (
                  <Card key={design.id} className="overflow-hidden hover:shadow-xl transition-shadow group">
                    {/* Before/After Images */}
                    <div className="relative h-48 overflow-hidden">
                      <div className="absolute inset-0 grid grid-cols-2">
                        <div className="relative">
                          <img
                            src={design.originalImage}
                            alt="Original"
                            className="w-full h-full object-cover"
                          />
                          <Badge className="absolute top-2 left-2 bg-gray-800 text-white text-xs">
                            BEFORE
                          </Badge>
                        </div>
                        <div className="relative">
                          <img
                            src={design.generatedImage}
                            alt="Designed"
                            className="w-full h-full object-cover"
                          />
                          <Badge className="absolute top-2 right-2 bg-gradient-to-r from-design-purple to-design-gold text-white text-xs">
                            AFTER
                          </Badge>
                        </div>
                      </div>

                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          className={`bg-white/90 text-design-navy ${design.isFavorite ? 'text-red-500' : ''}`}
                          onClick={() => handleToggleFavorite(design)}
                        >
                          <Heart className={`w-4 h-4 mr-1 ${design.isFavorite ? 'fill-current' : ''}`} />
                          {design.likes}
                        </Button>
                        <Button size="sm" variant="secondary" className="bg-white/90 text-design-navy">
                          <Share2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="bg-red-500 text-white hover:bg-red-600"
                          onClick={() => handleDeleteDesign(design)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-design-navy">
                          {design.title}
                        </h3>
                        <Badge variant="secondary" className="bg-design-purple/10 text-design-purple">
                          {design.style}
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between text-sm text-design-navy/60">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(design.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Heart className="w-4 h-4" />
                          {design.likes} likes
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
          )}

          {/* Empty State Message */}
          {!loading && designs.length === 0 && (
            <Card className="p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-design-purple to-design-gold rounded-full flex items-center justify-center opacity-50">
                <Plus className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-design-navy mb-2">
                No designs yet
              </h3>
              <p className="text-design-navy/60 mb-6">
                Start creating your first AI-powered room design
              </p>
              <Button
                onClick={handleCreateNew}
                className="bg-gradient-to-r from-design-purple to-design-gold text-white"
              >
                Create Your First Design
              </Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
