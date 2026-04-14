import fs from 'fs';
import path from 'path';
import { UserProfile } from './types';

export function getUserProfile(): UserProfile | null {
  try {
    const filePath = path.join(process.cwd(), 'CLAUDE.md');
    const content = fs.readFileSync(filePath, 'utf-8');

    const profile: UserProfile = {};
    const sections = content.split(/^## /m).slice(1);

    for (const section of sections) {
      const lines = section.trim().split('\n');
      const header = lines[0].trim().toLowerCase();
      const body = lines
        .slice(1)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('<!--') && !l.endsWith('-->'))
        .join(' ')
        .trim();

      if (!body) continue;

      if (header.includes('industry')) profile.industry = body;
      else if (header.includes('experience level')) profile.experienceLevel = body;
      else if (header.includes('career goals')) profile.careerGoals = body;
      else if (header.includes('target roles')) profile.targetRoles = body;
      else if (header.includes('key strengths') || header.includes('strengths'))
        profile.strengths = body;
      else if (header.includes('areas') || header.includes('improve'))
        profile.areasToImprove = body;
    }

    const hasContent = Object.values(profile).some(Boolean);
    return hasContent ? profile : null;
  } catch {
    return null;
  }
}
