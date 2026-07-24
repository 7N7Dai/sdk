# Contributing to @7n7d/sdk

Thanks for your interest in contributing to the 7N7D TypeScript SDK!

## Setup

```bash
git clone https://github.com/7N7Dai/sdk.git
cd sdk
npm install
npm run build
npm test
```

## Workflow

1. Fork the repository.
2. Create a feature branch off `main`:
   ```bash
   git checkout -b feat/<short-description>
   ```
3. Make your changes. Add or update tests for any new functionality.
4. Ensure all checks pass locally:
   ```bash
   npm run build
   npm test
   npx tsc --noEmit
   ```
5. Push and open a Pull Request against `main`.
6. Address review feedback from CODEOWNERS.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/) so the
release workflow (`.github/workflows/release.yml`) can determine the next
version and generate changelog entries automatically.

```
feat: add withdraw helper for ERC-7710 delegation
fix(api): retry 429s with exponential backoff
docs: clarify transaction signing in README
```

## Releases

Releases are automated via `release-please`. Conventional commit messages
on `main` drive the version bump and publish to npm under the `@7n7d` scope.

## Code of Conduct

This project follows the [Contributor Covenant](https://www.contributor-covenant.org/).
Be respectful, assume good faith, and focus on the work.

## Security

For vulnerability disclosures, see [`SECURITY.md`](./SECURITY.md) (if present)
or email security@7n7d.com. Please **do not** file public issues for security
bugs.