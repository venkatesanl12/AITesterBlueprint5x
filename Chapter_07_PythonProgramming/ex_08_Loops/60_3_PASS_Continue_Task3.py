test_results = [
    "PASS",
    "FAIL",
    "SKIP",
    "PASS",
    "FAIL"
]

for index, result in enumerate(test_results, start=1):
    if result == "SKIP":
        continue
    print(f"Test {index}: {result}")


