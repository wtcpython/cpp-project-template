include(FetchContent)

if(POLICY CMP0135)
    cmake_policy(SET CMP0135 NEW)
endif()

enable_testing()

add_executable(${PROJECT_NAME}_tests tests/main_test.cpp)
{{#isLibrary}}
target_link_libraries(${PROJECT_NAME}_tests PRIVATE ${PROJECT_NAME})
{{/isLibrary}}
