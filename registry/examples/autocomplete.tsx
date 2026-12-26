import { Autocomplete } from "@/registry/ui/autocomplete";

const cities = ["Amsterdam", "Bengaluru", "Berlin", "Lisbon", "London", "Mumbai", "Nairobi", "Osaka", "Oslo", "São Paulo", "Toronto"];

export default function AutocompleteExample() {
  return (
    <div className="max-w-xs">
      <Autocomplete label="City" name="city" suggestions={cities} hint="Any city, on the list or not." />
    </div>
  );
}
