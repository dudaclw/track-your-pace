import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserProfile } from '@/types/profile';

interface ProfileDisplayProps {
  profile: UserProfile;
}

export function ProfileDisplay({ profile }: ProfileDisplayProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex flex-col items-center text-center space-y-4">
      <Avatar className="h-24 w-24">
        <AvatarImage src={profile.avatarUrl || undefined} alt={profile.displayName} />
        <AvatarFallback className="text-2xl bg-primary/10 text-primary">
          {getInitials(profile.displayName || 'U')}
        </AvatarFallback>
      </Avatar>

      <div className="space-y-1">
        <h3 className="text-xl font-semibold">{profile.displayName || 'Sem nome'}</h3>
        {profile.username && (
          <p className="text-sm text-muted-foreground">@{profile.username}</p>
        )}
      </div>

      {profile.bio && (
        <p className="text-sm text-muted-foreground max-w-xs">{profile.bio}</p>
      )}
    </div>
  );
}
