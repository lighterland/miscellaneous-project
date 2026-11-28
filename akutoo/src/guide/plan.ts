export type View = 'front' | 'left-quarter' | 'right-quarter' | 'left-side' | 'right-side';
export type Framing = 'head' | 'chest' | 'waist' | 'full';
export interface GuideShot { id: string; group: string; title: string; instruction: string; view: View; framing: Framing; expression: 'neutral' | 'smile'; variation?: string; }
const shot = (id: string, group: string, title: string, instruction: string, view: View, framing: Framing, expression: GuideShot['expression'] = 'neutral', variation?: string): GuideShot => ({ id, group, title, instruction, view, framing, expression, variation });
export const shots: GuideShot[] = [
  shot('front-1', 'Front', 'Face forward, relaxed', 'Look into the lens with a relaxed face. Leave space above your hair and below your chin.', 'front', 'head'),
  shot('front-2', 'Front', 'Face forward, soft smile', 'Keep the same framing and give a small, comfortable smile.', 'front', 'head', 'smile'),
  shot('front-3', 'Front', 'Head and shoulders, neutral', 'Step back until both shoulders fit. Keep your head level and shoulders relaxed.', 'front', 'chest'),
  shot('front-4', 'Front', 'Head and shoulders, smiling', 'Keep both shoulders in frame and give a natural smile.', 'front', 'chest', 'smile'),
  shot('front-5', 'Front', 'Face forward, natural laugh', 'Let yourself laugh gently. Take the photo once you are still and your eyes are visible.', 'front', 'chest', 'smile'),
  shot('front-6', 'Front', 'Face forward, calm expression', 'Try a calm, thoughtful expression without tightening your jaw or forcing a pose.', 'front', 'head'),
  shot('quarter-1', 'Three-quarter', 'Turn a little to your left', 'Turn your nose gently toward your left shoulder. Keep both eyes visible.', 'left-quarter', 'head'),
  shot('quarter-2', 'Three-quarter', 'Left angle, soft smile', 'Keep the gentle left turn and add a relaxed smile.', 'left-quarter', 'head', 'smile'),
  shot('quarter-3', 'Three-quarter', 'Left angle, shoulders included', 'Step back to show your shoulders, then turn your head gently to your left.', 'left-quarter', 'chest'),
  shot('quarter-4', 'Three-quarter', 'Turn a little to your right', 'Turn your nose gently toward your right shoulder. Keep both eyes visible.', 'right-quarter', 'head'),
  shot('quarter-5', 'Three-quarter', 'Right angle, soft smile', 'Keep the gentle right turn and add a relaxed smile.', 'right-quarter', 'head', 'smile'),
  shot('quarter-6', 'Three-quarter', 'Right angle, shoulders included', 'Step back to show your shoulders, then turn your head gently to your right.', 'right-quarter', 'chest'),
  shot('side-1', 'Side views', 'Show your left side', 'Turn your nose toward your right shoulder to show the left side of your face. Stop where comfortable.', 'right-side', 'head'),
  shot('side-2', 'Side views', 'Left side, wider framing', 'Keep your left side visible and step back so your shoulders fit.', 'right-side', 'chest'),
  shot('side-3', 'Side views', 'Show your right side', 'Turn your nose toward your left shoulder to show the right side of your face. Stop where comfortable.', 'left-side', 'head'),
  shot('side-4', 'Side views', 'Right side, wider framing', 'Keep your right side visible and step back so your shoulders fit.', 'left-side', 'chest'),
  shot('wide-1', 'Wider views', 'Waist up, facing forward', 'Move back until the frame reaches your waist. Keep your face clearly visible.', 'front', 'waist'),
  shot('wide-2', 'Wider views', 'Waist up, slight turn', 'Turn your body slightly, keeping your face visible and your arms relaxed.', 'left-quarter', 'waist'),
  shot('wide-3', 'Wider views', 'Full body, facing forward', 'Ask your helper to include your hair and feet, with space around both. Stand naturally.', 'front', 'full'),
  shot('wide-4', 'Wider views', 'Full body, slight turn', 'Turn slightly and keep your face toward the camera. Check that your feet stay in frame.', 'right-quarter', 'full'),
  shot('variety-1', 'Variety', 'A different top', 'Change into another everyday top, then take a clear head-and-shoulders photo.', 'front', 'chest', 'neutral', 'Change your top'),
  shot('variety-2', 'Variety', 'New outfit, gentle angle', 'In the different top, turn a little to your right and smile naturally.', 'right-quarter', 'chest', 'smile', 'Different top'),
  shot('variety-3', 'Variety', 'A second well-lit spot', 'Move to another bright spot, such as outdoor shade. Avoid direct sun and heavy shadows.', 'front', 'chest', 'neutral', 'Change the light'),
  shot('variety-4', 'Variety', 'New light, gentle angle', 'At the second spot, turn a little to your left and give a relaxed smile.', 'left-quarter', 'chest', 'smile', 'Different light'),
];
export const reviewChecks = [
  { id: 'sharp', text: 'Faces are sharp, with eyes clearly visible.' },
  { id: 'light', text: 'Light is even; faces are not cut off or hidden.' },
  { id: 'variety', text: 'The selection has different angles, expressions and distances, including a full-height photo with a visible face.' },
  { id: 'original', text: 'I selected original photos without beauty filters, heavy edits or other people.' },
];
export const soulGuideUrl = 'https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-create-and-use-a-soul-id-character';
