# Take 3 inputs from the user and convert them to floats (to handle decimals)
num1 = float(input("Enter the first number: "))
num2 = float(input("Enter the second number: "))
num3 = float(input("Enter the third number: "))

# Perform arithmetic operations
addition = num1 + num2 + num3
subtraction = num1 - num2 - num3
multiplication = num1 * num2 * num3

# Print the results
print(f"\nSum: {addition}")
print(f"Subtraction: {subtraction}")
print(f"Multiplication: {multiplication}")

# Handle division safely to avoid ZeroDivisionError
if num2 != 0 and num3 != 0:
    division = num1 / num2 / num3
    print(f"Division: {division}")
else:
    print("Division: Cannot divide by zero!")
