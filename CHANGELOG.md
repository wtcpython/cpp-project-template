# Change Log

All notable changes to the "cpp-project-template" extension will be documented in this file.

## 0.5.0 - 2026-12-22

- feat: add Traditional Chinese support and localize project and file prompts
- feat: require CMake 4.5 and Ninja for `import std` projects and support GCC 16 on macOS
- docs: update the C++23 and C++26 toolchain matrix for macOS 27.3.1
- build: require VS Code 1.123.0 or later and update dependencies for Node.js 24
- build: update GoogleTest to 1.18.0 and Catch2 to 3.16.1
- refactor: share project dialogs and template rendering and simplify vcpkg and Conan commands
- ci: build and run C++23 and C++26 module projects on Ubuntu

## 0.4.0 - 2026-07-30

- chore: update project dependencies and VS Code requirement
- refactor: compose CMake, Makefile, and Meson project templates from shared components
- feat: add cross-platform MinGW-w64 support for Win32 and EasyX projects
- feat: add GoogleTest, Catch2, and doctest options for CMake projects
- feat: add the vcpkg baseline update command
- feat: expand experimental `import std` compatibility checks and documentation

## 0.3.0 - 2026-05-30

- refactor: replace include guards with #pragma once
- feat: add optional base class inheritance for C++ class
- feat: add Qt file context menu entry
- ci: add GitHub Actions for lint and release

## 0.2.0 - 2026-03-13

- Add makefile project template
- Add C++ modern module project template
- add sdl3 template
- add easyx template

## 0.1.0 - 2026-01-19

- Initial release
