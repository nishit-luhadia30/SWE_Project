import csv
import json
import os

def generate_location_data():
    # Read the CSV file
    csv_path = r'd:\Downloads\swe_project\python_reference\refrence_csv\crop_production.csv'
    
    try:
        data = {
            'states': {},
            'seasons': set(),
            'crops': set()
        }

        with open(csv_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                # Clean whitespace
                state = row['State_Name'].strip()
                district = row['District_Name'].strip()
                season = row['Season'].strip()
                crop = row['Crop'].strip()

                # Add to sets
                data['seasons'].add(season)
                data['crops'].add(crop)

                # Add to states dict
                if state not in data['states']:
                    data['states'][state] = set()
                data['states'][state].add(district)

        # Convert sets to sorted lists for JSON serialization
        final_data = {
            'states': {k: sorted(list(v)) for k, v in data['states'].items()},
            'seasons': sorted(list(data['seasons'])),
            'crops': sorted(list(data['crops']))
        }

        # Write to JSON file
        output_path = r'd:\Downloads\swe_project\src\utils\locationData.json'
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        
        with open(output_path, 'w') as f:
            json.dump(final_data, f, indent=2)
            
        print(f"Successfully generated {output_path}")
        print(f"States found: {len(final_data['states'])}")
        print(f"Seasons found: {len(final_data['seasons'])}")
        print(f"Crops found: {len(final_data['crops'])}")

    except Exception as e:
        print(f"Error processing CSV: {e}")

if __name__ == "__main__":
    generate_location_data()
