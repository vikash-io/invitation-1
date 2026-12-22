export const frames = {
  original: "Original",
  landscape: "Landscape",
  portrait: "Portrait",
  square: "Square",
} as const;

export type Framing = {
  frame: keyof typeof frames;
  x: number;
  y: number;
};

export type GalleryPhoto = Framing & { file: string };
