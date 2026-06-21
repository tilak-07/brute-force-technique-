import time
import itertools
import string

def brute_force_string_match(text, pattern):
    """
    Searches for a pattern within a text using Brute Force.
    """
    n = len(text)
    m = len(pattern)
    comparisons = 0
    
    print(f"\n--- Running String Match ---")
    print(f"Text: '{text}' (Length: {n})")
    print(f"Pattern: '{pattern}' (Length: {m})")
    print("Searching...")
    time.sleep(0.5) # Slight pause for realistic feel
    
    # Outer loop to shift the pattern over the text
    for i in range(n - m + 1):
        j = 0
        # Inner loop to check character matching
        while j < m:
            comparisons += 1
            if text[i + j] != pattern[j]:
                break
            j += 1
        
        # If the inner loop finished without breaking, we found a match
        if j == m:
            print(f"\n[SUCCESS] Pattern found starting at index {i}!")
            print(f"Total character comparisons made: {comparisons}")
            return i
            
    print(f"\n[FAILED] Pattern not found in the text.")
    print(f"Total character comparisons made: {comparisons}")
    return -1


def brute_force_password_cracker(target_password):
    """
    Attempts to crack a password by trying every single combination.
    """
    # Character set: lowercase letters + digits (keeps it simple but diverse)
    charset = string.ascii_lowercase + string.digits
    attempts = 0
    max_length = len(target_password)
    
    print(f"\n--- Running Password Cracker ---")
    print(f"Target Password: '{target_password}'")
    print("Cracking... (Please wait)")
    
    start_time = time.time()
    
    # Try combinations starting from length 1 up to the target length
    for length in range(1, max_length + 1):
        # itertools.product generates all combinations sequentially (a, b, c... aa, ab...)
        for guess_tuple in itertools.product(charset, repeat=length):
            attempts += 1
            guess = "".join(guess_tuple)
            
            if guess == target_password:
                end_time = time.time()
                duration = end_time - start_time
                print(f"\n[SUCCESS] Password cracked: '{guess}'")
                print(f"Total combinations tried: {attempts}")
                print(f"Time taken: {duration:.4f} seconds")
                return attempts
                
    print("\n[FAILED] Password could not be cracked.")
    return attempts


def main():
    while True:
        print("\n" + "="*40)
        print("     BRUTE FORCE METHOD SIMULATOR     ")
        print("="*40)
        print("1. Substring Pattern Matching")
        print("2. Password Cracker Simulator")
        print("3. Exit")
        
        choice = input("\nChoose an option (1-3): ").strip()
        
        if choice == '1':
            print("\n--- Substring Matching Setup ---")
            user_text = input("Enter the main text/sentence: ")
            user_pattern = input("Enter the pattern to search for: ")
            if not user_text or not user_pattern:
                print("Inputs cannot be empty!")
                continue
            brute_force_string_match(user_text, user_pattern)
            
        elif choice == '2':
            print("\n--- Password Cracker Setup ---")
            print("Note: Use ONLY lowercase letters (a-z) and numbers (0-9).")
            print("Keep it under 4-5 characters, or it will take a very long time!")
            user_password = input("Enter a secret password to crack: ").strip().lower()
            
            # Simple validation
            if not user_password:
                print("Password cannot be empty!")
                continue
            if not all(c in (string.ascii_lowercase + string.digits) for c in user_password):
                print("Invalid characters! Use only lowercase letters and digits.")
                continue
                
            brute_force_password_cracker(user_password)
            
        elif choice == '3':
            print("\nExiting Simulator. Goodbye!")
            break
        else:
            print("Invalid choice! Please select 1, 2, or 3.")
            
        input("\nPress Enter to return to the main menu...")

if __name__ == "__main__":
    main()