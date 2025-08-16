import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Trophy, Lock, Unlock } from 'lucide-react';
import { Achievement } from '@/services/designApi';

interface AchievementsProps {
  achievements: Achievement[];
  loading?: boolean;
}

const Achievements: React.FC<AchievementsProps> = ({ achievements, loading = false }) => {
  const [groupedAchievements, setGroupedAchievements] = useState<Record<string, Achievement[]>>({});

  useEffect(() => {
    if (achievements.length > 0) {
      const grouped = achievements.reduce((acc, achievement) => {
        if (!acc[achievement.type]) {
          acc[achievement.type] = [];
        }
        acc[achievement.type].push(achievement);
        return acc;
      }, {} as Record<string, Achievement[]>);

      // Sort achievements within each group by target (ascending)
      Object.keys(grouped).forEach(type => {
        grouped[type].sort((a, b) => a.target - b.target);
      });

      setGroupedAchievements(grouped);
    }
  }, [achievements]);

  const getTypeDisplayName = (type: string): string => {
    const typeNames: Record<string, string> = {
      'design_pioneer': 'Design Pioneer',
      'style_explorer': 'Style Explorer',
      'favorite_collector': 'Favorite Collector',
      'consistent_creator': 'Consistent Creator',
      'portfolio_curator': 'Portfolio Curator'
    };
    return typeNames[type] || type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getTypeIcon = (type: string): string => {
    const typeIcons: Record<string, string> = {
      'design_pioneer': '🎨',
      'style_explorer': '🌟',
      'favorite_collector': '❤️',
      'consistent_creator': '📅',
      'portfolio_curator': '👁️'
    };
    return typeIcons[type] || '🏆';
  };

  if (loading) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Achievements
          </CardTitle>
          <CardDescription>Loading your achievements...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (achievements.length === 0) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Achievements
          </CardTitle>
          <CardDescription>Start creating designs to unlock achievements!</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-center py-4">
            Create your first design to start earning achievements and track your progress.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Achievements
        </CardTitle>
        <CardDescription>
          Track your design journey and unlock badges as you create more designs
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {Object.entries(groupedAchievements).map(([type, typeAchievements]) => (
            <div key={type} className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{getTypeIcon(type)}</span>
                <h3 className="font-semibold text-lg">{getTypeDisplayName(type)}</h3>
              </div>
              
              <div className="grid gap-3">
                {typeAchievements.map((achievement) => {
                  const progressPercentage = Math.min((achievement.progress / achievement.target) * 100, 100);
                  const isUnlocked = achievement.is_unlocked;
                  const isInProgress = achievement.progress > 0 && !isUnlocked;
                  
                  return (
                    <div
                      key={achievement.id}
                      className={`p-4 rounded-lg border transition-all duration-200 ${
                        isUnlocked
                          ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200'
                          : isInProgress
                          ? 'bg-blue-50 border-blue-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isUnlocked
                              ? 'bg-yellow-100 text-yellow-600'
                              : isInProgress
                              ? 'bg-blue-100 text-blue-600'
                              : 'bg-gray-100 text-gray-400'
                          }`}>
                            {isUnlocked ? (
                              <Unlock className="w-4 h-4" />
                            ) : (
                              <Lock className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <h4 className={`font-medium ${
                              isUnlocked ? 'text-yellow-800' : 'text-gray-700'
                            }`}>
                              {achievement.title}
                            </h4>
                            <p className={`text-sm ${
                              isUnlocked ? 'text-yellow-600' : 'text-gray-500'
                            }`}>
                              {achievement.description}
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          {isUnlocked && (
                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 border-yellow-200">
                              Unlocked
                            </Badge>
                          )}
                          <div className={`text-sm font-medium ${
                            isUnlocked ? 'text-yellow-600' : 'text-gray-500'
                          }`}>
                            {achievement.progress} / {achievement.target}
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Progress</span>
                          <span>{Math.round(progressPercentage)}%</span>
                        </div>
                        <Progress 
                          value={progressPercentage} 
                          className={`h-2 ${
                            isUnlocked 
                              ? 'bg-yellow-100' 
                              : isInProgress 
                              ? 'bg-blue-100' 
                              : 'bg-gray-100'
                          }`}
                        />
                      </div>
                      
                      {isUnlocked && achievement.unlocked_at && (
                        <div className="mt-2 text-xs text-yellow-600">
                          Unlocked on {new Date(achievement.unlocked_at).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default Achievements;
