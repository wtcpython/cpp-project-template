cmake_minimum_required(VERSION 3.20)
project({{projectName}} VERSION 1.0 LANGUAGES {{cmakeLanguages}})

if(NOT APPLE)
    message(FATAL_ERROR "This template requires macOS.")
endif()

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)
