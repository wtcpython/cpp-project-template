#include <doctest/doctest.h>

TEST_CASE("Basic assertions") {
    CHECK(true);
    CHECK_EQ(2 + 2, 4);
}
