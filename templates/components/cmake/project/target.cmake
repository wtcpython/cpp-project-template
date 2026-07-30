{{#isLibrary}}
add_library(${PROJECT_NAME} {{{sourceFile}}})
{{/isLibrary}}
{{^isLibrary}}
add_executable(${PROJECT_NAME} {{{sourceFile}}})
{{/isLibrary}}
