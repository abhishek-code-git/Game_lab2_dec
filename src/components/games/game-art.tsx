"use client";

import type { ReactElement } from "react";
import { WonderCharacter, type CharacterId, type CharacterState } from "./visual-kit/characters";
import { GameObjectArt } from "./visual-kit/icons";
import { WorldBackground } from "./visual-kit/world-backgrounds";

export function WonderGuide({
  happy = false,
  state,
  character = "wonder",
  size = 88,
}: {
  happy?: boolean;
  state?: CharacterState;
  character?: CharacterId;
  size?: number;
}): ReactElement {
  const resolvedState: CharacterState = state ?? (happy ? "cheer" : "idle");
  return <WonderCharacter character={character} state={resolvedState} size={size} className="game-guide" />;
}

export function GameArt({
  category = "world",
  icon = "🦉",
  slug = "",
  className = "",
}: {
  category?: string;
  icon?: string;
  slug?: string;
  className?: string;
}): ReactElement {
  return (
    <div className={`relative h-full w-full overflow-hidden select-none ${className}`} role="img" aria-label={`${slug.replaceAll("-", " ")} cover illustration`}>
      <WorldBackground category={category} slug={slug} paused />
      <div className="relative z-10 flex h-full w-full items-center justify-center p-4">
        <div className="flex items-center gap-3 rounded-3xl bg-white/75 px-5 py-3 shadow-sm backdrop-blur-[2px]">
          <GameObjectArt id={slug} picture={icon} size={74} />
          <WonderCharacter character="wonder" state="wave" size={62} />
        </div>
      </div>
    </div>
  );
}

export function ItemPicture({
  picture,
  id,
  label,
  size = 64,
  silhouette = false,
}: {
  picture: string;
  id?: string | undefined;
  label?: string | undefined;
  size?: number;
  silhouette?: boolean;
}): ReactElement {
  return <GameObjectArt id={id} picture={picture} label={label} size={size} silhouette={silhouette} />;
}
