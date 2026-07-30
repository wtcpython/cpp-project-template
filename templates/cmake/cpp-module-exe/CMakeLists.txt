cmake_minimum_required(VERSION 3.30)

# https://cmake.org/cmake/help/latest/manual/cmake-cxxmodules.7.html#generator-support
if(NOT (CMAKE_GENERATOR STREQUAL "Ninja"
        OR CMAKE_GENERATOR STREQUAL "Ninja Multi-Config"
        OR CMAKE_GENERATOR STREQUAL "Visual Studio 17 2022"
        OR CMAKE_GENERATOR STREQUAL "Visual Studio 18 2026"))
    message(FATAL_ERROR "Unsupported CMake generator: ${CMAKE_GENERATOR}\n"
        "Supported generators for C++ modules are:\n"
        "  Ninja\n"
        "  Ninja Multi-Config\n"
        "  Visual Studio 17 2022\n"
        "  Visual Studio 18 2026")
endif()

# Set experimental flag to enable `import std` support from CMake.
# This must be enabled before C++ language support.
if(CMAKE_VERSION VERSION_GREATER_EQUAL "4.4.0")
    # v4.4.x
    set(CMAKE_EXPERIMENTAL_CXX_IMPORT_STD "f35a9ac6-8463-4d38-8eec-5d6008153e7d")

elseif(CMAKE_VERSION VERSION_GREATER_EQUAL "4.3.0")
    # v4.3.x
    set(CMAKE_EXPERIMENTAL_CXX_IMPORT_STD "451f2fe2-a8a2-47c3-bc32-94786d8fc91b")

elseif(CMAKE_VERSION VERSION_GREATER_EQUAL "4.0.3")
    # v4.0.3 - v4.0.7, v4.1.x, v4.2.x
    set(CMAKE_EXPERIMENTAL_CXX_IMPORT_STD "d0edc3af-4c50-42ea-a356-e2862fe7a444")

elseif(CMAKE_VERSION VERSION_GREATER_EQUAL "4.0.0")
    # v4.0.0, v4.0.1, v4.0.2
    set(CMAKE_EXPERIMENTAL_CXX_IMPORT_STD "a9e1cf81-9932-4810-974b-6eccaf14e457")

elseif(CMAKE_VERSION VERSION_GREATER_EQUAL "3.31.8")
    # v3.31.8+
    set(CMAKE_EXPERIMENTAL_CXX_IMPORT_STD "d0edc3af-4c50-42ea-a356-e2862fe7a444")

elseif(CMAKE_VERSION VERSION_GREATER_EQUAL "3.30.0")
    # v3.30.x, v3.31.0 - v3.31.7
    set(CMAKE_EXPERIMENTAL_CXX_IMPORT_STD "0e5b6991-d74f-4b3d-a41c-cf096e0b2508")

endif()

# https://github.com/llvm/llvm-project/issues/109895
if(APPLE
        AND NOT CMAKE_CXX_STDLIB_MODULES_JSON)
    if(CMAKE_CXX_COMPILER)
        set(_cxx_compiler_hint "${CMAKE_CXX_COMPILER}")
    elseif(DEFINED ENV{CXX})
        separate_arguments(_cxx_compiler_hint NATIVE_COMMAND "$ENV{CXX}")
        list(GET _cxx_compiler_hint 0 _cxx_compiler_hint)
    endif()

    if(_cxx_compiler_hint)
        find_program(_cxx_compiler_path NAMES "${_cxx_compiler_hint}" NO_CACHE)
    endif()

    if(_cxx_compiler_path)
        cmake_path(GET _cxx_compiler_path PARENT_PATH _llvm_dir)
        cmake_path(APPEND _llvm_dir "..")
        cmake_path(NORMAL_PATH _llvm_dir)

        if(EXISTS "${_llvm_dir}/lib/c++/libc++.modules.json"
                AND EXISTS "${_llvm_dir}/lib/c++/libc++.dylib"
                AND EXISTS "${_llvm_dir}/lib/unwind/libunwind.dylib")
            set(CMAKE_CXX_STDLIB_MODULES_JSON
                "${_llvm_dir}/lib/c++/libc++.modules.json")
            set(_use_llvm_libcxx True)
        endif()
    endif()
endif()

project({{projectName}} VERSION 1.0 LANGUAGES CXX)

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

set(CMAKE_CXX_STANDARD {{cppVersion}})
set(CMAKE_CXX_STANDARD_REQUIRED True)

if(CMAKE_CXX_COMPILER_ID STREQUAL "AppleClang")
    # https://developer.apple.com/xcode/cpp/
    message(FATAL_ERROR
        "import std is not supported with AppleClang. "
        "Use package-managed LLVM instead.")

elseif(CMAKE_CXX_COMPILER_ID STREQUAL "GNU")
    if(APPLE)
        # https://gcc.gnu.org/bugzilla/show_bug.cgi?id=116827
        message(FATAL_ERROR
            "import std with GCC is not supported on macOS. "
            "Use package-managed LLVM instead.")
    elseif(CMAKE_CXX_COMPILER_VERSION VERSION_LESS "14")
        message(FATAL_ERROR "C++ modules require GCC 14 or newer.")
    elseif(CMAKE_CXX_COMPILER_VERSION VERSION_LESS "15")
        message(FATAL_ERROR "import std requires GCC 15 or newer.")
    endif()

elseif(CMAKE_CXX_COMPILER_ID STREQUAL "Clang")
    # Clang 18 may be incompatible with libstdc++ 15.
    # https://github.com/llvm/llvm-project/pull/89446
    if(CMAKE_CXX_COMPILER_FRONTEND_VARIANT STREQUAL "MSVC")
        if(CMAKE_VERSION VERSION_LESS "4.4"
                OR CMAKE_CXX_COMPILER_VERSION VERSION_LESS "19.1"
                OR CMAKE_GENERATOR MATCHES "^Visual Studio")
            message(FATAL_ERROR
                "C++ modules with clang-cl require Clang 19.1 or newer, CMake 4.4 "
                "or newer, and a non-Visual Studio generator.")
        endif()
    elseif(CMAKE_CXX_COMPILER_VERSION VERSION_LESS "16")
        message(FATAL_ERROR "C++ modules require Clang 16 or newer.")
    elseif(CMAKE_CXX_COMPILER_VERSION VERSION_LESS "18.1.2")
        message(FATAL_ERROR "import std requires Clang 18.1.2 or newer.")
    endif()

elseif(CMAKE_CXX_COMPILER_ID STREQUAL "MSVC")
    if(CMAKE_CXX_COMPILER_VERSION VERSION_LESS "19.34")
        message(FATAL_ERROR "C++ modules require MSVC toolset 14.34 or newer.")
    elseif(CMAKE_CXX_COMPILER_VERSION VERSION_LESS "19.36")
        message(FATAL_ERROR "import std requires MSVC toolset 14.36 or newer.")
    endif()

else()
    message(FATAL_ERROR
        "C++ modules are not supported with ${CMAKE_CXX_COMPILER_ID} "
        "${CMAKE_CXX_COMPILER_VERSION}.")
endif()

if(NOT {{cppVersion}} IN_LIST CMAKE_CXX_COMPILER_IMPORT_STD)
    message(FATAL_ERROR
        "${CMAKE_CXX_COMPILER_ID} ${CMAKE_CXX_COMPILER_VERSION} does not support "
        "import std with C++{{cppVersion}}.\n"
        "Supported C++ standards: ${CMAKE_CXX_COMPILER_IMPORT_STD}")
endif()

# Tell CMake that we explicitly want `import std`. This will initialize the
# property on all targets declared after this to 1
set(CMAKE_CXX_MODULE_STD 1)

add_executable(${PROJECT_NAME} src/main.cxx)

if(_use_llvm_libcxx)
    target_link_directories(${PROJECT_NAME} BEFORE PRIVATE
        "${_llvm_dir}/lib/c++"
        "${_llvm_dir}/lib/unwind")
    target_link_libraries(${PROJECT_NAME} PRIVATE unwind)
endif()

# https://gcc.gnu.org/gcc-14/changes.html#libstdcxx
if(MINGW AND CMAKE_CXX_COMPILER_ID STREQUAL "GNU")
    target_link_libraries(${PROJECT_NAME} PRIVATE stdc++exp)
endif()
