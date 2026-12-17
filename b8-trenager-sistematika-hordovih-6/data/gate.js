export function isAllowed() {
  const host=location.hostname.toLowerCase();
  return location.protocol==='https:' && (host==='portalmir.by' || host.endsWith('.portalmir.by') || host==='carsinalys.github.io');
}
