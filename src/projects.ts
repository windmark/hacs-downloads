import projectConfigs from './projects.json';

type AssetMatcher =
  | { assetName: string; assetNameTemplate?: never }
  | { assetName?: never; assetNameTemplate: string };

export type TrackedAssetConfig = AssetMatcher & {
  id: string;
  label: string;
};

type ProjectAsset = AssetMatcher & { assets?: never };

type ProjectAssets = { assetName?: never; assetNameTemplate?: never; assets: [TrackedAssetConfig, TrackedAssetConfig] };

export type ProjectConfig = (ProjectAsset | ProjectAssets) & {
  id: string;
  name: string;
  owner: string;
  repo: string;
  mark: string;
  description: string;
};

export const PROJECTS = projectConfigs as readonly ProjectConfig[];
const DEFAULT_PROJECT_ID = PROJECTS[0].id;
export const LAST_PROJECT_KEY = 'hacs-downloads-selected-project-v1';

export function getProject(projectId: string) {
  return PROJECTS.find((candidate) => candidate.id === projectId) ?? PROJECTS[0];
}

export function resolveAssetName(asset: AssetMatcher, tag: string) {
  if (asset.assetName !== undefined) return asset.assetName;
  const version = tag.replace(/^v/i, '');
  return asset.assetNameTemplate
    .replaceAll('{tag}', tag)
    .replaceAll('{version}', version);
}

export function projectAssets(project: ProjectConfig): TrackedAssetConfig[] {
  if (project.assets) return project.assets;
  return [{
    id: 'release',
    label: 'Release asset',
    ...(project.assetName !== undefined
      ? { assetName: project.assetName }
      : { assetNameTemplate: project.assetNameTemplate }),
  }];
}

export function displayAssetName(project: ProjectConfig) {
  if (project.assets) return `${project.assets.length} tracked assets`;
  return project.assetName ?? project.assetNameTemplate;
}

export function getInitialProjectId() {
  try {
    const queryProject = new URLSearchParams(window.location.search).get('project');
    if (queryProject && PROJECTS.some((project) => project.id === queryProject)) return queryProject;
    const storedProject = window.localStorage.getItem(LAST_PROJECT_KEY);
    if (storedProject && PROJECTS.some((project) => project.id === storedProject)) return storedProject;
  } catch {
    // The default project works when URL or storage access is unavailable.
  }
  return DEFAULT_PROJECT_ID;
}
