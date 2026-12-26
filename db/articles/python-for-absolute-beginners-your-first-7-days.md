Python is a good first programming language. The code reads almost like English, it is free, and it is used for data, automation and AI.

This plan needs about an hour a day. By the end you will have written a small script that reads a file of expenses and tells you where the money went. You need a computer, not a powerful one.

Type the code yourself. Copying teaches you very little, and the small mistakes are where you learn.

## Day 1: install and say hello

Download Python from [python.org](https://www.python.org/downloads/) and install it. On Windows, if the installer shows an option to add Python to PATH, tick it. The installation also includes a simple editor called IDLE, which is enough for this week.

Open IDLE, choose File and then New File, and type:

```
print("Hello from Delhi")
print(250 + 180)
```

Save it as day1.py and press F5. Words need quotation marks. Numbers do not.

**Practise:** print your name, your city and the number of minutes in a week.

## Day 2: keep things in variables

A variable is a name for a value, so that you can use it again.

```
item = "Notebook"
price = 45
quantity = 6
total = price * quantity
print(item, "costs", total, "rupees")
```

You can also ask the user for something. What they type arrives as text, so use int() to turn it into a whole number.

```
age = int(input("Your age: "))
print("Next year you will be", age + 1)
```

**Practise:** ask for a price and a quantity, and print the total with 18% tax added.

## Day 3: make decisions

Use if and else to do different things in different cases. The spaces at the start of a line are part of the language. They show which lines belong together.

```
amount = int(input("Bill amount: "))
if amount >= 1000:
    print("Free delivery")
elif amount >= 500:
    print("Delivery is 40 rupees")
else:
    print("Delivery is 80 rupees")
```

**Practise:** ask for marks out of 100 and print “Pass” or “Try again”.

## Day 4: repeat with lists and loops

A list holds many values. A loop does the same thing with each one.

```
expenses = [120, 450, 80, 300]
total = 0
for amount in expenses:
    total = total + amount
print("Total:", total)
print("Largest:", max(expenses))
```

**Practise:** make a list of five city names and print each one in capital letters. Hint: try city.upper().

## Day 5: write your own functions

A function is a piece of code with a name. You write it once and use it wherever you need it.

```
def with_tax(price, rate=18):
    return price + price * rate / 100

print(with_tax(100))
print(with_tax(100, 5))
```

The first line prints 118.0 and the second prints 105.0. If you do not give a rate, the function uses 18.

**Practise:** write a function that takes a list of numbers and returns the average.

## Day 6: read a file

Real data lives in files. Open a plain text editor and save these lines as expenses.csv, in the same folder as your code:

```
date,category,amount
2026-06-01,Food,220
2026-06-01,Travel,90
2026-06-02,Food,180
2026-06-03,Books,450
2026-06-03,Travel,60
```

Python has a built-in helper for such files.

```
import csv

with open("expenses.csv") as file:
    for row in csv.DictReader(file):
        print(row["category"], row["amount"])
```

If you see FileNotFoundError, the file is in another folder or has another name. Windows may have saved it as expenses.csv.txt.

**Practise:** print only the rows where the category is Food.

## Day 7: your first data script

Now put it all together. This script adds up the amount for each category. It uses a dictionary, which stores a value under a name.

```
import csv

totals = {}
with open("expenses.csv") as file:
    for row in csv.DictReader(file):
        category = row["category"]
        amount = float(row["amount"])
        totals[category] = totals.get(category, 0) + amount

for category, amount in totals.items():
    print(category, amount)
print("Total", sum(totals.values()))
```

It prints:

```
Food 400.0
Travel 150.0
Books 450.0
Total 1000.0
```

The line with totals.get means: take the total so far, or 0 if this is the first one, and add the new amount.

**Practise:** replace the sample lines with your own expenses for a week. That is your first useful program.

## When you get stuck

Everybody gets errors, every day. Read the last line of the message first, because it says what went wrong. The lines above it show where.

- **SyntaxError:** often a missing bracket, quotation mark or colon
- **NameError:** a name is spelled differently in two places
- **IndentationError:** the spaces at the start of a line do not match
- **ValueError:** for example, int() was given a word

An AI assistant is a good helper here. Paste the code and the error and ask, “Explain what is wrong. Give me a hint first, not the answer.” If it writes everything for you, the week will pass and you will not have learned it.

## What comes next

Repeat the week’s practice tasks without looking. Then learn pandas, the library most people use for tables of data, and after that simple charts.

> An hour every day is better than seven hours on Sunday.

If you would like a trainer beside you, [Python for AI Beginners](/academy/python-for-ai-beginners) starts from zero and goes on to data and simple AI models in 30 classroom hours.
