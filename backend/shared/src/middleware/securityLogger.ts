/**
 * Security Attack Logger Middleware
 * Detects and logs suspicious request patterns (XSS, SQLi, path traversal).
 * Also logs all auth failures (401/403) for SIEM/monitoring.
 * 
 * Add to every service AFTER helmet/cors but BEFORE routes:
 *   import { securityLogger } from '../shared/middleware/securityLogger';
 *   app.use(securityLogger);
 */
import { Request, Response, NextFunction } from 'express';

interface SuspiciousPattern {
  pattern: RegExp;
  type: string;
}

const SUSPICIOUS_PATTERNS: SuspiciousPattern[] = [
  // XSS patterns
  { pattern: /(<script[\s\S]*?>[\s\S]*?<\/script>|javascript:|onerror\s*=|onload\s*=|onmouseover\s*=|<iframe|<object|<embed)/i, type: 'XSS' },
  // SQL Injection patterns
  { pattern: /(union\s+select|drop\s+table|;\s*drop|insert\s+into\s+\w+\s+select|select\s+.*\s+from\s+.*\s+where|or\s+1\s*=\s*1|and\s+1\s*=\s*0|exec\s*\(|xp_cmdshell)/i, type: 'SQL Injection' },
  // NoSQL Injection patterns
  { pattern: /(\$where|\$gt|\$ne|\$regex.*\{|\$elemMatch)/i, type: 'NoSQL Injection' },
  // Path traversal patterns
  { pattern: /(\.\.\/|\.\.\\|%2e%2e%2f|%252e%252e|%c0%ae%c0%ae)/i, type: 'Path Traversal' },
  // Null byte / CRLF injection
  { pattern: /(\x00|%00|%0d%0a|\\r\\n.*header|%0a.*content-type)/i, type: 'Null Byte / CRLF Injection' },
  // Command injection patterns
  { pattern: /(\||;|\$\(|`|&&|\|\||>\/dev\/null|2>&1|wget\s+http|curl\s+http)/i, type: 'Command Injection' },
  // Template injection
  { pattern: /(\{\{.*\}\}|\$\{.*\}|<%.*%>|#\{.*\})/i, type: 'Template Injection' },
];

/** Build a single string from the request's user-controllable inputs for pattern matching */
function buildCheckTarget(req: Request): string {
  try {
    return JSON.stringify({
      body: req.body,
      query: req.query,
      params: req.params,
    });
  } catch {
    return '';
  }
}

function getClientIp(req: Request): string {
  return (
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.ip ||
    'unknown'
  );
}

export const securityLogger = (req: Request, res: Response, next: NextFunction): void => {
  const checkTarget = buildCheckTarget(req);

  // Scan for suspicious attack patterns
  if (checkTarget) {
    for (const { pattern, type } of SUSPICIOUS_PATTERNS) {
      if (pattern.test(checkTarget)) {
        console.warn(`[SECURITY ALERT] ${type} attempt detected`, JSON.stringify({
          type,
          severity: 'HIGH',
          ip: getClientIp(req),
          method: req.method,
          path: req.path,
          userAgent: req.headers['user-agent'] || 'unknown',
          userId: (req as any).user?.userId || (req as any).user?.id || 'unauthenticated',
          timestamp: new Date().toISOString(),
        }));
        break; // Log once per request to avoid flooding
      }
    }
  }

  // Log auth failures via response listener (non-blocking)
  res.on('finish', () => {
    if (res.statusCode === 401 || res.statusCode === 403) {
      console.warn(`[AUTH FAILURE] ${res.statusCode} ${req.method} ${req.path}`, JSON.stringify({
        statusCode: res.statusCode,
        ip: getClientIp(req),
        method: req.method,
        path: req.path,
        userId: (req as any).user?.userId || (req as any).user?.id || 'unauthenticated',
        timestamp: new Date().toISOString(),
      }));
    }

    // Also log 429 rate limit hits for monitoring
    if (res.statusCode === 429) {
      console.warn(`[RATE LIMIT HIT] ${req.method} ${req.path}`, JSON.stringify({
        ip: getClientIp(req),
        userId: (req as any).user?.userId || 'unauthenticated',
        timestamp: new Date().toISOString(),
      }));
    }
  });

  next();
};
