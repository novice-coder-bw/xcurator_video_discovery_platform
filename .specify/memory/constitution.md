<!-- Sync Impact Report

Version change: N/A → 1.0.0

Modified principles: Added I. Code Quality, II. Testing Standards, III. User Experience Consistency, IV. Performance Requirements

Added sections: Additional Constraints, Development Workflow

Removed sections: None

Templates requiring updates: plan-template.md (add Constitution Check for new principles) / spec-template.md (aligns with testing) / tasks-template.md (aligns with testing)

Follow-up TODOs: None

-->
# XCURATOR Video Discovery Platform Constitution

## Core Principles

### I. Code Quality
All code must adhere to high standards of readability, maintainability, and efficiency. Use TypeScript for type safety, follow ESLint rules, and ensure code is well-documented with JSDoc comments. Refactor code to eliminate technical debt regularly.

### II. Testing Standards
Implement comprehensive testing with unit tests for all functions, integration tests for API endpoints, and end-to-end tests for critical user flows. Aim for 80% code coverage minimum. Use Jest for testing framework.

### III. User Experience Consistency
Maintain consistent UI/UX across all pages using Shadcn UI components. Ensure responsive design, accessibility compliance (WCAG 2.1 AA), and fast load times. User feedback must be incorporated into design iterations.

### IV. Performance Requirements
API responses must be under 200ms p95, frontend load under 3 seconds on LTE. Optimize database queries, use caching where appropriate, and monitor performance metrics continuously.

## Additional Constraints

Technology stack: Bun, Hono.js, Drizzle ORM, PostgreSQL, Next.js, Shadcn UI. Security: Input validation, rate limiting, no sensitive data logging. Compliance: Ethical metadata aggregation, no content hosting.

## Development Workflow

Use Git flow with feature branches. Pull request reviews required for all changes. CI/CD pipeline must pass all tests and linting. Code coverage reports generated on each PR.

## Governance

This constitution supersedes all other practices and guides all development decisions. Amendments require documentation, team consensus, and a migration plan for existing code. All PRs must verify compliance with these principles.

**Version**: 1.0.0 | **Ratified**: 2026-03-16 | **Last Amended**: 2026-03-16</content>
<parameter name="filePath">c:\Users\direl\Documents\Development\xcurator-video-discovery-platform\.specify\memory\constitution.md