{{#isLibrary}}
add_library(${PROJECT_NAME} {{{sourceFile}}})
{{/isLibrary}}
{{^isLibrary}}
add_executable(${PROJECT_NAME} {{{sourceFile}}})
{{/isLibrary}}
target_link_libraries(${PROJECT_NAME} "-framework Foundation")
