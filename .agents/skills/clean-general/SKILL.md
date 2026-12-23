---
name: clean-general
description: Deep dive for TypeScript code quality—DRY, clear intent, no magic numbers, polymorphism over if/else, one thing per function, Law of Demeter. The short G rules are in typescript-clean-code; load this only for refactoring or quality reviews.
when_to_use: |
  Also trigger on: duplicated logic across files or branches (G5), magic numbers or hardcoded strings (G25), long if/else chains that should be union types plus polymorphism (G23), chained property access like `a.b.c.d` or long optional-chain trains (G36), functions juggling multiple responsibilities (G30), clever one-liners whose intent is not obvious (G16).
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# General Clean Code Principles

- **G5 DRY**: one authoritative representation per piece of knowledge. Extract repeated logic and constants (`TAX_RATES[state]`, not `1.0825` and `1.07` inline).
- **G16 No obscured intent**: be clear, not clever. Replace bit tricks and dense one-liners with a named function (`packCoordinates(x, y)`).
- **G23 Polymorphism over if/else**: replace a growing `type === "A" … else if "B"` chain with a union type and one handler per variant.
- **G25 No magic numbers**: name them (`SECONDS_PER_DAY = 86400`).
- **G30 One thing per function**: if you can extract another function, it does more than one thing.
- **G36 Law of Demeter**: one dot, so `context.getScratchDir()` and not `context.options.scratchDir.absolutePath`.

## Checklist
- [ ] G5, G16, G23, G25, G30, G36 as above
- [ ] G3 boundary conditions handled
- [ ] G9 dead code removed
