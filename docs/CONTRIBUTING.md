# 🤝 Contributing to CareerPilot

Thank you for contributing to CareerPilot! This guide will help you get started.

## 📋 Table of Contents

1. [Contribution Principles](#contribution-principles)
2. [Getting Started](#getting-started)
3. [Development Process](#development-process)
4. [Coding Standards](#coding-standards)
5. [Pull Request Process](#pull-request-process)
6. [Issue Guidelines](#issue-guidelines)

---

## 🌟 Contribution Principles

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the community
- Show empathy towards other community members

---

## 🚀 Getting Started

### Prerequisites

1. **Required Software**
   - Node.js 18+
   - PostgreSQL 15+
   - MongoDB 6+
   - Redis 7+
   - Git

2. **Recommended Tools**
   - VS Code with extensions (see ARCHITECTURE.md)
   - Postman or Thunder Client for API testing
   - pgAdmin for PostgreSQL management

### Initial Setup

Run the following commands from the repository root unless a different
working directory is shown:

```bash
# 1. Fork the repository
# Click "Fork" button on GitHub

# 2. Clone your fork
git clone https://github.com/YOUR_USERNAME/CarrierPilot.git
cd CarrierPilot

# 3. Install frontend dependencies
cd frontend
npm install
```

Set up the backend environment from the repository root:

```bash
cd backend
cp .env.example .env
# Edit .env with your local configuration
```

Set up the database according to [`docs/SETUP.md`](./SETUP.md).

Start the development services in separate terminals. Each terminal should
start from the repository root:

```bash
# Terminal 1: Auth Service
cd backend/auth-service
npm run dev
```

```bash
# Terminal 2: Frontend
cd frontend
npm run dev
```

Backend workspace installation is not listed here because the current
`backend/package.json` declares workspace directories that are absent from
this checkout. See [`docs/SETUP.md`](./SETUP.md) for the limitation and the
currently present backend package directories.

---

## 🔄 Development Process

### 1. Choose an Issue

- Browse [Issues](https://github.com/OWNER/CarrierPilot/issues)
- Look for `good first issue` label for beginners
- Comment on the issue to claim it

### 2. Create a Branch

Create your working branch from the repository's designated base branch
according to the maintainer workflow. This checkout does not establish a
universal base branch name or upstream remote for all contributors.

```bash
# Create feature branch
git checkout -b feature/issue-description

# Or for bugs
git checkout -b bugfix/issue-description
```

### 3. Make Changes

Follow our coding standards (see below)

### 4. Test Your Changes

Run backend tests from the repository root:

```bash
cd backend
npm test
```

Run frontend tests from the repository root:

```bash
cd frontend
npm test
npm run test:e2e
```

These commands are defined by the current backend and frontend package
manifests. The backend workspace mismatch described in
[`docs/SETUP.md`](./SETUP.md) may prevent the backend command from completing
successfully. No test result is claimed by this guide.

### 5. Commit Changes

```bash
# Stage changes
git add .

# Commit with conventional message
git commit -m "feat(auth): add email verification"

# See commit message guidelines below
```

### 6. Push and Create PR

```bash
# Push to your fork
git push origin feature/issue-description

# Create Pull Request on GitHub
# Fill in the PR template
```

---

## 💻 Coding Standards

### TypeScript

```typescript
// ✅ GOOD: Explicit types, proper naming
interface UserCreateRequest {
  email: string;
  password: string;
  role: UserRole;
}

async function createUser(data: UserCreateRequest): Promise<IUser> {
  try {
    const user = await User.create(data);
    return user;
  } catch (error) {
    logger.error('User creation failed:', error);
    throw new Error('Failed to create user');
  }
}

// ❌ BAD: Implicit any, poor error handling
function createUser(data) {
  const user = User.create(data);
  return user;
}
```

### React Components

```tsx
// ✅ GOOD: Typed props, proper structure
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  variant = 'primary',
  disabled = false
}) => {
  return (
    <button
      onClick={onClick}
      className={`btn btn-${variant}`}
      disabled={disabled}
      data-testid="button"
    >
      {label}
    </button>
  );
};

// Export as default from index.ts
// Button/index.ts
export { Button } from './Button';
```

### File Organization

```
✅ GOOD Structure:
components/
├── common/
│   └── Button/
│       ├── Button.tsx
│       ├── Button.test.tsx
│       ├── Button.module.css
│       └── index.ts

❌ BAD Structure:
components/
├── Button.tsx
├── button.tsx
├── btn.tsx
```

### Naming Conventions

| Item | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `LoginForm.tsx` |
| Functions | camelCase | `getUserById` |
| Constants | UPPER_SNAKE | `API_BASE_URL` |
| Interfaces | I + PascalCase | `IUser` |
| Types | PascalCase | `UserRole` |
| Files | camelCase.type.ts | `auth.service.ts` |

---

## 📝 Commit Message Guidelines

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting, missing semicolons, etc.
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance tasks

### Examples

```bash
# Simple commit
git commit -m "feat(auth): add email verification"

# With body
git commit -m "fix(assessment): resolve scoring bug

The scoring algorithm was incorrectly handling reverse-scored items.
This fix ensures proper calculation for all personality traits.

Closes #123"

# Breaking change
git commit -m "feat(api): migrate to v2 endpoints

BREAKING CHANGE: All API endpoints now use /api/v2 prefix.
Update all client applications accordingly."
```

---

## 🔀 Pull Request Process

### PR Template

When creating a PR, fill in this template:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issue
Closes #123

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing complete

## Screenshots (if applicable)
Add screenshots here

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added to complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests added for new features
- [ ] All tests passing
```

### Review Process

1. **Automated Checks**
   - Linting passes
   - Tests pass
   - Build succeeds

2. **Code Review**
   - At least 1 approval required
   - Address all comments
   - No unresolved conversations

3. **Final Checks**
   - Rebase on latest development
   - Squash commits if needed
   - Update documentation

4. **Merge**
   - Maintainer merges PR
   - Delete feature branch

---

## 🐛 Issue Guidelines

### Creating Issues

Use appropriate template:

**Bug Report**
```markdown
## Bug Description
Clear description of the bug

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. See error

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Screenshots
If applicable

## Environment
- OS: Windows 11
- Browser: Chrome 120
- Node version: 18.17.0
```

**Feature Request**
```markdown
## Feature Description
Clear description of proposed feature

## Problem it Solves
What user problem does this address?

## Proposed Solution
How should it work?

## Alternatives Considered
Other solutions you've thought about

## Additional Context
Any other information
```

---

## 🧪 Testing Guidelines

### Unit Tests

```typescript
// auth.service.test.ts
describe('AuthService', () => {
  describe('register', () => {
    it('should create a new user with hashed password', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Test@1234'
      };
      
      const user = await authService.register(userData);
      
      expect(user.email).toBe(userData.email);
      expect(user.password).not.toBe(userData.password); // hashed
    });
    
    it('should throw error for duplicate email', async () => {
      const userData = {
        email: 'existing@example.com',
        password: 'Test@1234'
      };
      
      await expect(authService.register(userData))
        .rejects.toThrow('Email already exists');
    });
  });
});
```

### Integration Tests

```typescript
// auth.integration.test.ts
describe('Auth API', () => {
  it('should register and login user', async () => {
    // Register
    const registerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'test@example.com',
        password: 'Test@1234'
      });
    
    expect(registerRes.status).toBe(201);
    expect(registerRes.body.success).toBe(true);
    
    // Login
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test@example.com',
        password: 'Test@1234'
      });
    
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.token).toBeDefined();
  });
});
```

---

## 🔒 Security Guidelines

### Do NOT Commit

- API keys or secrets
- Database passwords
- Private keys
- `.env` files (use `.env.example`)
- `node_modules/`
- Personal data

### Security Best Practices

```typescript
// ✅ GOOD: Use environment variables
const apiKey = process.env.OPENAI_API_KEY;

// ❌ BAD: Hardcoded secrets
const apiKey = 'sk-abc123...';

// ✅ GOOD: Validate and sanitize input
const email = validator.normalizeEmail(req.body.email);
const sanitizedName = xss(req.body.name);

// ❌ BAD: Use raw user input
const email = req.body.email;

// ✅ GOOD: Proper error messages
throw new Error('Authentication failed');

// ❌ BAD: Leak sensitive info
throw new Error(`Password ${password} is incorrect for user ${email}`);
```

---

## 📚 Documentation Guidelines

### Code Comments

```typescript
/**
 * Authenticates user and generates JWT token
 * 
 * @param credentials - User email and password
 * @returns User object and authentication token
 * @throws {Error} If credentials are invalid
 * 
 * @example
 * ```typescript
 * const result = await authService.login({
 *   email: 'user@example.com',
 *   password: 'Password123'
 * });
 * ```
 */
async function login(credentials: LoginRequest): Promise<AuthResponse> {
  // Implementation
}
```

### API Documentation

Every endpoint must be documented:

```typescript
/**
 * @route   POST /api/v1/auth/register
 * @desc    Register new user
 * @access  Public
 * 
 * @body {string} email - User email (required)
 * @body {string} password - User password (required, min 8 chars)
 * @body {string} phone - User phone (optional)
 * 
 * @returns {201} User object and tokens
 * @returns {400} Validation error
 * @returns {500} Server error
 */
router.post('/register', validateRequest(registerSchema), register);
```

---

## 🎯 Best Practices

### General

1. **Keep It Simple** - Write clear, readable code
2. **DRY Principle** - Don't repeat yourself
3. **SOLID Principles** - Follow OOP best practices
4. **Error Handling** - Always handle errors properly
5. **Testing** - Write tests for new features
6. **Documentation** - Update docs with changes

### Performance

1. **Optimize Database Queries** - Use indexes, avoid N+1
2. **Cache When Possible** - Use Redis for frequently accessed data
3. **Pagination** - Always paginate large datasets
4. **Lazy Loading** - Load data only when needed
5. **Debounce/Throttle** - For frequent operations

### Accessibility

1. **Semantic HTML** - Use proper HTML tags
2. **ARIA Labels** - Add labels for screen readers
3. **Keyboard Navigation** - Ensure keyboard accessibility
4. **Color Contrast** - Meet WCAG standards

---

## 🆘 Getting Help

### Resources

- **Documentation**: `/docs` folder
- **Issue Tracker**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Email**: dev@careerpilot.ai

### Before Asking

1. Search existing issues
2. Check documentation
3. Review ARCHITECTURE.md
4. Read relevant code

### When Asking

1. Provide context
2. Share error messages
3. Include environment details
4. Show what you've tried

---

## 🏆 Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Featured on the website (with permission)

---

## 📜 License

By contributing, you agree that your contributions will be licensed under the project's license.

---

**Thank you for contributing to CareerPilot! Together, we're building something amazing! 🚀**

Last Updated: November 13, 2025
