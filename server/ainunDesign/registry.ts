export type DesignCapability =
  | 'image_generation' | 'image_editing' | 'reference_guidance' | 'segmentation'
  | 'background_removal' | 'upscaling' | 'face_restoration' | 'vector_design'
  | 'pose_estimation' | 'character_rigging' | '2d_animation' | 'compositing'
  | 'character_creation' | 'digital_painting';

export interface DesignEngineCandidate {
  id: string;
  name: string;
  category: DesignCapability;
  kind: 'desktop' | 'local_server' | 'model' | 'plugin' | 'framework';
  capabilities: string[];
  sourceUrl: string;
  costPolicy: 'free_or_open_source_candidate';
  status: 'catalogued_not_connected' | 'connected';
  licenseReview: 'required_before_commercial_use';
}

const raw: Array<Omit<DesignEngineCandidate, 'costPolicy' | 'status' | 'licenseReview'>> = [
  { id: 'comfyui', name: 'ComfyUI', category: 'image_generation', kind: 'local_server', capabilities: ['node-based image workflows', 'local inference', 'API workflow'], sourceUrl: 'https://github.com/comfyanonymous/ComfyUI' },
  { id: 'invokeai', name: 'InvokeAI', category: 'image_editing', kind: 'local_server', capabilities: ['image generation', 'canvas editing', 'inpainting'], sourceUrl: 'https://github.com/invoke-ai/InvokeAI' },
  { id: 'fooocus', name: 'Fooocus', category: 'image_generation', kind: 'local_server', capabilities: ['prompt-based image generation'], sourceUrl: 'https://github.com/lllyasviel/Fooocus' },
  { id: 'sdnext', name: 'SD.Next', category: 'image_generation', kind: 'local_server', capabilities: ['local image generation', 'model management'], sourceUrl: 'https://github.com/vladmandic/automatic' },
  { id: 'krita-ai-diffusion', name: 'Krita AI Diffusion', category: 'image_editing', kind: 'plugin', capabilities: ['inpainting', 'outpainting', 'live painting assistance'], sourceUrl: 'https://github.com/Acly/krita-ai-diffusion' },
  { id: 'controlnet', name: 'ControlNet', category: 'reference_guidance', kind: 'model', capabilities: ['pose guidance', 'lineart guidance', 'depth guidance'], sourceUrl: 'https://github.com/lllyasviel/ControlNet' },
  { id: 'ip-adapter', name: 'IP-Adapter', category: 'reference_guidance', kind: 'model', capabilities: ['image reference conditioning', 'style and subject guidance'], sourceUrl: 'https://github.com/tencent-ailab/IP-Adapter' },
  { id: 'sam2', name: 'Segment Anything 2', category: 'segmentation', kind: 'model', capabilities: ['object segmentation', 'mask generation'], sourceUrl: 'https://github.com/facebookresearch/sam2' },
  { id: 'rembg', name: 'rembg', category: 'background_removal', kind: 'local_server', capabilities: ['background removal', 'alpha masks'], sourceUrl: 'https://github.com/danielgatis/rembg' },
  { id: 'birefnet', name: 'BiRefNet', category: 'background_removal', kind: 'model', capabilities: ['high-resolution background matting'], sourceUrl: 'https://github.com/ZhengPeng7/BiRefNet' },
  { id: 'realesrgan', name: 'Real-ESRGAN', category: 'upscaling', kind: 'model', capabilities: ['image upscaling', 'restoration'], sourceUrl: 'https://github.com/xinntao/Real-ESRGAN' },
  { id: 'upscayl', name: 'Upscayl', category: 'upscaling', kind: 'desktop', capabilities: ['desktop AI upscaling'], sourceUrl: 'https://github.com/upscayl/upscayl' },
  { id: 'gfpgan', name: 'GFPGAN', category: 'face_restoration', kind: 'model', capabilities: ['face restoration'], sourceUrl: 'https://github.com/TencentARC/GFPGAN' },
  { id: 'codeformer', name: 'CodeFormer', category: 'face_restoration', kind: 'model', capabilities: ['blind face restoration'], sourceUrl: 'https://github.com/sczhou/CodeFormer' },
  { id: 'openpose', name: 'OpenPose', category: 'pose_estimation', kind: 'framework', capabilities: ['body pose', 'hand keypoints', 'face keypoints'], sourceUrl: 'https://github.com/CMU-Perceptual-Computing-Lab/openpose' },
  { id: 'mediapipe', name: 'MediaPipe', category: 'pose_estimation', kind: 'framework', capabilities: ['face landmarks', 'body pose', 'hand tracking'], sourceUrl: 'https://github.com/google-ai-edge/mediapipe' },
  { id: 'dwpose', name: 'DWPose', category: 'pose_estimation', kind: 'model', capabilities: ['whole-body pose estimation'], sourceUrl: 'https://github.com/IDEA-Research/DWPose' },
  { id: 'blender', name: 'Blender', category: 'character_rigging', kind: 'desktop', capabilities: ['3D modeling', 'armature rigging', 'animation', 'Python scripting'], sourceUrl: 'https://github.com/blender/blender' },
  { id: 'rigify', name: 'Rigify', category: 'character_rigging', kind: 'plugin', capabilities: ['procedural character rigging for Blender'], sourceUrl: 'https://docs.blender.org/manual/en/latest/addons/rigging/rigify/' },
  { id: 'synfig', name: 'Synfig Studio', category: '2d_animation', kind: 'desktop', capabilities: ['2D bone rigging', 'cut-out animation'], sourceUrl: 'https://github.com/synfig/synfig' },
  { id: 'opentoonz', name: 'OpenToonz', category: '2d_animation', kind: 'desktop', capabilities: ['2D animation', 'compositing'], sourceUrl: 'https://github.com/opentoonz/opentoonz' },
  { id: 'pencil2d', name: 'Pencil2D', category: '2d_animation', kind: 'desktop', capabilities: ['2D hand-drawn animation'], sourceUrl: 'https://github.com/pencil2d/pencil' },
  { id: 'tahoma2d', name: 'Tahoma2D', category: '2d_animation', kind: 'desktop', capabilities: ['2D cut-out animation', 'animation workflow'], sourceUrl: 'https://github.com/tahoma2d/tahoma2d' },
  { id: 'glaxnimate', name: 'Glaxnimate', category: 'vector_design', kind: 'desktop', capabilities: ['vector animation', 'motion graphics'], sourceUrl: 'https://github.com/Glaxnimate/Glaxnimate' },
  { id: 'inkscape', name: 'Inkscape', category: 'vector_design', kind: 'desktop', capabilities: ['vector illustration', 'SVG editing'], sourceUrl: 'https://github.com/inkscape/inkscape' },
  { id: 'gimp', name: 'GIMP', category: 'image_editing', kind: 'desktop', capabilities: ['raster editing', 'layer compositing'], sourceUrl: 'https://github.com/GNOME/gimp' },
  { id: 'krita', name: 'Krita', category: 'digital_painting', kind: 'desktop', capabilities: ['digital painting', 'frame-by-frame animation'], sourceUrl: 'https://github.com/KDE/krita' },
  { id: 'natron', name: 'Natron', category: 'compositing', kind: 'desktop', capabilities: ['node compositing', 'visual effects'], sourceUrl: 'https://github.com/NatronGitHub/Natron' },
  { id: 'makehuman', name: 'MakeHuman', category: 'character_creation', kind: 'desktop', capabilities: ['3D human character creation'], sourceUrl: 'https://github.com/makehumancommunity/makehuman' },
  { id: 'godot', name: 'Godot', category: 'character_rigging', kind: 'framework', capabilities: ['2D/3D skeletal animation', 'runtime character control'], sourceUrl: 'https://github.com/godotengine/godot' },
];

export const DESIGN_RIGGING_ENGINES: DesignEngineCandidate[] = raw.map((item) => ({
  ...item,
  costPolicy: 'free_or_open_source_candidate',
  status: 'catalogued_not_connected',
  licenseReview: 'required_before_commercial_use',
}));

const taskMap: Record<string, DesignCapability[]> = {
  image_generation: ['image_generation'],
  image_editing: ['image_editing', 'digital_painting'],
  reference_matching: ['reference_guidance', 'segmentation'],
  background_removal: ['background_removal', 'segmentation'],
  upscaling: ['upscaling'],
  face_restoration: ['face_restoration'],
  vector_art: ['vector_design'],
  pose_estimation: ['pose_estimation'],
  character_rigging: ['character_rigging', '2d_animation'],
  '2d_animation': ['2d_animation', 'character_rigging', 'compositing'],
  compositing: ['compositing', 'image_editing'],
  character_creation: ['character_creation', 'character_rigging'],
};

export function getDesignRegistry() {
  return {
    totalCandidates: DESIGN_RIGGING_ENGINES.length,
    connected: DESIGN_RIGGING_ENGINES.filter((item) => item.status === 'connected').length,
    cataloguedNotConnected: DESIGN_RIGGING_ENGINES.filter((item) => item.status === 'catalogued_not_connected').length,
    freeFirst: true,
    paidEnginesEnabled: false,
    engines: DESIGN_RIGGING_ENGINES,
  };
}

export function routeDesignTask(taskKind: string) {
  const capabilities = taskMap[taskKind];
  if (!capabilities) return null;
  return DESIGN_RIGGING_ENGINES.filter((item) => capabilities.includes(item.category));
}
