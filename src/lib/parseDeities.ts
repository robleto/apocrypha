import fs from 'fs';
import path from 'path';
import type { Deity, AlignmentNorm, StatusNorm } from './types';

function parseCSV(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const char = content[i];

    if (char === '"') {
      if (inQuotes && content[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(field);
      field = '';
    } else if (char === '\r' && content[i + 1] === '\n' && !inQuotes) {
      i++;
      row.push(field);
      field = '';
      if (row.length > 0) rows.push(row);
      row = [];
    } else if (char === '\n' && !inQuotes) {
      row.push(field);
      field = '';
      if (row.length > 0) rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }
  if (field || row.length > 0) {
    row.push(field);
    if (row.some(f => f.trim() !== '')) rows.push(row);
  }

  return rows;
}

function normalizeAlignment(raw: string): AlignmentNorm {
  const v = raw.toLowerCase();
  if (v.includes('good')) return 'Good';
  if (v.includes('evil')) return 'Evil';
  if (v.includes('neutral')) return 'Neutral';
  if (v.includes('ambiguous')) return 'Ambiguous';
  return 'Unknown';
}

function normalizeStatus(raw: string): StatusNorm {
  const v = raw.toLowerCase().trim();
  if (v.startsWith('active')) return 'Active';
  if (v.startsWith('dead')) return 'Dead';
  if (v === 'dormant') return 'Dormant';
  if (v === 'imprisoned') return 'Imprisoned';
  if (v === 'departed') return 'Departed';
  return 'Unknown';
}

function getPrimaryGenre(genre: string): string {
  if (genre.includes('Superhero')) return 'Superhero';
  if (genre.includes('Comedy')) return 'Comedy';
  if (genre.includes('Horror')) return 'Horror';
  if (genre.includes('Sci-Fi')) return 'Sci-Fi';
  if (genre.includes('Fantasy')) return 'Fantasy';
  return genre || 'Unknown';
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function getDeities(): Deity[] {
  const filePath = path.join(process.cwd(), 'src/data/deities.csv');
  const content = fs.readFileSync(filePath, 'utf-8');
  const rows = parseCSV(content);

  if (rows.length < 2) return [];

  const header = rows[0];

  return rows.slice(1).map((fields) => {
    const row: Record<string, string> = {};
    header.forEach((h, i) => {
      row[h.trim()] = (fields[i] || '').trim();
    });

    return {
      name: row['Name'] || '',
      aliases: row['Aliases/Titles'] || '',
      franchise: row['Franchise'] || '',
      subFranchise: row['Sub-Franchise'] || '',
      mediumOrigin: row['Medium Origin'] || '',
      creator: row['Author/Creator'] || '',
      yearIntroduced: row['Year Introduced'] || '',
      firstAppearance: row['First Appearance'] || '',
      domain: row['Domain/Portfolio'] || '',
      pantheonName: row['Pantheon Name'] || '',
      tier: row['Tier'] || '',
      physicalForm: row['Physical Form'] || '',
      scale: row['Scale'] || '',
      alignment: row['Alignment'] || '',
      alignmentNorm: normalizeAlignment(row['Alignment'] || ''),
      status: row['Status'] || '',
      statusNorm: normalizeStatus(row['Status'] || ''),
      genre: row['Genre'] || '',
      primaryGenre: getPrimaryGenre(row['Genre'] || ''),
      religionName: row['Fictional Religion Name'] || '',
      worshippers: row['Worshippers/Followers'] || '',
      description: row['Short Description'] || '',
      notes: row['Notes'] || '',
      tags: (row['Tags'] || '').split(',').map(t => t.trim()).filter(Boolean),
      confidence: row['Entry Confidence'] || '',
      slug: toSlug(row['Name'] || ''),
    };
  }).filter(d => d.name);
}

export function getFilterOptions(deities: Deity[]) {
  const franchises = [...new Set(deities.map(d => d.franchise).filter(Boolean))].sort();
  const genres = [...new Set(deities.map(d => d.primaryGenre).filter(Boolean))].sort();

  return { franchises, genres };
}
