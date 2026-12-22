cmake_minimum_required(VERSION 4.5)

if(NOT CMAKE_GENERATOR MATCHES "^Ninja")
    message(FATAL_ERROR "import std requires Ninja or Ninja Multi-Config.")
endif()

# Homebrew LLVM keeps its libc++ metadata outside Clang's search path.
# CMake reads it when project() enables CXX.
if(CMAKE_HOST_APPLE)
    if(CMAKE_CXX_COMPILER)
        find_program(_cxx NAMES "${CMAKE_CXX_COMPILER}" NO_CACHE)
    elseif(DEFINED ENV{CXX})
        get_filename_component(_cxx "$ENV{CXX}" PROGRAM)
    endif()
    if(_cxx)
        file(REAL_PATH "${_cxx}" _cxx)
        cmake_path(GET _cxx PARENT_PATH _bin)
        if(EXISTS "${_bin}/../lib/c++/libc++.modules.json")
            file(REAL_PATH "${_bin}/../lib" _llvm_lib)
            if(NOT CMAKE_CXX_STDLIB_MODULES_JSON)
                set(CMAKE_CXX_STDLIB_MODULES_JSON "${_llvm_lib}/c++/libc++.modules.json")
            endif()
        endif()
    endif()
endif()

project({{projectName}} VERSION 1.0 LANGUAGES CXX)

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)
set(CMAKE_CXX_STANDARD {{standardVersion}})
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(CMAKE_CXX_COMPILER_ID STREQUAL "AppleClang")
    message(FATAL_ERROR "AppleClang does not support import std. Use LLVM or GCC 16+.")
elseif(CMAKE_CXX_COMPILER_ID STREQUAL "GNU")
    if(APPLE AND CMAKE_CXX_COMPILER_VERSION VERSION_LESS 16)
        message(FATAL_ERROR "import std requires GCC 16 or newer on macOS.")
    elseif(CMAKE_CXX_COMPILER_VERSION VERSION_LESS 15)
        message(FATAL_ERROR "import std requires GCC 15 or newer.")
    endif()
elseif(CMAKE_CXX_COMPILER_ID STREQUAL "Clang" AND CMAKE_CXX_COMPILER_VERSION VERSION_LESS 19.1)
    message(FATAL_ERROR "import std requires Clang 19.1 or newer.")
elseif(CMAKE_CXX_COMPILER_ID STREQUAL "MSVC" AND CMAKE_CXX_COMPILER_VERSION VERSION_LESS 19.36)
    message(FATAL_ERROR "import std requires MSVC toolset 14.36 or newer.")
endif()

if(NOT EXISTS "${CMAKE_CXX_STDLIB_MODULES_JSON}")
    message(FATAL_ERROR "Cannot find standard library module metadata. "
        "Set CMAKE_CXX_STDLIB_MODULES_JSON to the modules.json file for your toolchain.")
endif()

add_executable(${PROJECT_NAME} src/main.cxx)

if(APPLE AND _llvm_lib AND EXISTS "${_llvm_lib}/unwind/libunwind.dylib")
    target_link_directories(${PROJECT_NAME} BEFORE PRIVATE "${_llvm_lib}/c++" "${_llvm_lib}/unwind")
    target_link_libraries(${PROJECT_NAME} PRIVATE unwind)
endif()

# https://gcc.gnu.org/gcc-14/changes.html#libstdcxx
if(MINGW AND CMAKE_CXX_COMPILER_ID STREQUAL "GNU")
    target_link_libraries(${PROJECT_NAME} PRIVATE stdc++exp)
endif()
