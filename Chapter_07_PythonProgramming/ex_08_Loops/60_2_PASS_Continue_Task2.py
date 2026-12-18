# You have 10 test cases.
# Write a Python program to execute all test cases except test cases 4 and 7 using continue.

for test_case in range(1, 11):
    if test_case in (4, 7):
        continue
    print(f"Executing test case {test_case}")
