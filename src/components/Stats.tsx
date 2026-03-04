import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { BookmarkNode, flattenBookmarks } from '@/lib/utils';
import { motion } from 'motion/react';

interface StatsProps {
  bookmarks: BookmarkNode[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export function Stats({ bookmarks }: StatsProps) {
  const flatBookmarks = useMemo(() => flattenBookmarks(bookmarks), [bookmarks]);
  
  const domainData = useMemo(() => {
    const domains: Record<string, number> = {};
    flatBookmarks.forEach(node => {
      if (node.type === 'link' && node.url) {
        try {
          const url = new URL(node.url);
          const domain = url.hostname.replace('www.', '');
          domains[domain] = (domains[domain] || 0) + 1;
        } catch (e) {
          // Ignore invalid URLs
        }
      }
    });
    
    return Object.entries(domains)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // Top 10 domains
  }, [flatBookmarks]);

  const typeData = useMemo(() => {
    const types = { folder: 0, link: 0 };
    flatBookmarks.forEach(node => {
      types[node.type]++;
    });
    return [
      { name: 'Folders', value: types.folder },
      { name: 'Links', value: types.link }
    ];
  }, [flatBookmarks]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
      >
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Top Domains</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={domainData} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8" radius={[0, 4, 4, 0]}>
                {domainData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
      >
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Content Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={typeData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {typeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#FFBB28' : '#0088FE'} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}
