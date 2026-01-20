
import React from 'react';

interface LottieItemProps {
  src?: string;
  className?: string;
  fallbackIcon?: React.ReactNode;
}

export const LottieItem: React.FC<LottieItemProps> = ({ src, className, fallbackIcon }) => {
  // Use 'any' cast to prevent TypeScript from complaining about the custom element not being in IntrinsicElements
  const DotLottiePlayer = 'dotlottie-player' as any;

  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-black/50 ${className}`}>
        {fallbackIcon || <div className="w-4 h-4 bg-gray-700 rounded-full animate-pulse" />}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden flex items-center justify-center ${className}`}>
      <DotLottiePlayer
        src={src}
        background="transparent"
        speed="1"
        loop
        autoplay
        style={{ width: '100%', height: '100%' }}
      ></DotLottiePlayer>
    </div>
  );
};
