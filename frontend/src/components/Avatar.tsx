import React from "react";

interface AvatarProps {
  name?: string;
  size?: number; // px
}

const Avatar: React.FC<AvatarProps> = ({ name = "User", size = 40 }) => {
  const initials = name.trim().slice(0, 2).toUpperCase();
  const style: React.CSSProperties = {
    width: size,
    height: size,
    backgroundColor: "#12122b",
  };
  const fontSize = Math.max(12, Math.floor(size / 2.8));

  return (
    <div
      className="rounded-full flex items-center justify-center select-none"
      style={style}
      aria-label={`${name} avatar`}
    >
      <span style={{ fontSize }}>{initials}</span>
    </div>
  );
};

export default Avatar;


