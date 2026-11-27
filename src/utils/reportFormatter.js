/**
 * Generates an overall security score and organizes findings
 */
function formatFinalReport(repoUrl, findings) {
  const critical = findings.filter(f => f.severity === 'CRITICAL');
  const high = findings.filter(f => f.severity === 'HIGH');
  const medium = findings.filter(f => f.severity === 'MEDIUM');
  const low = findings.filter(f => f.severity === 'LOW');

  // Simple grade calculation
  let grade = 'A+';
  if (critical.length > 0) {
    grade = 'F';
  } else if (high.length > 2) {
    grade = 'D';
  } else if (high.length > 0) {
    grade = 'C';
  } else if (medium.length > 3) {
    grade = 'B-';
  } else if (medium.length > 0) {
    grade = 'B+';
  } else if (low.length > 0) {
    grade = 'A';
  }

  return {
    repository: repoUrl,
    scannedAt: new Date().toISOString(),
    grade: grade,
    summary: {
      total: findings.length,
      critical: critical.length,
      high: high.length,
      medium: medium.length,
      low: low.length
    },
    findings: {
      critical,
      high,
      medium,
      low
    }
  };
}

module.exports = { formatFinalReport };

