# Skills

My agent skills that I use every day.

```sh
npx skills add SarthakMishra/skills
```

Choose the skills and agents during installation. Add `--list` to preview the collection.

## Skills

### Design · model-invoked

| Skill                                                     | Use it to                                                 |
| --------------------------------------------------------- | --------------------------------------------------------- |
| [design-engineer](skills/design/design-engineer/SKILL.md) | Make a component look designed, inside the design system. |
| [design-system](skills/design/design-system/SKILL.md)     | Build, adopt, and enforce a React design system.          |
| [ux-guide](skills/design/ux-guide/SKILL.md)               | Design or repair user flows.                              |
| [ux-writer](skills/design/ux-writer/SKILL.md)             | Write labels, errors, and confirmations.                  |

The agent uses these when a task fits. To invoke one directly, use `/skill-name`
in Claude Code or `$skill-name` in Codex, such as `/design-system` or
`$design-system`.
See the [design-system usage guide](skills/design/design-system/README.md) for
creation, adoption, and component enforcement examples.

Use `design-engineer` when a component looks plain, cluttered, or off. It works
from a visual design cheat sheet, stays inside the project's design system, and
fixes each problem at the atomic level that owns it.
See [design-engineer usage](skills/design/design-engineer/README.md).

### Engineering · model-invoked

| Skill                                                                      | Use it to                                                                                                    |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [code-smell](skills/engineering/code-smell/SKILL.md)                       | Verify and fix codebase debt across all priorities.                                                          |
| [commit](skills/engineering/commit/SKILL.md)                               | Create focused commits using the repository's conventions.                                                   |
| [establish-conventions](skills/engineering/establish-conventions/SKILL.md) | Research architecture and conventions and create a repo-specific coding skill.                               |
| [react-guide](skills/engineering/react-guide/SKILL.md)                     | Guide modern React authoring and review.                                                                     |
| [replot](skills/engineering/replot/SKILL.md)                               | Reach a difficult goal through research and comparable experiments, and revise the plan as evidence changes. |
| [ts-guide](skills/engineering/ts-guide/SKILL.md)                           | Design TypeScript contracts that preserve inference and reject invalid usage.                                |

Use `$commit` in Codex or `/commit` in Claude Code, or ask the agent to commit.
Automatic checkpoints require an explicit opt-in. See the
[commit usage guide](skills/engineering/commit/README.md).

Use `establish-conventions` when creating or revising project rules. It can
grill missing requirements and write the project basis first. See the
[conventions usage guide](skills/engineering/establish-conventions/README.md)
for research, interviews, generated skills, and maintenance.

Use `replot` when new evidence could change how you reach the goal.
See the [Replot usage guide](skills/engineering/replot/README.md)
for example requests and what to expect from the inquiry record.

### Engineering · user-invoked

| Skill                                              | Use it to                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------ |
| [bootstrap](skills/engineering/bootstrap/SKILL.md) | Establish the project basis and create a verified TypeScript foundation. |

Select `/bootstrap` in Claude Code or `$bootstrap` in Codex explicitly.
See the [bootstrap usage guide](skills/engineering/bootstrap/README.md) for
prerequisites and companion skills.

Bootstrap can grill missing requirements into a PRD, spec, or architecture
document. Design-system setup is optional for frontends.

### Marketing · model-invoked

| Skill                                                      | Use it to                                                                    |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [blog-writing](skills/marketing/blog-writing/SKILL.md)     | Write blog posts in a blog's voice and establish that voice as `VOICE.md`.   |
| [thread-to-blog](skills/marketing/thread-to-blog/SKILL.md) | Turn the current learning or build session into a blog using `blog-writing`. |

Ask `blog-writing` to establish your blog's voice once. It builds `VOICE.md` from
your posts and an interview, then reads it for every post.

Use `$blog-writing` in Codex or `/blog-writing` in Claude Code, or ask for a
blog angle, draft, or edit. See the [blog-writing usage guide](skills/marketing/blog-writing/README.md)
for examples and the material to supply.

Use `$thread-to-blog` in Codex or `/thread-to-blog` in Claude Code at the end of
the conversation you want to turn into a post. Install `blog-writing` alongside
it. See the [thread-to-blog usage guide](skills/marketing/thread-to-blog/README.md)
for learning and build-session examples.

## Development

Use Node.js 22.13+ and the pnpm version in `package.json`.

```sh
pnpm install
pnpm format
pnpm check
```

After the initial push, updates to `main` require a passing `check` workflow.
Push changes to a branch and open a pull request. CI runs from external
contributors require maintainer approval.

See the [security policy](.github/SECURITY.md) for private vulnerability reporting
and guidance on reviewing skills before installation.

## License

[MIT](LICENSE). Imported skills retain their own notices.
See [sources and attribution](docs/authoring.md#sources-and-attribution).
