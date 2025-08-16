import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit3, 
  Save, 
  X, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Instagram, 
  Camera,
  Shield,
  Calendar,
  Crown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { apiService } from '@/services/api';

interface ExtendedUser {
  name: string;
  email: string;
  avatar?: string | null;
  memberSince: string;
  subscription: string;
  phone: string;
  location: string;
  bio: string;
  website: string;
  socialLinks: {
    instagram: string;
    tweeter: string;
    facebook: string;
  };
}

const Profile = () => {
  const navigate = useNavigate();
  const { user: authUser, refreshUser } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Create extended user profile from auth user
  const createUserProfile = (authUser: any): ExtendedUser => {
    return {
      name: authUser?.name || 'User',
      email: authUser?.email || '',
      avatar: null,
      memberSince: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      subscription: 'Free',
      phone: '',
      location: '',
      bio: 'Interior design enthusiast and AI-powered room transformation specialist.',
      website: '',
      socialLinks: {
        instagram: '',
        tweeter: '',
        facebook: ''
      }
    };
  };

  const [user, setUser] = useState<ExtendedUser>(() => 
    authUser ? createUserProfile(authUser) : createUserProfile({})
  );

  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location,
    bio: user.bio,
    website: user.website,
    instagram: user.socialLinks.instagram,
    tweeter: user.socialLinks.tweeter,
    facebook: user.socialLinks.facebook
  });

  // Update user profile when auth user changes
  useEffect(() => {
    if (authUser) {
      const newUser = createUserProfile(authUser);
      setUser(newUser);
      setFormData({
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        location: newUser.location,
        bio: newUser.bio,
        website: newUser.website,
        instagram: newUser.socialLinks.instagram,
        tweeter: newUser.socialLinks.tweeter,
        facebook: newUser.socialLinks.facebook
      });
    }
  }, [authUser]);

  // Load full profile data from backend when component mounts
  useEffect(() => {
    const loadFullProfile = async () => {
      if (authUser) {
        try {
          console.log('🔄 PROFILE - Loading full profile data from backend...');
          const response = await apiService.getCurrentUser();
          console.log('🟢 PROFILE - Full profile response:', response);

          if (response.success && response.user) {
            const fullProfileUser = {
              ...user,
              name: response.user.name || user.name,
              email: response.user.email || user.email,
              phone: response.user.phone || user.phone,
              location: response.user.location || user.location,
              bio: response.user.bio || user.bio,
              website: response.user.website || user.website,
              socialLinks: {
                instagram: response.user.social_links?.instagram || user.socialLinks.instagram,
                tweeter: response.user.social_links?.tweeter || user.socialLinks.tweeter,
                facebook: response.user.social_links?.facebook || user.socialLinks.facebook
              }
            };

            console.log('🟡 PROFILE - Full profile user object:', fullProfileUser);
            setUser(fullProfileUser);

            // Update form data to match the loaded profile
            setFormData({
              name: fullProfileUser.name,
              email: fullProfileUser.email,
              phone: fullProfileUser.phone,
              location: fullProfileUser.location,
              bio: fullProfileUser.bio,
              website: fullProfileUser.website,
              instagram: fullProfileUser.socialLinks.instagram,
              tweeter: fullProfileUser.socialLinks.tweeter,
              facebook: fullProfileUser.socialLinks.facebook
            });

            console.log('🟡 PROFILE - Updated form data:', formData);
          }
        } catch (error) {
          console.error('❌ PROFILE - Error loading full profile:', error);
        }
      }
    };

    loadFullProfile();
  }, [authUser]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Prepare the data for the API
      const profileData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || undefined,
        location: formData.location || undefined,
        bio: formData.bio || undefined,
        website: formData.website || undefined,
        social_links: {
          instagram: formData.instagram || undefined,
          tweeter: formData.tweeter || undefined,
          facebook: formData.facebook || undefined
        }
      };

      // Log the data being sent to backend
      console.log('🔵 PROFILE UPDATE - Data being sent to backend:', profileData);
      console.log('🔵 PROFILE UPDATE - Current formData:', formData);

      // Call the API to update the profile
      const response = await apiService.updateProfile(profileData);
      
      // Log the response from backend
      console.log('🟢 PROFILE UPDATE - Backend response:', response);
      console.log('🟢 PROFILE UPDATE - Response user data:', response.user);

      if (response.success && response.user) {
        // Update local user data with the response from backend
        const updatedUser = {
          ...user,
          name: response.user.name || formData.name,
          email: response.user.email || formData.email,
          phone: response.user.phone || formData.phone,
          location: response.user.location || formData.location,
          bio: response.user.bio || formData.bio,
          website: response.user.website || formData.website,
          socialLinks: {
            instagram: response.user.social_links?.instagram || formData.instagram,
            tweeter: response.user.social_links?.tweeter || formData.tweeter,
            facebook: response.user.social_links?.facebook || formData.facebook
          }
        };

        console.log('🟡 PROFILE UPDATE - Updated user object:', updatedUser);

        setUser(updatedUser);

        // Update form data to match the saved data
        const newFormData = {
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
          location: updatedUser.location,
          bio: updatedUser.bio,
          website: updatedUser.website,
          instagram: updatedUser.socialLinks.instagram,
          tweeter: updatedUser.socialLinks.tweeter,
          facebook: updatedUser.socialLinks.facebook
        };

        console.log('🟡 PROFILE UPDATE - New form data:', newFormData);
        setFormData(newFormData);
        
        // Refresh the auth context to sync with backend
        console.log('🔄 PROFILE UPDATE - Calling refreshUser()...');
        await refreshUser();
        console.log('✅ PROFILE UPDATE - refreshUser() completed');
        
        setIsEditing(false);
        toast({
          title: "Profile Updated",
          description: "Your profile has been updated successfully!",
        });
      } else {
        console.error('❌ PROFILE UPDATE - Backend response indicates failure:', response);
        throw new Error(response.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('❌ PROFILE UPDATE - Error occurred:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      location: user.location,
      bio: user.bio,
      website: user.website,
      instagram: user.socialLinks.instagram,
      tweeter: user.socialLinks.tweeter,
      facebook: user.socialLinks.facebook
    });
    setIsEditing(false);
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto pt-32">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-design-navy mb-2">Profile</h1>
          <p className="text-design-navy/70">Manage your account and personal information</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border-design-navy/10">
              <CardHeader className="text-center">
                <div className="relative inline-block">
                  <Avatar className="w-24 h-24 mx-auto mb-4">
                    <AvatarImage src={user.avatar || undefined} />
                    <AvatarFallback className="text-2xl bg-gradient-to-r from-design-purple to-design-gold text-white">
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  {isEditing && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="absolute -bottom-2 -right-2 w-8 h-8 p-0 rounded-full bg-white border-2 border-design-purple"
                    >
                      <Camera className="w-3 h-3" />
                    </Button>
                  )}
                </div>
                <CardTitle className="text-xl">{user.name}</CardTitle>
                <CardDescription className="text-design-navy/70">{user.email}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-design-navy/60 text-sm">Member since</span>
                  <span className="font-medium text-sm">{user.memberSince}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-design-navy/60 text-sm">Subscription</span>
                  <Badge variant="secondary" className="text-xs">
                    <Crown className="w-3 h-3 mr-1" />
                    {user.subscription}
                  </Badge>
                </div>
                <Separator />
                <div className="text-center">
                  <Button
                    variant={isEditing ? "outline" : "default"}
                    onClick={() => setIsEditing(!isEditing)}
                    className="w-full"
                  >
                    {isEditing ? (
                      <>
                        <X className="w-4 h-4 mr-2" />
                        Cancel Edit
                      </>
                    ) : (
                      <>
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit Profile
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-design-navy/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Personal Information
                </CardTitle>
                <CardDescription>
                  Update your personal details and contact information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-design-navy font-medium">
                      Full Name
                    </Label>
                    {isEditing ? (
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="border-design-navy/20 focus:border-design-purple"
                      />
                    ) : (
                      <div className="p-3 bg-design-navy/5 rounded-md text-design-navy">
                        {user.name}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-design-navy font-medium">
                      Email Address
                    </Label>
                    {isEditing ? (
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="border-design-navy/20 focus:border-design-purple"
                      />
                    ) : (
                      <div className="p-3 bg-design-navy/5 rounded-md text-design-navy">
                        {user.email}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-design-navy font-medium">
                      Phone Number
                    </Label>
                    {isEditing ? (
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="border-design-navy/20 focus:border-design-purple"
                        placeholder="+1 (555) 123-4567"
                      />
                    ) : (
                      <div className="p-3 bg-design-navy/5 rounded-md text-design-navy">
                        {user.phone || 'Not provided'}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-design-navy font-medium">
                      Location
                    </Label>
                    {isEditing ? (
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="border-design-navy/20 focus:border-design-purple"
                        placeholder="City, State"
                      />
                    ) : (
                      <div className="p-3 bg-design-navy/5 rounded-md text-design-navy">
                        {user.location || 'Not provided'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <Label htmlFor="bio" className="text-design-navy font-medium">
                    Bio
                  </Label>
                  {isEditing ? (
                    <Textarea
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      className="border-design-navy/20 focus:border-design-purple min-h-[100px]"
                      placeholder="Tell us about yourself..."
                    />
                  ) : (
                    <div className="p-3 bg-design-navy/5 rounded-md text-design-navy">
                      {user.bio}
                    </div>
                  )}
                </div>

                {/* Website */}
                <div className="space-y-2">
                  <Label htmlFor="website" className="text-design-navy font-medium">
                    Website
                  </Label>
                  {isEditing ? (
                    <Input
                      id="website"
                      value={formData.website}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      className="border-design-navy/20 focus:border-design-purple"
                      placeholder="https://yourwebsite.com"
                    />
                  ) : (
                    <div className="p-3 bg-design-navy/5 rounded-md text-design-navy">
                      {user.website || 'Not provided'}
                    </div>
                  )}
                </div>

                {/* Social Links */}
                <div className="space-y-4">
                  <Label className="text-design-navy font-medium">Social Links</Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="instagram" className="text-design-navy/70 text-sm">
                        Instagram
                      </Label>
                      {isEditing ? (
                        <Input
                          id="instagram"
                          value={formData.instagram}
                          onChange={(e) => handleInputChange('instagram', e.target.value)}
                          className="border-design-navy/20 focus:border-design-purple"
                          placeholder="@username"
                        />
                      ) : (
                        <div className="p-3 bg-design-navy/5 rounded-md text-design-navy text-sm">
                          {user.socialLinks.instagram || 'Not provided'}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tweeter" className="text-design-navy/70 text-sm">
                        Tweeter
                      </Label>
                      {isEditing ? (
                        <Input
                          id="tweeter"
                          value={formData.tweeter}
                          onChange={(e) => handleInputChange('tweeter', e.target.value)}
                          className="border-design-navy/20 focus:border-design-purple"
                          placeholder="username"
                        />
                      ) : (
                        <div className="p-3 bg-design-navy/5 rounded-md text-design-navy text-sm">
                            {user.socialLinks.tweeter || 'Not provided'}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="behance" className="text-design-navy/70 text-sm">
                        Facebook
                      </Label>
                      {isEditing ? (
                        <Input
                          id="behance"
                          value={formData.facebook}
                          onChange={(e) => handleInputChange('behance', e.target.value)}
                          className="border-design-navy/20 focus:border-design-purple"
                          placeholder="username"
                        />
                      ) : (
                        <div className="p-3 bg-design-navy/5 rounded-md text-design-navy text-sm">
                            {user.socialLinks.facebook || 'Not provided'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                {isEditing && (
                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handleSave}
                      disabled={isLoading}
                      className="bg-gradient-to-r from-design-purple to-design-gold text-white"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      {isLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleCancel}
                      disabled={isLoading}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile; 