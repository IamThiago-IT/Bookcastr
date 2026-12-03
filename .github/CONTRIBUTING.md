# Contribuindo — Bookcastr

Obrigado por contribuir! Este guia resume as **boas práticas de Git** adotadas no projeto.

## Branches

- `main` é a branch de produção e está **protegida** (ver `docs/` / configuração do GitHub): nada entra sem **Pull Request**, sem force-push e sem deletar.
- Crie branches curtas a partir de `main`, com prefixo por tipo:
  - `feat/nome` — nova funcionalidade
  - `fix/nome` — correção de bug
  - `chore/nome` — tooling/infra
  - `docs/nome` — documentação
  - `refactor/nome` — refatoração sem mudança de comportamento
  - `test/nome` — testes
  - `ci/nome` — CI/CD
  - `release/x.y.z` — preparação de release
- Exemplo: `git checkout -b feat/fase-1-navegacao-home`

## Commits — Conventional Commits

Formato: `tipo(escopo opcional): descrição no imperativo`. Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. `!` ou rodapé `BREAKING CHANGE:` para mudanças incompatíveis.

```
feat(navigation): bottom tabs + native stack com EpisodeDetail
fix(home): getItemLayout e snap da carrossel
docs(readme): atualiza roadmap fase 1
chore(deps): @expo/vector-icons
```

- Um commit = uma mudança lógica. Mensagens claras; corpo explica o *porquê*.
- Não commite secrets, `.env`, chaves, `node_modules`, artefatos de build.

## Pull Requests

1. `npx tsc --noEmit` deve passar (CI `typecheck`).
2. Teste em Expo Go (iOS/Android) ou dev build; layout em 360px e 414px.
3. Atualize docs vivas (`docs/`, `README.md`) e o status da issue.
4. Referencie a issue (`Closes #N`).
5. Pequeno e focado > grande e misto. Rebase/squash para histórico linear.

## Releases

- Versionamento **SemVer** (`MAJOR.MINOR.PATCH`). `package.json#version` == tag da release.
- Tag `vX.Y.Z`, GitHub Release com changelog (feats/fixes), a partir de `main` limpo e CI verde.
