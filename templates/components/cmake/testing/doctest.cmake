FetchContent_Declare(
    doctest
    URL https://github.com/doctest/doctest/archive/refs/tags/v2.5.3.tar.gz
    URL_HASH SHA256=174ebc4e769928959614789c5b4e9c3d0a0f81a62bb608756b127bfebfb21331
)

FetchContent_MakeAvailable(doctest)

target_link_libraries(${PROJECT_NAME}_tests PRIVATE doctest::doctest_with_main)

include("${doctest_SOURCE_DIR}/scripts/cmake/doctest.cmake")
doctest_discover_tests(${PROJECT_NAME}_tests)
