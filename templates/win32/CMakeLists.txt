cmake_minimum_required(VERSION 3.20)

{{#mingw}}
set(CMAKE_TOOLCHAIN_FILE "${CMAKE_CURRENT_LIST_DIR}/cmake/mingw-w64.cmake")
{{/mingw}}

project({{projectName}} VERSION 0.1.0 LANGUAGES C CXX)

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(${PROJECT_NAME} WIN32 src/main.cpp)

if(MINGW)
    target_link_options(${PROJECT_NAME} PRIVATE -municode)
endif()

target_link_libraries(${PROJECT_NAME} PRIVATE user32 gdi32)

set(CPACK_PROJECT_NAME ${PROJECT_NAME})
set(CPACK_PROJECT_VERSION ${PROJECT_VERSION})
include(CPack)
