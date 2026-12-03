# Third-party notices

This repository includes work from other projects. Each keeps its own licence.

## obra/superpowers

- Source: <https://github.com/obra/superpowers>, tag v7.0.2, commit
  `22f0b463e7a5e579904dd6211a520321035526f7`
- Files: `skills/systematic-debugging/`, `skills/test-driven-development/` and
  `skills/verification-before-completion/`
- Changes: a source line at the top of each `SKILL.md`, `user-invocable: false` in its
  frontmatter (Claude uses the skill on its own; it is not in the `/` menu), and three references to other superpowers
  skills rewritten or removed. The hash of every upstream file and of every changed copy is in
  [vendor/superpowers.pin.json](vendor/superpowers.pin.json).
- Licence: MIT. The same text is in a `LICENSE` file in each of the three folders.

```
MIT License

Copyright (c) 2025 Jesse Vincent

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## cloudflare/security-audit-skill

- Files: `skills/security-audit/`, unchanged and pinned in
  [vendor/security-audit.pin.json](vendor/security-audit.pin.json)
- Licence: MIT. The full text and the copyright line are in
  [skills/security-audit/LICENSE](skills/security-audit/LICENSE).
