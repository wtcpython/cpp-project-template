# `import std` compatibility

Use CMake 4.5 or later with Ninja 1.11 or later. Both Ninja and Ninja Multi-Config support `import std`. The sample uses `std::println`, so select C++23 or C++26.

## Verified on macOS 27.3.1 (Apple Silicon)

Each row covers C++23 and C++26 with CMake 4.5.2 and Ninja 1.13.2. Native builds were run and checked for the expected greeting. The Windows cross-builds were checked for x86-64 PE output only.

| Compiler and standard library                          | Generator          | Result                         |
| ------------------------------------------------------ | ------------------ | ------------------------------ |
| AppleClang 21.0.0, Apple libc++                        | Ninja              | Rejected at configure time     |
| Homebrew LLVM 23.1.8, libc++                           | Ninja              | Passed                         |
| Homebrew LLVM 23.1.8, libc++                           | Ninja Multi-Config | Passed (Debug)                 |
| Homebrew GCC 16.2.0, libstdc++                         | Ninja              | Passed                         |
| Homebrew MinGW-w64 14.0.0_3, GCC 16.2.0, POSIX threads | Ninja              | Cross-built for Windows x86-64 |

The template rejects AppleClang before building. See [Apple’s C++ support table](https://developer.apple.com/xcode/cpp/) and [CMake’s supported toolchains for `import std`](https://cmake.org/cmake/help/v4.5/manual/cmake-cxxmodules.7.html#import-std-support).

To select Homebrew LLVM on macOS, configure a fresh build directory with the compiler set before the first configure step.

```sh
CXX="$(brew --prefix llvm)/bin/clang++" cmake -S . -B build -G Ninja
cmake --build build
# Run the executable named after your project in build/.
```

## Other toolchains

[CMake's compiler requirements](https://cmake.org/cmake/help/v4.5/manual/cmake-cxxmodules.7.html#import-std-support) describe the following candidates. These combinations have not been verified locally with this template.

| Platform     | Compiler            | Notes                                                                                                                        |
| ------------ | ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Ubuntu 26.04 | GCC 15+             | CI targets GCC 15 with libstdc++.                                                                                            |
| Ubuntu 26.04 | Clang 19.1+         | Install the matching clang-scan-deps and libc++ or libstdc++ module sources.                                                 |
| Windows      | MSVC toolset 14.36+ | Run Ninja from a Visual Studio developer shell. Visual Studio generators cannot build the imported standard library modules. |

If CMake cannot find the module metadata, pass `-DCMAKE_CXX_STDLIB_MODULES_JSON=/absolute/path/to/modules.json` when configuring a fresh build directory. Use the metadata supplied by the selected standard library.
