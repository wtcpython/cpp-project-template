#include <catch2/catch_test_macros.hpp>

TEST_CASE("Basic assertions", "[project]") {
    REQUIRE(true);
    CHECK(2 + 2 == 4);
}
