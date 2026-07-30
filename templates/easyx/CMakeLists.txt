cmake_minimum_required(VERSION 3.20)

{{#mingw}}
set(CMAKE_TOOLCHAIN_FILE "${CMAKE_CURRENT_LIST_DIR}/cmake/mingw-w64.cmake")
{{/mingw}}

project({{projectName}} VERSION 0.1.0 LANGUAGES CXX)

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(
    NOT EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/include/graphics.h"
    OR NOT EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/lib64/libeasyxw.a"
)
    file(
        DOWNLOAD
        https://easyx.cn/download/easyx4mingw_25.9.10.zip
        "${CMAKE_CURRENT_BINARY_DIR}/easyx4mingw_25.9.10.zip"
        EXPECTED_HASH SHA256=5345c113da1db139097d9aef7df2d4b414c557aedc49d3f4407124f48b91a8fd
        SHOW_PROGRESS
    )
    file(
        ARCHIVE_EXTRACT
        INPUT "${CMAKE_CURRENT_BINARY_DIR}/easyx4mingw_25.9.10.zip"
        DESTINATION "${CMAKE_CURRENT_SOURCE_DIR}"
    )
    file(REMOVE "${CMAKE_CURRENT_BINARY_DIR}/easyx4mingw_25.9.10.zip")
endif()

add_library(EasyX::EasyX STATIC IMPORTED)
set_target_properties(
    EasyX::EasyX
    PROPERTIES
        IMPORTED_LOCATION "${CMAKE_CURRENT_SOURCE_DIR}/lib64/libeasyxw.a"
        INTERFACE_INCLUDE_DIRECTORIES "${CMAKE_CURRENT_SOURCE_DIR}/include"
)

add_executable(${PROJECT_NAME} src/main.cpp)
target_compile_definitions(${PROJECT_NAME} PRIVATE UNICODE _UNICODE)
target_link_libraries(${PROJECT_NAME} PRIVATE EasyX::EasyX)
