#!/bin/bash

# This script imports sample financial data into the database for testing purposes.

# Define the sample data
SAMPLE_DATA='[
    {"earned_by": "Alice", "amount_black": 1000, "amount_white": 0, "project": "Project A", "date": "2023-01-01"},
    {"earned_by": "Bob", "amount_black": 2000, "amount_white": 0, "project": "Project B", "date": "2023-01-02"},
    {"earned_by": "Charlie", "amount_black": 0, "amount_white": 1500, "project": "Project C", "date": "2023-01-03"},
    {"earned_by": "Alice", "amount_black": 500, "amount_white": 0, "project": "Project A", "date": "2023-01-04"}
]'

# Function to convert black money to white money
convert_black_to_white() {
    local black_amount=$1
    echo $(echo "$black_amount * 0.75" | bc)
}

# Import sample data into the database
for entry in $(echo "${SAMPLE_DATA}" | jq -c '.[]'); do
    earned_by=$(echo $entry | jq -r '.earned_by')
    amount_black=$(echo $entry | jq -r '.amount_black')
    amount_white=$(echo $entry | jq -r '.amount_white')
    project=$(echo $entry | jq -r '.project')
    date=$(echo $entry | jq -r '.date')

    # Convert black money to white money if applicable
    if [ "$amount_black" -gt 0 ]; then
        converted_amount=$(convert_black_to_white $amount_black)
        amount_white=$(echo "$amount_white + $converted_amount" | bc)
    fi

    # Insert into the database (replace with actual database command)
    echo "Inserting record: Earned by: $earned_by, Amount Black: $amount_black, Amount White: $amount_white, Project: $project, Date: $date"
    # Example: psql -d your_database -c "INSERT INTO financial_records (earned_by, amount_black, amount_white, project, date) VALUES ('$earned_by', $amount_black, $amount_white, '$project', '$date');"
done

echo "Sample data import completed."