# Automatio connector for Mendix

Hand a task to an [Automatio](https://automatio.ai) agent from a microflow, search the web and read web pages. You write the task in plain words. The agent opens pages in a real browser, does research, writes and runs code, and brings back the finished result.

| Microflow | Gives back |
| --- | --- |
| **RunTask** (Goal, WaitMinutes) | The task with its answer. After `WaitMinutes` the task goes on, and `GetTask` gives the answer later |
| **StartTask** (Goal) | The task at once, with its `JobId` |
| **GetTask** (JobId) | The state of a task and its answer |
| **SearchWeb** (Query) | A list of results with title, address and description |
| **ReadPage** (Url) | The title and the text of a web page |
| **TestConnection** () | True when the API key works. Costs nothing |

## Installation

1. Get the module from the Mendix Marketplace, or import `AutomatioConnector.mpk` from the [releases](https://github.com/automatio-co/automatio-mendix/releases) (App Explorer > Import module package).
2. Create an API key at [automatio.ai/integrations](https://automatio.ai/integrations?tab=api-keys). Tick **Agent runs** for tasks and then **Data tools** below it for searching and reading.
3. Set the constant `AutomatioConnector.ApiKey` in the configuration of your app and in each environment. Leave the default value empty, so that the key is not part of the model.
4. Give the module role `AutomatioConnector.User` to the user roles that may use it.

## Configuration

Call one of the microflows in the folder `USE_ME`. For a task that takes long, use `StartTask`, store the `JobId`, and look at the task from a scheduled event with `GetTask`.

`Status` is `running`, `completed`, `failed`, `cancelled` or `awaiting_input`. The last one means that the agent has a question: open the task on automatio.ai to answer it.

When the service refuses a call, the microflow ends with an error that carries the reason, for example that the API key is wrong. The module tries again by itself when the service is busy, and never starts a task twice.

## Requirements

Mendix 10.24 or newer, and an Automatio account. A new account starts with 1,000 free credits, no card needed. Each run uses credits. Prices: [automatio.ai/pricing](https://automatio.ai/pricing).

The module sends what you hand over (the task, the search, the address of the page) to automatio.ai and to no other service. The answers are written by an AI and can be wrong or incomplete.

## Work on it

`module.mdl` is the source of the module. `build.sh` builds it with [mxcli](https://github.com/mendixlabs/mxcli), `test/run.sh` runs the tests in the Mendix runtime with a stand-in for the service.

Help: support@automatio.ai or an [issue](https://github.com/automatio-co/automatio-mendix/issues). MIT License.
