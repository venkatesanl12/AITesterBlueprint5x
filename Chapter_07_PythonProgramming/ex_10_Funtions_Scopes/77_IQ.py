public_toilet = "PB"

def home():
    private_toilet = "PT"
    print(public_toilet)
    print(private_toilet)

def stranger():
    print(public_toilet)
    # print(private_toilet)  # NameError: private_toilet is local to home()

home()
stranger()
