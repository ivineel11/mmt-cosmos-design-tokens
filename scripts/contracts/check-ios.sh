#!/usr/bin/env bash
set -eu
xcrun --sdk iphoneos swiftc -typecheck -target arm64-apple-ios16.0 \
  -sdk "$(xcrun --sdk iphoneos --show-sdk-path)" dist/ios/*.swift scripts/contracts/Consumer.swift
