'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { getBandColor, getBandLabel } from '@/lib/scoring';
import Link from 'next/link';

// Use environment variable for Mapbox token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

export default function PublicMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [regions, setRegions] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<any | null>(null);
  const supabase = createClientComponentClient();

  useEffect(() => {
    // Fetch data for the map
    const fetchData = async () => {
      const { data: regionData } = await supabase.from('regions').select('*');
      if (regionData) setRegions(regionData);

      const { data: taskData } = await supabase
        .from('tasks')
        .select('*, regions(name)')
        .eq('visibility_flag', true)
        .order('created_at', { ascending: false });
      if (taskData) setTasks(taskData);
    };

    fetchData();
  }, [supabase]);

  useEffect(() => {
    if (map.current || !mapContainer.current) return; // initialize map only once

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11', // Civic, clean look
      center: [78.9629, 20.5937], // Center of India
      zoom: 4,
    });

    // We'd ideally add GeoJSON sources here based on the `regions` state once loaded
    map.current.on('load', () => {
      // Mock markers for now if no geometry
      regions.forEach((region) => {
        if (region.geometry && region.geometry.coordinates) {
          const el = document.createElement('div');
          el.className = `w-6 h-6 rounded-full border-2 border-white shadow-lg ${getBandColor(region.current_band)}`;
          
          new mapboxgl.Marker(el)
            .setLngLat(region.geometry.coordinates)
            .setPopup(
              new mapboxgl.Popup({ offset: 25 }).setHTML(
                `<h3 class="font-bold text-gray-900">${region.name}</h3><p class="text-sm">Status: ${getBandLabel(region.current_band)}</p>`
              )
            )
            .addTo(map.current!);
            
          el.addEventListener('click', () => setSelectedRegion(region));
        }
      });
    });
  }, [regions]);

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] w-full">
      
      {/* Map Section */}
      <div className="w-full lg:w-2/3 h-1/2 lg:h-full relative bg-gray-100">
        <div ref={mapContainer} className="absolute inset-0" />
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-gray-200 z-10 hidden md:block">
          <h2 className="font-bold text-lg mb-2">Needs Heatmap</h2>
          <div className="flex flex-col space-y-2 text-sm">
            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-red-600 mr-2"></span> Critical</div>
            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-orange-600 mr-2"></span> High</div>
            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-yellow-600 mr-2"></span> Medium</div>
            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-green-600 mr-2"></span> Low</div>
          </div>
        </div>
      </div>

      {/* Transparency Timeline Sidebar */}
      <div className="w-full lg:w-1/3 h-1/2 lg:h-full overflow-y-auto bg-white border-l border-gray-200">
        <div className="p-6 sticky top-0 bg-white/95 backdrop-blur z-10 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900">Transparency Trails</h2>
          <p className="text-sm text-gray-500 mt-1">Live civic interventions across India. PII has been scrubbed for DPDP compliance.</p>
        </div>
        
        <div className="p-6">
          {selectedRegion && (
            <div className="mb-6 p-4 bg-indigo-50 border border-indigo-100 rounded-lg">
              <h3 className="font-bold text-indigo-900 flex justify-between">
                Filtered: {selectedRegion.name}
                <button onClick={() => setSelectedRegion(null)} className="text-indigo-600 text-sm hover:underline">Clear</button>
              </h3>
            </div>
          )}

          <div className="space-y-6">
            {tasks
              .filter(t => selectedRegion ? t.region_id === selectedRegion.id : true)
              .map((task) => (
                <div key={task.id} className="relative pl-6 pb-6 border-l-2 border-gray-100 last:border-0 last:pb-0">
                  <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white
                    ${task.status === 'COMPLETED' || task.status === 'VERIFIED' ? 'bg-green-500' : 'bg-indigo-500'}`} 
                  />
                  
                  <div className="bg-white border text-left border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-2">
                      <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full
                        ${task.status === 'VERIFIED' ? 'bg-green-100 text-green-700' : 
                          task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' : 
                          task.status === 'DISPUTED' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-600'}`}>
                        {task.status}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(task.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1">{task.title}</h3>
                    <p className="text-sm text-gray-500 mb-3">{task.regions?.name}</p>
                    <p className="text-sm text-gray-700 line-clamp-2 mb-3">{task.description}</p>
                    
                    <Link href={`/trails/${task.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
                      View Full Audit Trail &rarr;
                    </Link>
                  </div>
                </div>
            ))}
            
            {tasks.length === 0 && (
              <p className="text-gray-500 text-center py-8">No public tasks found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
