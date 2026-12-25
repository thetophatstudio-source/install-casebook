'use strict';

// Pure reference implementation shared by the CLI and the offline demo.
function check(input) {
  const unknown = reason => ({verdict: 'unknown', reason});
  if (!input || typeof input.link !== 'string') return unknown('Provide a single GitHub download URL.');
  const {link, repo, files, complete} = input;
  const match = /^https:\/\/github\.com\/([a-z0-9-]+\/[a-z0-9_.-]+)\/([^?#\s]+)(?:[?#]\S*)?$/i.exec(link);
  if (!match || /[\s\\]/.test(link)) return unknown('Paste one full HTTPS link from github.com.');
  const [ , project, path ] = match;
  if (path.startsWith('releases/download/')) {
    return unknown('This URL points to a specific tag. Its files belong to that release.');
  }
  const target = /^releases\/latest\/download\/([^/]+)$/.exec(path);
  if (!target) return unknown('Only links ending in /releases/latest/download/filename are supported.');
  if (typeof repo !== 'string' || repo.toLowerCase() !== project.toLowerCase() || /\/\.{1,2}$/.test(project)) {
    return unknown('Use the owner/repository that produced this file list. It must match the link.');
  }
  let name;
  try { name = decodeURIComponent(target[1]); }
  catch { return unknown('Check the URL encoding in the filename.'); }
  // Treat interpolated or ambiguous input as unresolved, never as a missing file.
  function literal(s) {
    return typeof s === 'string' && s.length > 0 && s === s.trim() &&
      !/^\.{1,2}$|\.{3,}|[\u0000-\u001f\u007f/\\$%<>{}*?\[\]\x60\u2026]/.test(s);
  }
  if (!literal(name)) return unknown('Replace variables and placeholders with the exact filename first.');
  if (complete !== true || !Array.isArray(files) || !files.length || !files.every(literal)) {
    return unknown('Confirm a complete list of plain filenames for this release, one per line.');
  }
  if (!files.includes(name)) {
    return {verdict: 'mismatch', name, reason: 'The link asks for a filename missing from the list. Check spelling, case and the file extension.'};
  }
  if (/(?:^|[._+-])v?\d+\.\d+\.\d+(?=$|[._+-])/i.test(name)) {
    return {verdict: 'fragile', name, reason: 'The name matches this list but looks versioned. A future release may rename it. Consider a stable filename or a link to a specific tag.'};
  }
  return {verdict: 'match', name, reason: 'This exact filename appears in the list. Check that it is the right file for your platform.'};
}

if (typeof module !== 'undefined' && module.exports) module.exports = check;
