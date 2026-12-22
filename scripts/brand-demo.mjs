export function brandDemo(text, majorVersion) {
  const branded = text
    .replaceAll('https://seakee.github.io/CPA-Manager-Plus/docs/', 'https://cpamp-docs.seakee.dev/')
    .replace(/((?:raw\.githubusercontent\.com|github\.com|api\.github\.com\/repos)\/)seakee\/cpa-manager-plus\b/gi, '$1cpamp-hq/cpamp')
    .replaceAll('seakee/CPA-Manager-Plus', 'cpamp-hq/cpamp')
    .replaceAll('CPA Manager Plus', 'CPAMP')
    .replaceAll('CPA-Manager-Plus Demo', 'CPAMP Demo');

  if (majorVersion === 1) return branded;

  return branded
    .replaceAll('ghcr.io/seakee/cpa-manager-plus', 'ghcr.io/cpamp-hq/cpamp')
    .replaceAll('GHCR (ghcr.io/seakee)', 'GHCR (ghcr.io/cpamp-hq)')
    .replace(/seakee\/cpa-manager-plus:(?:dev|latest)\b/g, 'seakee/cpamp:2.0.0-rc.2-full')
    .replaceAll('seakee/cpa-manager-plus', 'seakee/cpamp')
    .replaceAll('cpa-manager-plus', 'cpamp');
}
