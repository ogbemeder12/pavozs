import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Filter, 
  Grid, 
  List,
  Heart,
  Download,
  Share2,
  Edit3,
  Trash2,
  Calendar,
  Palette,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import DashboardLayout from '@/components/DashboardLayout';
import { PortfolioDesign } from '@/lib/portfolioStorage';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { designApi } from '@/services/designApi';
import { Achievement } from '@/services/designApi';
import Achievements from '@/components/Achievements';

const Portfolio = () => {
  const navigate = useNavigate();
  const { errorToast, successToast } = useToast();
  const { user: authUser } = useAuth();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [designs, setDesigns] = useState<PortfolioDesign[]>([]);
  const [loading, setLoading] = useState(true);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [achievementsLoading, setAchievementsLoading] = useState(true);

  // Load designs from backend API
  useEffect(() => {
    const loadDesigns = async () => {
      if (!authUser) return;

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

    loadDesigns();
  }, [authUser, errorToast]);

  // Load achievements from backend API
  useEffect(() => {
    const loadAchievements = async () => {
      if (!authUser) return;

      try {
        setAchievementsLoading(true);
        const achievementsData = await designApi.getAchievements();
        setAchievements(achievementsData);
      } catch (error) {
        console.error('Error loading achievements:', error);
        // Don't show error toast for achievements as they're not critical
      } finally {
        setAchievementsLoading(false);
      }
    };

    loadAchievements();
  }, [authUser]);

  const handleCreateNew = () => {
    navigate('/upload');
  };

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleToggleFavorite = async (designId: string) => {
    try {
      const updatedDesign = await designApi.toggleFavorite(designId);
      setDesigns(prev => prev.map(d => d.id === designId ? updatedDesign : d));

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

  const handleLike = async (designId: string) => {
    try {
      // Note: Backend doesn't have a like endpoint yet, so we'll just update locally for now
      setDesigns(prev => prev.map(d =>
        d.id === designId ? { ...d, likes: d.likes + 1 } : d
      ));

      successToast({
        title: "Design Liked",
        description: "Design has been liked!"
      });
    } catch (error) {
      errorToast({
        title: "Like Failed",
        description: "Failed to like design. Please try again."
      });
    }
  };

  const handleDelete = async (designId: string) => {
    if (window.confirm('Are you sure you want to delete this design? This action cannot be undone.')) {
      try {
        await designApi.deleteDesign(designId);
        setDesigns(prev => prev.filter(d => d.id !== designId));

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
    }
  };

  const handleRefresh = async () => {
    if (!authUser) return;

    try {
      setLoading(true);
      const designsData = await designApi.getAllDesigns();
      setDesigns(designsData);

      successToast({
        title: "Portfolio Refreshed",
        description: "Your portfolio has been updated with the latest designs."
      });
    } catch (error) {
      console.error('Error refreshing designs:', error);
      errorToast({
        title: "Refresh Failed",
        description: "Failed to refresh portfolio. Please try again."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (design: PortfolioDesign) => {
    // Navigate to upload page with design data for editing
    // You can pass the design data through URL params or localStorage
    localStorage.setItem('editingDesign', JSON.stringify(design));
    navigate('/upload?edit=true');
  };

  const handleDownload = async (design: PortfolioDesign) => {
    try {
      // Create a canvas to combine original and generated images
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Canvas context not available');
      }

      // Set canvas size for a side-by-side layout
      canvas.width = 1200;
      canvas.height = 600;

      // Load images
      const originalImg = new Image();
      const generatedImg = new Image();
      
      originalImg.crossOrigin = 'anonymous';
      generatedImg.crossOrigin = 'anonymous';

      await new Promise((resolve, reject) => {
        originalImg.onload = () => {
          generatedImg.onload = resolve;
          generatedImg.onerror = reject;
        };
        originalImg.onerror = reject;
        
        originalImg.src = design.originalImage || '/placeholder.svg';
        generatedImg.src = design.generatedImage || '/placeholder.svg';
      });

      // Draw background
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw images side by side
      const imgWidth = 580;
      const imgHeight = 500;
      const margin = 20;

      // Original image (left)
      ctx.drawImage(originalImg, margin, margin, imgWidth, imgHeight);
      
      // Generated image (right)
      ctx.drawImage(generatedImg, margin + imgWidth + margin, margin, imgWidth, imgHeight);

      // Add text labels
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Original Room', margin + imgWidth/2, imgHeight + margin + 30);
      ctx.fillText('AI Generated Design', margin + imgWidth + margin + imgWidth/2, imgHeight + margin + 30);

      // Add design info
      ctx.font = '16px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(`Design: ${design.title}`, margin, canvas.height - 60);
      ctx.fillText(`Style: ${design.style}`, margin, canvas.height - 40);
      ctx.fillText(`Created: ${new Date(design.date).toLocaleDateString()}`, margin, canvas.height - 20);

      // Convert to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${design.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_design.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      }, 'image/png');

    } catch (error) {
      console.error('Error downloading design:', error);
      errorToast({
        title: "Download Failed",
        description: "Failed to download design. Please try again."
      });
    }
  };

  const handleShare = async (design: PortfolioDesign) => {
    try {
      // Create share data
      const shareData = {
        title: design.title,
        text: `Check out my AI-generated ${design.style} design: ${design.description}`,
        url: window.location.href // You can create a specific URL for sharing
      };

      // Try native sharing first (mobile devices)
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        // Fallback to clipboard copy
        const shareText = `${shareData.title}\n\n${shareData.text}\n\n${shareData.url}`;
        await navigator.clipboard.writeText(shareText);
        alert('Design details copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing design:', error);
      errorToast({
        title: "Share Failed",
        description: "Failed to share design. Please try again."
      });
    }
  };

  // Filter and sort designs
  const filteredDesigns = designs
    .filter(design => {
      const matchesSearch = design.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           design.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStyle = selectedStyle === 'all' || design.style === selectedStyle;
      return matchesSearch && matchesStyle;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'likes':
          return b.likes - a.likes;
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  const uniqueStyles = [...new Set(designs.map(d => d.style))];

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center pt-32 lg:justify-between gap-6 mb-8">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={loading}
            className="flex items-center gap-2 text-design-navy hover:bg-design-navy/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-4xl font-bold text-design-navy mb-2">
              My Design Portfolio
            </h1>
            <p className="text-design-navy/70 text-lg">
              {loading ? 'Loading designs...' : `${filteredDesigns.length} of ${designs.length} designs`}
            </p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="lg"
            disabled={loading}
            className="border-design-navy text-design-navy hover:bg-design-navy hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-5 h-5 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            onClick={handleCreateNew}
            size="lg"
            disabled={loading}
            className="bg-gradient-to-r from-design-purple to-design-gold text-white hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create New Design
          </Button>
        </div>
      </div>

      {/* Achievements Section */}
      <Achievements
        achievements={achievements}
        loading={achievementsLoading}
      />

      {/* Filters and Search */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search designs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                disabled={loading}
              />
            </div>
            
            <Select value={selectedStyle} onValueChange={setSelectedStyle} disabled={loading}>
              <SelectTrigger>
                <SelectValue placeholder={loading ? "Loading styles..." : "Filter by style"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Styles</SelectItem>
                {uniqueStyles.map(style => (
                  <SelectItem key={style} value={style}>{style}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy} disabled={loading}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date Created</SelectItem>
                <SelectItem value="likes">Most Liked</SelectItem>
                <SelectItem value="title">Title A-Z</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
                disabled={loading}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                disabled={loading}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-design-purple mx-auto mb-4"></div>
            <p className="text-design-navy/70">Loading your portfolio...</p>
          </div>
        </div>
      )}

      {/* Portfolio Grid/List */}
      {!loading && viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDesigns.map((design) => (
            <Card key={design.id} className="group hover:shadow-lg transition-all duration-300">
              <div className="relative">
                <div className="w-full h-48 bg-gray-200 rounded-t-lg overflow-hidden">
                  <img
                    src={design.generatedImage || '/placeholder.svg'}
                    alt={design.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/placeholder.svg';
                    }}
                  />
                </div>
                <div className="absolute top-3 right-3">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="bg-white/80 hover:bg-white text-gray-700"
                    onClick={() => handleToggleFavorite(design.id)}
                  >
                    <Heart className={`w-4 h-4 ${design.isFavorite ? 'text-red-500 fill-current' : ''}`} />
                  </Button>
                </div>
                <div className="absolute top-3 left-3">
                  <Badge variant="secondary" className="bg-white/80 text-gray-700">
                    {design.style}
                  </Badge>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-design-navy mb-2 group-hover:text-design-purple transition-colors">
                  {design.title}
                </h3>
                <p className="text-sm text-design-navy/60 mb-3 line-clamp-2">
                  {design.description}
                </p>
                <div className="flex items-center justify-between text-sm text-design-navy/60 mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(design.date).toLocaleDateString()}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-auto p-1 text-design-navy/60 hover:text-design-navy"
                    onClick={() => handleLike(design.id)}
                  >
                    <Heart className="w-3 h-3 mr-1" />
                    {design.likes}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleEdit(design)}
                  >
                    <Edit3 className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleDownload(design)}
                  >
                    <Download className="w-3 h-3" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleShare(design)}
                  >
                    <Share2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !loading && (
        <div className="space-y-4">
          {filteredDesigns.map((design) => (
            <Card key={design.id} className="group hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={design.generatedImage || '/placeholder.svg'}
                      alt={design.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/placeholder.svg';
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-design-navy group-hover:text-design-purple transition-colors">
                          {design.title}
                        </h3>
                        <p className="text-sm text-design-navy/60 mt-1">
                          {design.description}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggleFavorite(design.id)}
                      >
                        <Heart className={`w-4 h-4 ${design.isFavorite ? 'text-red-500 fill-current' : ''}`} />
                      </Button>
                    </div>
                    <div className="flex items-center gap-4 mb-3">
                      <Badge variant="secondary">{design.style}</Badge>
                      <span className="text-sm text-design-navy/60 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(design.date).toLocaleDateString()}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-auto p-1 text-design-navy/60 hover:text-design-navy"
                        onClick={() => handleLike(design.id)}
                      >
                        <Heart className="w-3 h-3 mr-1" />
                        {design.likes} likes
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleEdit(design)}
                      >
                        <Edit3 className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDownload(design)}
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleShare(design)}
                      >
                        <Share2 className="w-3 h-3 mr-1" />
                        Share
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDelete(design.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredDesigns.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Palette className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-design-navy mb-2">
              {searchTerm || selectedStyle !== 'all' ? 'No designs found' : 'No designs yet'}
            </h3>
            <p className="text-design-navy/60 mb-6">
              {searchTerm || selectedStyle !== 'all' 
                ? 'Try adjusting your search or filters to find what you\'re looking for'
                : 'You haven\'t created any designs yet. Start your design journey today!'
              }
            </p>
            <Button
              onClick={handleCreateNew}
              disabled={loading}
              className="bg-gradient-to-r from-design-purple to-design-gold text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Design
            </Button>
          </CardContent>
        </Card>
      )}
    </DashboardLayout>
  );
};

export default Portfolio; 