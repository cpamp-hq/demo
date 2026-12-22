export function brandDemo(text, majorVersion) {
  const docsUrl =
    majorVersion === 1
      ? 'https://cpamp-docs.seakee.dev/v1/'
      : 'https://cpamp-docs.seakee.dev/';
  const branded = text
    .replaceAll('https://seakee.github.io/CPA-Manager-Plus/docs/', docsUrl)
    .replace(/((?:raw\.githubusercontent\.com|github\.com|api\.github\.com\/repos)\/)seakee\/cpa-manager-plus\b/gi, '$1cpamp-hq/cpamp')
    .replaceAll('seakee/CPA-Manager-Plus', 'cpamp-hq/cpamp')
    .replaceAll('CPA Manager Plus', 'CPAMP')
    .replaceAll('CPA-Manager-Plus Demo', 'CPAMP Demo');

  if (majorVersion === 1) {
    return branded.replace(
      /https:\/\/cpamp-docs\.seakee\.dev\/(?!v1(?:\/|$|[`'"\s?#]))/g,
      docsUrl
    );
  }

  return branded
    .replaceAll('ghcr.io/seakee/cpa-manager-plus', 'ghcr.io/cpamp-hq/cpamp')
    .replaceAll('GHCR (ghcr.io/seakee)', 'GHCR (ghcr.io/cpamp-hq)')
    .replace(/seakee\/cpa-manager-plus:(?:dev|latest)\b/g, 'seakee/cpamp:latest')
    .replaceAll('seakee/cpa-manager-plus', 'seakee/cpamp')
    .replaceAll('cpa-manager-plus', 'cpamp');
}
