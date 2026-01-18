# Security Policy

## 🔒 Reporting Security Vulnerabilities

We take security seriously at CareerPilot. If you discover a security vulnerability, please report it responsibly.

### How to Report

1. **DO NOT** create a public GitHub issue for security vulnerabilities
2. Email the security team at: [security contact - add your email]
3. Include detailed steps to reproduce the vulnerability
4. Allow reasonable time for a fix before public disclosure

### What We Consider Security Issues

- Authentication/Authorization bypasses
- SQL Injection vulnerabilities
- Cross-Site Scripting (XSS)
- Cross-Site Request Forgery (CSRF)
- Sensitive data exposure
- Remote code execution
- Denial of service vulnerabilities

## 🛡️ Security Best Practices for Contributors

### Environment Variables

- **NEVER** commit `.env` files or any files containing secrets
- Use `.env.example` files as templates
- Rotate secrets if accidentally exposed

### Sensitive Data

The following should NEVER be committed:

```
.env
.env.local
.env.*.local
*.pem
*.key
*_secret*
*_password*
credentials.json
service-account.json
```

### Code Security

- Always validate and sanitize user inputs
- Use parameterized queries for database operations
- Implement proper authentication on all sensitive endpoints
- Follow the principle of least privilege
- Keep dependencies updated

## 🔐 Security Features Implemented

| Feature | Implementation |
|---------|----------------|
| Password Hashing | bcrypt with salt rounds |
| JWT Tokens | RS256 with expiration |
| Rate Limiting | Express rate-limit middleware |
| Input Validation | Joi validation schemas |
| SQL Injection Prevention | Sequelize ORM with parameterized queries |
| XSS Prevention | React's built-in escaping |
| CORS | Configured origin whitelist |

## 📋 Security Checklist for Deployment

- [ ] Change all default secrets and passwords
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS
- [ ] Configure proper CORS origins
- [ ] Set secure cookie flags
- [ ] Enable rate limiting
- [ ] Set up monitoring and logging
- [ ] Regular security audits

## 🔄 Supported Versions

| Version | Supported |
|---------|-----------|
| 1.x.x   | ✅ Yes    |

## 📞 Contact

For security concerns, please reach out through the appropriate channels listed above.
