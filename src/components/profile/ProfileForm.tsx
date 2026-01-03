import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { UserProfile } from '@/types/profile';
import { AvatarUpload } from './AvatarUpload';

interface ProfileFormProps {
  profile: UserProfile;
  onUpdate: (updates: Partial<UserProfile>) => void;
  onAvatarChange: (avatarUrl: string | null) => void;
}

export function ProfileForm({ profile, onUpdate, onAvatarChange }: ProfileFormProps) {
  return (
    <div className="space-y-6">
      <AvatarUpload
        currentAvatar={profile.avatarUrl}
        displayName={profile.displayName}
        onAvatarChange={onAvatarChange}
      />

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="displayName">
            Nome de exibição <span className="text-destructive">*</span>
          </Label>
          <Input
            id="displayName"
            value={profile.displayName}
            onChange={(e) => onUpdate({ displayName: e.target.value })}
            placeholder="Seu nome"
            maxLength={50}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            value={profile.username}
            onChange={(e) => onUpdate({ username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
            placeholder="seu_username"
            maxLength={30}
          />
          <p className="text-xs text-muted-foreground">
            Apenas letras minúsculas, números e underline
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            value={profile.bio}
            onChange={(e) => onUpdate({ bio: e.target.value })}
            placeholder="Conte um pouco sobre você..."
            maxLength={160}
            rows={3}
          />
          <p className="text-xs text-muted-foreground text-right">
            {profile.bio.length}/160
          </p>
        </div>
      </div>
    </div>
  );
}
