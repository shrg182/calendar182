# Calendar182 glossary

Use the lesson links for examples and exercises. Chinese equivalents are reading aids; the English names are the ones you will usually see in tools and code.

## Workspace and source code

| Term | Plain meaning | Lesson |
| --- | --- | --- |
| Workspace 工作区 | The project folder or folders opened in the editor | [1](01-project-map.md) |
| Source code 源代码 | Human-readable instructions used to build/run the app | [1](01-project-map.md) |
| VS Code | The editor; macOS may label it Code | [2](02-vscode-terminal-and-ai.md) |
| Terminal 终端 | A text interface for running commands | [2](02-vscode-terminal-and-ai.md) |
| Shell 命令解释器 | Program interpreting terminal commands; here, zsh | [2](02-vscode-terminal-and-ai.md) |
| Working directory 当前目录 | Folder relative paths and commands currently start from | [2](02-vscode-terminal-and-ai.md) |
| Computer use | Approved visual access for inspecting/operating an app | [2](02-vscode-terminal-and-ai.md) |
| Repository 仓库 | A project with version-control history | [3](03-git-github-and-publication.md) |
| Stage 暂存 | Select file changes for a commit | [3](03-git-github-and-publication.md) |
| Commit 提交 | A recorded local source-code checkpoint | [3](03-git-github-and-publication.md) |
| Branch 分支 | A named line of development | [3](03-git-github-and-publication.md) |
| Remote 远程仓库 | Another repository location, such as GitHub | [3](03-git-github-and-publication.md) |
| Upstream 跟踪分支 | The remote branch a local branch tracks | [3](03-git-github-and-publication.md) |
| Push 推送 | Upload commits to a remote | [3](03-git-github-and-publication.md) |
| Pull 拉取 | Retrieve and integrate remote changes | [3](03-git-github-and-publication.md) |
| Pull request | A proposal to integrate/review branch changes | [3](03-git-github-and-publication.md) |
| Git ignore rules | Rules excluding selected untracked/generated/private files from normal Git addition; not encryption | [3](03-git-github-and-publication.md) |

## The web application

| Term | Plain meaning | Lesson |
| --- | --- | --- |
| Frontend 前端 | Interface code running in the browser | [4](04-web-react-typescript-and-vite.md) |
| Backend 后端 | Server-side logic called by the app | [9](09-hosting-and-cloud-services.md) |
| HTML | Page structure and elements | [4](04-web-react-typescript-and-vite.md) |
| CSS | Presentation and layout rules | [4](04-web-react-typescript-and-vite.md) |
| JavaScript | Language executing the browser's app behavior | [4](04-web-react-typescript-and-vite.md) |
| TypeScript | JavaScript with development-time type checking | [4](04-web-react-typescript-and-vite.md) |
| React component 组件 | A reusable piece of interface code | [4](04-web-react-typescript-and-vite.md) |
| Props | Inputs supplied to a component | [4](04-web-react-typescript-and-vite.md) |
| State 状态 | Changing values the interface uses | [4](04-web-react-typescript-and-vite.md) |
| Hook | A React-convention function grouping component/state-related behavior | [4](04-web-react-typescript-and-vite.md) |
| Variable 变量 | A name referring to a value | [Code companion](04a-reading-code.md) |
| Function 函数 | A callable operation with inputs and a result or side effects | [Code companion](04a-reading-code.md) |
| Object 对象 | A collection of named properties | [Code companion](04a-reading-code.md) |
| Array 数组 | An ordered list of values | [Code companion](04a-reading-code.md) |
| Promise | A representation of an eventual result or failure | [Code companion](04a-reading-code.md) |
| Async and await | Syntax for expressing asynchronous work and waiting for its result | [Code companion](04a-reading-code.md) |
| Node.js | JavaScript runtime used by our development tools | [4](04-web-react-typescript-and-vite.md) |
| npm | Package manager and project-script runner | [4](04-web-react-typescript-and-vite.md) |
| Dependency 依赖 | Another package the project needs | [4](04-web-react-typescript-and-vite.md) |
| Build 构建 | Transform source into distributable output | [4](04-web-react-typescript-and-vite.md) |
| Artifact 构建产物 | Generated output ready for distribution | [9](09-hosting-and-cloud-services.md) |
| Deployment 部署 | Install/release code and configuration into an environment | [9](09-hosting-and-cloud-services.md) |
| Environment variable 环境变量 | A configuration value supplied to a process/build | [9](09-hosting-and-cloud-services.md) |
| CI 持续集成 | Automated checks for integrated or proposed changes | [11](11-testing-and-debugging.md) |
| CD 持续交付或部署 | Automation that prepares or releases verified changes; our main Pages workflow includes deployment | [3](03-git-github-and-publication.md) |

## Addresses, storage and synchronization

| Term | Plain meaning | Lesson |
| --- | --- | --- |
| Host 主机 | The computer/service part of an address | [5](05-addresses-http-and-apis.md) |
| Port 端口 | A service's numbered listening endpoint on a host | [5](05-addresses-http-and-apis.md) |
| Origin 源 | Scheme, host and port together | [5](05-addresses-http-and-apis.md) |
| HTTP | Web request/response protocol | [5](05-addresses-http-and-apis.md) |
| HTTPS / TLS | Protected transport with certificate-based server verification | [5](05-addresses-http-and-apis.md) |
| API 接口 | A defined way for software to request operations/data | [5](05-addresses-http-and-apis.md) |
| JSON | Text representation of objects, arrays and simple values | [5](05-addresses-http-and-apis.md) |
| CORS 跨源资源共享 | Browser rules allowing selected cross-origin responses; not user authentication | [5](05-addresses-http-and-apis.md) |
| Draft 草稿 | In this app, text edited but not committed locally | [6](06-storage-and-transactions.md) |
| IndexedDB | Browser database holding our saved notes/history/outbox | [6](06-storage-and-transactions.md) |
| SQLite | Database engine used by the computer service | [6](06-storage-and-transactions.md) |
| SQL | Language for database definitions and operations | [6](06-storage-and-transactions.md) |
| Schema 数据库结构 | Table, column, constraint and related definitions | [6](06-storage-and-transactions.md) |
| Transaction 事务 | A grouped unit of database work | [6](06-storage-and-transactions.md) |
| Atomic 原子性 | The grouped change succeeds together or aborts | [6](06-storage-and-transactions.md) |
| Bound parameter 绑定参数 | A query value supplied separately from SQL syntax | [6](06-storage-and-transactions.md) |
| Index 索引 | A data structure helping find records efficiently | [6](06-storage-and-transactions.md) |
| Constraint 约束 | A rule the database enforces on records | [6](06-storage-and-transactions.md) |
| Trigger 触发器 | Database logic automatically run for a defined event | [6](06-storage-and-transactions.md) |
| Outbox 待发送队列 | Saved operations awaiting acknowledgement | [7](07-offline-sync-and-conflicts.md) |
| Operation ID 操作标识 | Identity of one intended edit, retained on retry | [7](07-offline-sync-and-conflicts.md) |
| Idempotency 幂等性 | Repeating an operation does not add another effect | [7](07-offline-sync-and-conflicts.md) |
| Acknowledgement 确认回执 | Server confirmation identifying the accepted operation | [7](07-offline-sync-and-conflicts.md) |
| Revision 修订序号 | Server-assigned order of accepted changes | [7](07-offline-sync-and-conflicts.md) |
| Cursor 游标 | A client's position in an ordered change stream | [7](07-offline-sync-and-conflicts.md) |
| Tombstone 删除标记 | A retained deletion record that can propagate to peers | [7](07-offline-sync-and-conflicts.md) |
| CAS 比较并交换 | Accept an update only if its expected base still matches | [7](07-offline-sync-and-conflicts.md) |
| Epoch 服务或数据身份 | Identity used to distinguish incompatible service datasets | [7](07-offline-sync-and-conflicts.md) |
| Service worker | Browser background code used here for app-shell caching | [7](07-offline-sync-and-conflicts.md) |
| Cloudflare Worker | Server-side code hosted by Cloudflare | [9](09-hosting-and-cloud-services.md) |
| WebDAV | HTTP-based file-operation protocol explored in an isolated prototype | [9](09-hosting-and-cloud-services.md) |
| Migration 数据迁移 | A planned, verified transfer between data systems | [10](10-backups-and-recovery.md) |

## Identity, verification and recovery

| Term | Plain meaning | Lesson |
| --- | --- | --- |
| Authentication 身份认证 | Establishing which identity made a request | [8](08-login-permissions-and-secrets.md) |
| Authorization 授权 | Deciding what that identity may do | [8](08-login-permissions-and-secrets.md) |
| OAuth | Framework for delegated access; used in our GitHub sign-in flow | [8](08-login-permissions-and-secrets.md) |
| Callback 回调地址 | Registered destination for an authorization response | [8](08-login-permissions-and-secrets.md) |
| PKCE | Verifier/challenge protection for an authorization-code exchange | [8](08-login-permissions-and-secrets.md) |
| Session 会话 | Temporary application access established after login | [8](08-login-permissions-and-secrets.md) |
| Bearer token | Credential usable by its holder within its scope/lifetime | [8](08-login-permissions-and-secrets.md) |
| Client ID | Public identifier for a registered app | [8](08-login-permissions-and-secrets.md) |
| Client secret | Backend credential associated with that app | [8](08-login-permissions-and-secrets.md) |
| Least privilege 最小权限 | Grant only the access needed for the task | [8](08-login-permissions-and-secrets.md) |
| RLS 行级安全 | Database policies restricting records for supported authenticated access | [8](08-login-permissions-and-secrets.md) |
| Hash 散列 | One-way check value; not reversible encryption | [8](08-login-permissions-and-secrets.md) |
| Checksum 校验值 | A value used to compare/detect changes in file bytes | [10](10-backups-and-recovery.md) |
| Snapshot 快照 | Copy of a dataset at a capture point | [10](10-backups-and-recovery.md) |
| Retention 保留策略 | Rules for keeping or pruning recovery copies | [10](10-backups-and-recovery.md) |
| Restore drill 恢复演练 | Test recovery into a separate destination | [10](10-backups-and-recovery.md) |
| Rollback 回滚 | Return an attempted transaction/deployment to an earlier state; data reconciliation may still be needed | [10](10-backups-and-recovery.md) |
| Fixture 测试样本 | Repeatable test input/reference data | [11](11-testing-and-debugging.md) |
| Mock 模拟对象 | Controlled stand-in for an external behavior/dependency | [11](11-testing-and-debugging.md) |
| Fault injection 故障注入 | Deliberately simulate failure to test recovery | [11](11-testing-and-debugging.md) |
| Regression 回归问题 | Behavior that breaks after a change despite working before | [11](11-testing-and-debugging.md) |
| Civil date 民用日期 | A calendar date such as December 2, independent of an exact instant | [12](12-dates-and-calendar-rules.md) |
| UTC | The time reference used for global instant representations | [12](12-dates-and-calendar-rules.md) |
| DST 夏令时 | Seasonal time-zone offset changes in participating regions | [12](12-dates-and-calendar-rules.md) |
| Viewport 视口 | The browser area available for displaying a page | [13](13-interface-and-accessibility.md) |
| Accessibility 无障碍 | Design supporting diverse ways of perceiving/operating the app | [13](13-interface-and-accessibility.md) |

Return to [the lesson map](README.md).
