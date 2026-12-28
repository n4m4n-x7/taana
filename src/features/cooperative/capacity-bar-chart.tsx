"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export function CapacityBarChart({
  data,
}: {
  data: Array<{ name: string; committed: number; free: number }>;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-5 text-xs text-subdued">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 bg-forest" aria-hidden="true" />
          Committed slots (units)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 bg-[#C6AE87]" aria-hidden="true" />
          Open capacity (units)
        </span>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 12, left: -16, bottom: 0 }} barCategoryGap="24%">
            <CartesianGrid strokeDasharray="2 3" stroke="#D8D6CC" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: "#222B26", fontSize: 12 }} axisLine={{ stroke: "#D8D6CC" }} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: "#5F6A62", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: "#EFECE3", opacity: 0.55 }}
              contentStyle={{
                backgroundColor: "#F7F5EE",
                borderColor: "#14241F",
                borderRadius: 2,
                fontSize: 12,
                color: "#14241F",
                boxShadow: "none",
              }}
            />
            <Bar dataKey="committed" name="Committed" stackId="a" fill="#173F35" radius={[0, 0, 0, 0]} />
            <Bar dataKey="free" name="Open capacity" stackId="a" fill="#C6AE87" radius={[0, 0, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
