export type Election = 'primary' | 'general';
export function getPerElectionLimit(e: Election) {
  const n = Number(process.env[e === 'primary' ? 'PRIMARY_LIMIT' : 'GENERAL_LIMIT'] || '3600');
  return n;
}
