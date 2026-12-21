import { ArrowUpRight, Github, Linkedin, MessageCircle } from 'lucide-react';
import type { SocialIconKey } from '@/types';

interface SocialIconProps {
  icon: SocialIconKey;
  className?: string;
}

export function SocialIcon({ icon, className = 'h-4 w-4' }: SocialIconProps) {
  switch (icon) {
    case 'github':
      return <Github className={className} aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className={className} aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'x':
      return <ArrowUpRight className={className} aria-hidden="true" />;
  }
}
