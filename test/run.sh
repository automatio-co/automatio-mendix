#!/bin/bash
# test/run.sh <app.mpr>: runs the tests in the real Mendix runtime, with a stand-in for the service
set -euo pipefail
cd "$(dirname "$0")"
node service.mjs > service.log &
trap 'kill %1; cat service.log' EXIT
mxcli test connector.test.mdl -p "$1" --local --db-type hsqldb \
  --constant AutomatioConnector.ServiceUrl=http://127.0.0.1:8099 --constant AutomatioConnector.ApiKey=good-key
