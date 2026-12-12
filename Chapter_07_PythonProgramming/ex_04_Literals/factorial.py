def calculate_factorial(n):
    if n < 0:
        return "Factorial is not defined for negative numbers."
    elif n == 0 or n == 1:
        return 1
    else:
        result = 1
        for i in range(2, n + 1):
            result *= i
        return result


# Get input from the user
num = int(input("Enter a number: "))

# Call the function and display the result
print(f"The factorial of {num} is: {calculate_factorial(num)}")
