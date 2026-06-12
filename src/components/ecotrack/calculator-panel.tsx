import { Target } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  dietOptions,
  recyclingOptions,
  shoppingOptions,
  transportationOptions,
  type CarbonInputUpdater,
} from "@/components/ecotrack/ecotrack-config";
import { NumberField, SelectField } from "@/components/ecotrack/form-controls";
import type { CarbonInput } from "@/lib/ecotrack/carbon";

type CalculatorPanelProps = {
  form: CarbonInput;
  onReset: () => void;
  onUpdate: CarbonInputUpdater;
};

export function CalculatorPanel({ form, onReset, onUpdate }: CalculatorPanelProps) {
  return (
    <Card className="glass-panel border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Target className="size-5 text-primary" aria-hidden="true" />
          Carbon Footprint Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField
            label="Transportation method"
            onChange={(value) => onUpdate("transportationMode", value)}
            options={transportationOptions}
            value={form.transportationMode}
          />
          <NumberField
            label="Travel distance"
            max={1500}
            min={0}
            onChange={(value) => onUpdate("weeklyTravelKm", value)}
            suffix="km/week"
            value={form.weeklyTravelKm}
          />
          <NumberField
            label="Electricity usage"
            max={5000}
            min={0}
            onChange={(value) => onUpdate("electricityKwh", value)}
            suffix="kWh/month"
            value={form.electricityKwh}
          />
          <NumberField
            label="Renewable electricity"
            max={100}
            min={0}
            onChange={(value) => onUpdate("renewablePercent", value)}
            suffix="%"
            value={form.renewablePercent}
          />
          <SelectField
            label="Food habits"
            onChange={(value) => onUpdate("dietType", value)}
            options={dietOptions}
            value={form.dietType}
          />
          <NumberField
            label="Meals outside home"
            max={28}
            min={0}
            onChange={(value) => onUpdate("mealsOutPerWeek", value)}
            suffix="meals/week"
            value={form.mealsOutPerWeek}
          />
          <SelectField
            label="Shopping frequency"
            onChange={(value) => onUpdate("shoppingFrequency", value)}
            options={shoppingOptions}
            value={form.shoppingFrequency}
          />
          <SelectField
            label="Recycling habit"
            onChange={(value) => onUpdate("recyclingHabit", value)}
            options={recyclingOptions}
            value={form.recyclingHabit}
          />
          <NumberField
            label="Waste generation"
            max={30}
            min={0}
            onChange={(value) => onUpdate("wasteBagsPerWeek", value)}
            suffix="bags/week"
            value={form.wasteBagsPerWeek}
          />
          <NumberField
            label="Short flights"
            max={60}
            min={0}
            onChange={(value) => onUpdate("shortFlightsPerYear", value)}
            suffix="per year"
            value={form.shortFlightsPerYear}
          />
          <NumberField
            label="Long flights"
            max={30}
            min={0}
            onChange={(value) => onUpdate("longFlightsPerYear", value)}
            suffix="per year"
            value={form.longFlightsPerYear}
          />
        </div>
        <div className="flex justify-end">
          <Button onClick={onReset} type="button" variant="outline">
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
