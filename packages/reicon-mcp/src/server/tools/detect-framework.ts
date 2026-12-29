import { detectFramework } from '../../core/detect-framework.js';

export function handleDetectFramework(args: { projectDir?: string } = {}) {
  return detectFramework(args.projectDir);
}
