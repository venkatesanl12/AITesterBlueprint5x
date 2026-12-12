# Take 2 inputs from the user
dividend = int(input("Enter the dividend (first number): "))
divisor = int(input("Enter the divisor (second number): "))

# Check to prevent division by zero
if divisor != 0:
    # Method 1: Using Floor Division (//) and Modulus (%) operators
    quotient = dividend // divisor
    remainder = dividend % divisor

    print("\n--- Method 1: Using // and % ---")
    print(f"Quotient: {quotient}")
    print(f"Remainder: {remainder}")

    # Method 2: Using the built-in divmod() function
    # divmod() returns a tuple: (quotient, remainder)
    q, r = divmod(dividend, divisor)

    print("\n--- Method 2: Using divmod() ---")
    print(f"Quotient: {q}")
    print(f"Remainder: {r}")
else:
    print("Error: Cannot divide by zero!")
