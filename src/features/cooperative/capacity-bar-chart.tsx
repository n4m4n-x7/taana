"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export function CapacityBarChart({
  data,
}: {
  data: Array<{ name: string; committed: number; free: number }>;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DCDDD3" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: "#626D64", fontSize: 11 }} axisLine={{ stroke: "#DCDDD3" }} tickLine={false} />
          <YAxis tick={{ fill: "#626D64", fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#DCDDD3",
              borderRadius: 6,
              fontSize: 12,
              color: "#202924",
            }}
          />
          <Bar dataKey="committed" name="Committed" stackId="a" fill="#173F35" radius={[0, 0, 0, 0]} />
          <Bar dataKey="free" name="Open Capacity" stackId="a" fill="#C5A87E" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
